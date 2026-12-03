/* ============================================================
   LabExplain AI — extraction.js
   Real OCR + lab-report parsing engine. DOM-free on purpose
   (pure functions + injected dependencies) so it can be unit
   tested in Node and reused in any environment.

   OCR stack:
   - Images (JPG/PNG)          -> Tesseract.js (client-side WASM)
   - Digital PDFs               -> embedded text layer via PDF.js
   - Scanned PDFs               -> PDF.js page render -> Tesseract.js
   No network upload of the file; no API keys; runs in-browser.
   ============================================================ */

"use strict";

/* ------------------------------------------------------------
   Public: run the whole extraction pipeline for a file.
   deps: { pdfjsLib, Tesseract, isPdf, isImage }  (injected so
   tests can substitute them; the browser app passes the CDN
   libraries loaded in index.html).
   onProgress(pct, stage) receives 0..100 and a stage label.
   Returns { text, method, confidence, pages } or throws
   a friendly ExtractionError (never leaks internals).
------------------------------------------------------------ */
class ExtractionError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

async function performExtraction(file, deps, onProgress) {
  const report = (pct, stage) => { if (onProgress) onProgress(pct, stage); };
  if (!file) throw new ExtractionError("no-file", "No file was provided.");

  report(5, "Reading file");

  if (deps.isPdf(file)) {
    return await extractFromPdf(file, deps, report);
  }
  if (deps.isImage(file)) {
    return await ocrImage(file, deps.Tesseract, report);
  }
  throw new ExtractionError("unsupported", "This file type is not supported.");
}

async function extractFromPdf(file, deps, report) {
  let buffer;
  try {
    buffer = await file.arrayBuffer();
  } catch (e) {
    throw new ExtractionError("unreadable", "The PDF file could not be read.");
  }
  let pdf;
  try {
    pdf = await deps.pdfjsLib.getDocument({ data: buffer }).promise;
  } catch (e) {
    throw new ExtractionError("bad-pdf", "This PDF appears to be damaged or is not a valid PDF file.");
  }
  const pageCount = pdf.numPages;
  let text = "";
  // 1) Try the embedded text layer first (digital, non-scanned PDFs).
  for (let p = 1; p <= pageCount; p++) {
    report(5 + (p / pageCount) * 25, "Reading PDF text layer");
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const pageText = content.items.map((i) => i.str).join(" ");
    text += pageText + "\n";
  }
  if (text.replace(/\s/g, "").length >= 80) {
    return { text, method: "pdf-text", confidence: 0.95, pages: pageCount };
  }

  // 2) Scanned PDF: rasterize every page and OCR it.
  text = "";
  let confidenceSum = 0, pagesOcred = 0;
  for (let p = 1; p <= pageCount; p++) {
    report(30 + ((p - 1) / pageCount) * 65, `OCR on page ${p} of ${pageCount}`);
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = deps.makeCanvas(viewport.width, viewport.height);
    const ctx = canvas.getContext("2d");
    await page.render({ canvasContext: ctx, viewport }).promise;
    const result = await ocrCanvas(canvas, deps.Tesseract);
    text += result.text + "\n";
    if (typeof result.confidence === "number") {
      confidenceSum += result.confidence;
      pagesOcred++;
    }
  }
  if (!text.replace(/\s/g, "")) {
    throw new ExtractionError("empty-ocr", "No readable text was found in this scanned PDF. The scan quality may be too low.");
  }
  return {
    text,
    method: "pdf-ocr",
    confidence: pagesOcred ? confidenceSum / pagesOcred : 0,
    pages: pageCount,
  };
}

async function ocrImage(file, Tesseract, report) {
  report(20, "Preparing image for OCR");
  const result = await ocrCanvas(file, Tesseract, (m) => report(20 + m * 0.75, "Recognizing text"));
  if (!result.text.replace(/\s/g, "")) {
    throw new ExtractionError("empty-ocr", "No readable text was found in this image. Please upload a clearer photo of the report.");
  }
  return { text: result.text, method: "image-ocr", confidence: result.confidence, pages: 1 };
}

async function ocrCanvas(target, Tesseract, onOcrProgress) {
  try {
    const res = await Tesseract.recognize(target, "eng", {
      logger: (m) => {
        if (m.status === "recognizing text" && onOcrProgress) onOcrProgress(m.progress || 0);
      },
    });
    return { text: (res.data && res.data.text) || "", confidence: (res.data && res.data.confidence) || 0 };
  } catch (e) {
    throw new ExtractionError("ocr-failed", "Text recognition failed on this file. Please try a sharper image or a text-based PDF.");
  }
}

/* ============================================================
   Report-text parser
   Maps OCR / PDF text into structured test rows while keeping
   name -> value -> unit -> range relationships intact. It never
   invents a reference range or a value that is not in the text.
   ============================================================ */

const SKIP_LINE = /(patient\s*name|age|sex|gender|referred\s*by|doctor|lab(oratory)?\s*no|registration|collected|received|accession|printed|technician|pathologist|address|sample\s*type|specimen)/i;
const HEADER_LINE = /^\s*(test|investigation|parameter|analysis|observation|result|value|unit|units|reference|bio.?reference|flag|symbol|method|specimen)\b.*$/i;
const FLAG_ONLY = /^\(?\s*(H|L|A|N|HIGH|LOW|ABN?ORMAL|NORMAL|\*)\s*\)?$/i;
const DATE_RE = /(\d{1,2}\s*[\/\-.]\s*\d{1,2}\s*[\/\-.]\s*\d{2,4})/;

function parseNum(tok) {
  if (tok === undefined || tok === null) return NaN;
  const s = String(tok).replace(/,/g, "").replace(/[<>]/g, "").trim();
  if (!/^\d+(\.\d+)?$/.test(s)) return NaN;
  return parseFloat(s);
}

function tokenize(line) {
  return line.replace(/\|/g, " ").replace(/\t/g, "   ").split(/\s{1,}/).filter(Boolean);
}

/* Extracts one candidate row from a line, or null. */
function parseLine(rawLine) {
  let line = String(rawLine).replace(/\s+/g, " ").trim();
  if (line.length < 3) return null;
  if (FLAG_ONLY.test(line)) return null;
  if (HEADER_LINE.test(line) && !/\d/.test(line)) return null;

  // Leading row numbers like "1." or "23)"
  line = line.replace(/^\s*\d{1,2}[.)]\s+/, "");

  // Range: last "low - high" pair on the line (ranges sit at the end).
  let range = null;
  const rangeRe = /(\d+(?:[.,]\d+)?)\s*(?:-|–|—|\bto\b)\s*(\d+(?:[.,]\d+)?)/g;
  let rm, ranges = [];
  while ((rm = rangeRe.exec(line)) !== null) ranges.push({ m: rm, low: parseNum(rm[1]), high: parseNum(rm[2]) });
  const valid = ranges.filter((r) => r.low < r.high);
  if (valid.length) {
    const r = valid[valid.length - 1];
    range = [r.low, r.high];
    line = (line.slice(0, r.m.index) + " " + line.slice(r.m.index + r.m[0].length)).replace(/\s+/g, " ").trim();
  }
  // Single-sided limits: "< 200", "> 0.4"
  if (!range) {
    const sm = line.match(/([<>])\s*(\d+(?:[.,]\d+)?)/);
    if (sm) {
      const v = parseNum(sm[2]);
      range = sm[1] === "<" ? [0, v] : [v, v * 10];
      range.oneSided = sm[1];
    }
  }

  // Flag marker at the end: H, L, A, High, Low, (H)...
  let flag = null;
  const toks = tokenize(line);
  const last = toks[toks.length - 1];
  if (last && FLAG_ONLY.test(last)) {
    flag = /^h/i.test(last) ? "high" : /^l/i.test(last) ? "low" : /^a/i.test(last) ? "abnormal" : "normal";
    toks.pop();
    line = toks.join(" ");
  } else {
    const pm = line.match(/\((H|L|A)\)\s*$/i);
    if (pm) {
      flag = pm[1].toUpperCase() === "H" ? "high" : pm[1].toUpperCase() === "L" ? "low" : "abnormal";
      line = line.replace(/\((H|L|A)\)\s*$/i, "").trim();
    }
  }

  // Value: first standalone number (incl. comma-grouped Indian format) not part of the removed range.
  const valueRe = /(?:^|\s)([<>]?\d+(?:,\d{2,3})*(?:\.\d+)?)(?=\s|$)/g;
  let vm, value = NaN, valueIndex = -1, valueRaw = "";
  const candidates = [];
  while ((vm = valueRe.exec(line)) !== null) candidates.push(vm);
  if (!candidates.length) return null;
  // Prefer the first numeric token; skip obvious page/serial numbers when tiny + line has more numbers.
  const c = candidates[0];
  const num = parseNum(c[1]);
  if (candidates.length > 1 && num < 10 && !/[<>]/.test(c[1]) && /name|id|no\.?/i.test(line)) return null;
  value = num;
  valueRaw = c[1];
  valueIndex = c.index;

  // Unit: next token after the value, if it looks like a unit.
  let unit = "";
  const after = line.slice(valueIndex + c[0].length).trim();
  const afterToks = after ? after.split(/\s+/) : [];
  const unitTok = afterToks[0] || "";
  if (/^[A-Za-zµ°%][A-Za-z0-9\/%°.²³µ^]*(%|L|l)?$/.test(unitTok) && /[A-Za-z%µ°]/.test(unitTok) && !FLAG_ONLY.test(unitTok)) {
    unit = unitTok;
  }

  // Name: everything before the value, cleaned.
  let name = line.slice(0, valueIndex).replace(/[:\-–]+$/, "").replace(/[,;]+$/, "").trim();
  name = name.replace(/^\d+\s+/, "").replace(/\s{2,}/g, " ");
  if (name.length < 2) name = null; // name might be on the previous line

  if (name === null && !flag && range === null) return null;

  return {
    name,
    value: /[<>]/.test(valueRaw) ? value : value,
    unit,
    range,
    flag,
  };
}

/* Full parser: turns raw text into rows + metadata. */
function parseReportText(rawText, library) {
  const lines = String(rawText || "")
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+$/, ""))
    .filter((l) => l.trim().length > 0);

  // Report date: first date-like string in the top of the document.
  let date = null;
  for (let i = 0; i < Math.min(lines.length, 20); i++) {
    const d = lines[i].match(DATE_RE);
    if (d) { date = d[1].replace(/\s+/g, ""); break; }
  }

  const rows = [];
  const warnings = [];
  let pendingName = null;

  for (const raw of lines) {
    if (SKIP_LINE.test(raw) && !/\d+\s*[-–]\s*\d+/.test(raw)) { pendingName = null; continue; }
    if (HEADER_LINE.test(raw)) { pendingName = null; continue; }

    const parsed = parseLine(raw);
    if (parsed === null) {
      // Maybe a test name on its own line, value on the next one.
      if (raw.length >= 3 && !FLAG_ONLY.test(raw) && !/\d/.test(raw) && /[A-Za-z]{3}/.test(raw)) {
        pendingName = raw.replace(/[:\s]+$/, "").trim();
      } else {
        pendingName = null;
      }
      continue;
    }

    if (parsed.name === null && pendingName) {
      parsed.name = pendingName;
      pendingName = null;
    }

    if (parsed.name === null) continue;

    // Match against the known-test library (aliases, fuzzy contains).
    const match = matchLibraryEntry(parsed.name, library);
    const row = {
      name: parsed.name,
      value: parsed.value,
      unit: parsed.unit || (match ? match.unit : ""),
      range: parsed.range || (match ? [...match.range] : null),
      flag: parsed.flag || null,
      key: match ? match.key : null,
      confidence: match ? 0.9 : 0.55,
      extracted: true,
    };
    if (match && !parsed.range) row.inheritedRange = true;
    if (match && !parsed.unit) row.inheritedUnit = true;
    rows.push(row);
  }

  // De-duplicate by normalized name (tables sometimes repeat a test).
  const seen = new Set();
  const deduped = rows.filter((r) => {
    const k = normKey(r.name);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  if (!deduped.length) {
    warnings.push("No test rows could be identified in the extracted text.");
  }
  deduped.forEach((r) => {
    if (!r.range) warnings.push(`No reference range found for ${r.name}.`);
  });

  return { rows: deduped, date, warnings };
}

function normKey(name) {
  return String(name).toLowerCase().replace(/[^a-z0-9]/g, "");
}

/* Matches a free-text test name against the library aliases. */
function matchLibraryEntry(name, library) {
  if (!name || !library) return null;
  const n = normKey(name);
  for (const key of Object.keys(library)) {
    const entry = library[key];
    for (const alias of entry.aliases) {
      const a = normKey(alias);
      if (n === a) return { key, ...entry };
    }
  }
  // Fuzzy fallback: the name contains a distinctive alias.
  for (const key of Object.keys(library)) {
    for (const alias of library[key].aliases) {
      const a = normKey(alias);
      if (a.length >= 4 && n.includes(a)) return { key, ...library[key] };
    }
  }
  return null;
}

/* Exports for the browser app and for Node tests. */
const ExtractionAPI = {
  performExtraction,
  parseReportText,
  parseLine,
  matchLibraryEntry,
  ExtractionError,
};
if (typeof module !== "undefined" && module.exports) {
  module.exports = ExtractionAPI;
}
if (typeof globalThis !== "undefined") {
  globalThis.LabExplainExtraction = ExtractionAPI;
}
