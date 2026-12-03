/* ============================================================
   LabExplain AI — script.js
   App: i18n, upload security, extraction review, analysis,
   dashboard, comprehensive summary, edit modal.

   OCR is real (Tesseract.js + PDF.js, client-side). No server,
   no API keys, no third-party data flow. Sample-report buttons
   remain for offline demos and are clearly labelled.
   ============================================================ */

"use strict";

/* ------------------------------------------------------------
   i18n: English, Kannada, Telugu (+ Hindi kept from the
   previous version). Medical test names, values and units are
   intentionally NOT translated.
------------------------------------------------------------ */
const I18N = {
  en: {
    navHow: "How It Works", navResults: "Review", navDashboard: "Dashboard", navSummary: "Summary",
    heroPill: "Real OCR · Multilingual · Educational", disclaimerTitle: "⚠ Medical Safety Disclaimer",
    reviewTitle: "Review Extracted Results", reviewSub: "Check every row against your report, fix anything the OCR misread, then confirm.",
    thTest: "Test", thResult: "Result", thUnit: "Unit", thRange: "Reference Range", thFlag: "Flag", thConf: "Confidence",
    normal: "Normal", high: "High", low: "Low", unknown: "Unknown", abnormal: "Abnormal",
    confirmAnalyze: "Confirm & Analyze", addTest: "+ Add a Test", reset: "Reset",
    confHigh: "High", confMed: "Medium", confLow: "Low",
    inherited: "filled from built-in reference data",
    dashTitle: "Health Dashboard", overview: "Report Overview",
    totalTests: "Total tests", inRange: "In range", aboveRange: "Above range", belowRange: "Below range", noRange: "Missing range",
    findings: "Important findings", noFindings: "All extracted values are within their reference ranges.",
    whyDone: "Why this test is done", whatItMeans: "What your result means",
    extractedFact: "Extracted from your report", generalEdu: "General education (not from your report)",
    sumTitle: "Overall Lab Report Summary",
    s1: "Report overview", s2: "Tests analyzed", s3: "Result counts", s4: "Important findings",
    s5: "Finding explanations", s6: "Missing or uncertain information", s7: "General health education",
    s8: "Questions to ask your doctor",
    noMissing: "All extracted tests had a value and a reference range.",
    doctorIntro: "Take these questions to your next consultation:",
    q1: (n) => `What does my ${n} result mean for my health?`,
    q2: (n) => `Should I repeat ${n}, and when?`,
    q3: "Could any medication, supplement, diet or recent illness have affected these results?",
    q4: "Do I need any further tests based on this report?",
    print: "Print / Save as PDF",
    eduEdu: "Educational information only — not a diagnosis.",
    statusNormal: (n, v, u, lo, hi) => `Your ${n} is ${v}${u ? " " + u : ""}, within the expected range (${lo} – ${hi}).`,
    statusHigh: (n, v, u, lo, hi) => `Your ${n} is ${v}${u ? " " + u : ""}, above the expected range (${lo} – ${hi}). This does not always mean a disease — levels move with diet, medicines, stress and lab methods. Please discuss it with your doctor.`,
    statusLow: (n, v, u, lo, hi) => `Your ${n} is ${v}${u ? " " + u : ""}, below the expected range (${lo} – ${hi}). Single results can have many harmless causes. Please discuss it with your doctor.`,
    statusUnknown: (n, v, u) => `A value was found for ${n} (${v}${u ? " " + u : ""}) but no reference range, so its status could not be judged.`,
    genericWhy: "This row was not recognized in the built-in test list, so a description is not available. The value and flag shown are exactly what was extracted.",
    genericEdu: "General note: reference ranges differ between laboratories and depend on age and sex. Compare your value with the range printed on your own report.",
    reportDate: "Report date",
  },
  kn: {
    navHow: "ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ", navResults: "ಪರಿಶೀಲನೆ", navDashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", navSummary: "ಸಾರಾಂಶ",
    heroPill: "ನೈಜ OCR · ಬಹುಭಾಷಾ · ಶೈಕ್ಷಣಿಕ", disclaimerTitle: "⚠ ವೈದ್ಯಕೀಯ ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆ",
    reviewTitle: "ಹೊರತೆಗೆದ ಫಲಿತಾಂಶಗಳ ಪರಿಶೀಲನೆ", reviewSub: "ಪ್ರತಿ ಸಾಲನ್ನೂ ನಿಮ್ಮ ವರದಿಯೊಂದಿಗೆ ಹೋಲಿಸಿ, OCR ತಪ್ಪಾಗಿ ಓದಿದ್ದನ್ನು ಸರಿಪಡಿಸಿ, ನಂತರ ದೃಢೀಕರಿಸಿ.",
    thTest: "ಪರೀಕ್ಷೆ", thResult: "ಫಲಿತಾಂಶ", thUnit: "ಘಟಕ", thRange: "ಉಲ್ಲೇಖ ಶ್ರೇಣಿ", thFlag: "ಗುರುತು", thConf: "ವಿಶ್ವಾಸ",
    normal: "ಸಾಮಾನ್ಯ", high: "ಹೆಚ್ಚು", low: "ಕಡಿಮೆ", unknown: "ಗೊತ್ತಿಲ್ಲ", abnormal: "ಅಸಹಜ",
    confirmAnalyze: "ದೃಢೀಕರಿಸಿ ಮತ್ತು ವಿಶ್ಲೇಷಿಸಿ", addTest: "+ ಪರೀಕ್ಷೆ ಸೇರಿಸಿ", reset: "ಮರುಹೊಂದಿಸಿ",
    confHigh: "ಹೆಚ್ಚು", confMed: "ಮಧ್ಯಮ", confLow: "ಕಡಿಮೆ",
    inherited: "ಒಳನಿರ್ಮಿತ ಉಲ್ಲೇಖ ದತ್ತಾಂಶದಿಂದ ತುಂಬಿಸಲಾಗಿದೆ",
    dashTitle: "ಆರೋಗ್ಯ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", overview: "ವರದಿ ಸ್ಥೂಲ ಚಿತ್ರ",
    totalTests: "ಒಟ್ಟು ಪರೀಕ್ಷೆಗಳು", inRange: "ಶ್ರೇಣಿಯಲ್ಲಿ", aboveRange: "ಶ್ರೇಣಿಗಿಂತ ಹೆಚ್ಚು", belowRange: "ಶ್ರೇಣಿಗಿಂತ ಕಡಿಮೆ", noRange: "ಶ್ರೇಣಿ ಇಲ್ಲ",
    findings: "ಮುಖ್ಯ ಸಂಶೋಧನೆಗಳು", noFindings: "ಹೊರತೆಗೆದ ಎಲ್ಲಾ ಮೌಲ್ಯಗಳು ಉಲ್ಲೇಖ ಶ್ರೇಣಿಯೊಳಗೆ ಇವೆ.",
    whyDone: "ಈ ಪರೀಕ್ಷೆ ಏಕೆ ಮಾಡಲಾಗುತ್ತದೆ", whatItMeans: "ನಿಮ್ಮ ಫಲಿತಾಂಶದ ಅರ್ಥ",
    extractedFact: "ನಿಮ್ಮ ವರದಿಯಿಂದ ಹೊರತೆಗೆದ", generalEdu: "ಸಾಮಾನ್ಯ ಶಿಕ್ಷಣ (ನಿಮ್ಮ ವರದಿಯಿಂದ ಅಲ್ಲ)",
    sumTitle: "ಒಟ್ಟಾರೆ ಲ್ಯಾಬ್ ವರದಿ ಸಾರಾಂಶ",
    s1: "ವರದಿ ಸ್ಥೂಲ ಚಿತ್ರ", s2: "ವಿಶ್ಲೇಷಿಸಿದ ಪರೀಕ್ಷೆಗಳು", s3: "ಫಲಿತಾಂಶ ಲೆಕ್ಕ", s4: "ಮುಖ್ಯ ಸಂಶೋಧನೆಗಳು",
    s5: "ಸಂಶೋಧನೆಗಳ ವಿವರಣೆ", s6: "ಕಾಣೆಯಾದ ಅಥವಾ ಅನಿಶ್ಚಿತ ಮಾಹಿತಿ", s7: "ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಶಿಕ್ಷಣ",
    s8: "ವೈದ್ಯರನ್ನು ಕೇಳಬೇಕಾದ ಪ್ರಶ್ನೆಗಳು",
    noMissing: "ಎಲ್ಲಾ ಪರೀಕ್ಷೆಗಳಿಗೆ ಮೌಲ್ಯ ಮತ್ತು ಉಲ್ಲೇಖ ಶ್ರೇಣಿ ಇತ್ತು.",
    doctorIntro: "ಈ ಪ್ರಶ್ನೆಗಳನ್ನು ಮುಂದಿನ ಸಲಹೆಗೆ ಒಯ್ಯಿರಿ:",
    q1: (n) => `ನನ್ನ ${n} ಫಲಿತಾಂಶ ಆರೋಗ್ಯಕ್ಕೆ ಏನರ್ಥ?`,
    q2: (n) => `${n} ಪರೀಕ್ಷೆಯನ್ನು ಪುನರಾವರ್ತಿಸಬೇಕೆ, ಯಾವಾಗ?`,
    q3: "ಯಾವುದೇ ಔಷಧಿ, ಪೂರಕ, ಆಹಾರ ಅಥವಾ ಇತ್ತೀಚಿನ ಅಸ್ವಸ್ಥತೆ ಈ ಫಲಿತಾಂಶಗಳ ಮೇಲೆ ಪರಿಣಾಮ ಬೀರಿದೆಯೇ?",
    q4: "ಈ ವರದಿಯ ಆಧಾರದ ಮೇಲೆ ಇನ್ನು ಯಾವುದೇ ಪರೀಕ್ಷೆಗಳು ಬೇಕೇ?",
    print: "ಮುದ್ರಿಸಿ / PDF ಉಳಿಸಿ",
    eduEdu: "ಇದು ಶೈಕ್ಷಣಿಕ ಮಾಹಿತಿ ಮಾತ್ರ — ರೋಗನಿರ್ಣಯವಲ್ಲ.",
    statusNormal: (n, v, u, lo, hi) => `ನಿಮ್ಮ ${n} ${v}${u ? " " + u : ""}, ನಿರೀಕ್ಷಿತ ಶ್ರೇಣಿಯೊಳಗೆ (${lo} – ${hi}).`,
    statusHigh: (n, v, u, lo, hi) => `ನಿಮ್ಮ ${n} ${v}${u ? " " + u : ""}, ನಿರೀಕ್ಷಿತ ಶ್ರೇಣಿಗಿಂತ ಹೆಚ್ಚಾಗಿದೆ (${lo} – ${hi}). ಇದು ಯಾವಾಗಲೂ ರೋಗ ಎಂದರ್ಥವಲ್ಲ — ಆಹಾರ, ಔಷಧಿ, ಒತ್ತಡ ಮತ್ತು ಲ್ಯಾಬ್ ವಿಧಾನಗಳಿಂದ ಮೌಲ್ಯಗಳು ಬದಲಾಗುತ್ತವೆ. ದಯವಿಟ್ಟು ವೈದ್ಯರೊಂದಿಗೆ ಚರ್ಚಿಸಿ.`,
    statusLow: (n, v, u, lo, hi) => `ನಿಮ್ಮ ${n} ${v}${u ? " " + u : ""}, ನಿರೀಕ್ಷಿತ ಶ್ರೇಣಿಗಿಂತ ಕಡಿಮೆ (${lo} – ${hi}). ಒಂದೇ ಫಲಿತಾಂಶಕ್ಕೆ ಹಲವು ನಿರುಪದ್ರವ ಕಾರಣಗಳಿರಬಹುದು. ದಯವಿಟ್ಟು ವೈದ್ಯರೊಂದಿಗೆ ಚರ್ಚಿಸಿ.`,
    statusUnknown: (n, v, u) => `${n} ಗೆ ಮೌಲ್ಯ ಸಿಕ್ಕಿದೆ (${v}${u ? " " + u : ""}) ಆದರೆ ಉಲ್ಲೇಖ ಶ್ರೇಣಿ ಇಲ್ಲ, ಆದ್ದರಿಂದ ಸ್ಥಿತಿಯನ್ನು ತೀರ್ಮಾನಿಸಲಾಗಲಿಲ್ಲ.`,
    genericWhy: "ಈ ಸಾಲು ಒಳನಿರ್ಮಿತ ಪರೀಕ್ಷಾ ಪಟ್ಟಿಯಲ್ಲಿ ಗುರುತಿಸಲಾಗಲಿಲ್ಲ, ಆದ್ದರಿಂದ ವಿವರಣೆ ಲಭ್ಯವಿಲ್ಲ. ತೋರಿಸಿದ ಮೌಲ್ಯ ಮತ್ತು ಗುರುತು ನಿಖರವಾಗಿ ಹೊರತೆಗೆದಿವೆ.",
    genericEdu: "ಸಾಮಾನ್ಯ ಟಿಪ್ಪಣಿ: ಉಲ್ಲೇಖ ಶ್ರೇಣಿಗಳು ಪ್ರಯೋಗಾಲಯಗಳ ನಡುವೆ ಬದಲಾಗುತ್ತವೆ ಮತ್ತು ವಯಸ್ಸು, ಲಿಂಗವನ್ನು ಅವಲಂಬಿಸುತ್ತವೆ. ನಿಮ್ಮದೇ ವರದಿಯಲ್ಲಿ ಮುದ್ರಿತ ಶ್ರೇಣಿಯೊಂದಿಗೆ ಹೋಲಿಸಿ.",
    reportDate: "ವರದಿ ದಿನಾಂಕ",
  },
  te: {
    navHow: "ఎలా పనిచేస్తుంది", navResults: "సమీక్ష", navDashboard: "డాష్‌బోర్డ్", navSummary: "సారాంశం",
    heroPill: "నిజమైన OCR · బహుభాషా · విద్యాపరమైన", disclaimerTitle: "⚠ వైద్య భద్రతా హెచ్చరిక",
    reviewTitle: "సంగ్రహించిన ఫలితాల సమీక్ష", reviewSub: "ప్రతి వరుసను మీ నివేదికతో సరిపోల్చండి, OCR తప్పుగా చదివినవాటిని సరిదిద్దండి, తర్వాత ధృవీకరించండి.",
    thTest: "పరీక్ష", thResult: "ఫలితం", thUnit: "యూనిట్", thRange: "సూచి పరిధి", thFlag: "గుర్తు", thConf: "విశ్వాసం",
    normal: "సాధారణం", high: "ఎక్కువ", low: "తక్కువ", unknown: "తెలియదు", abnormal: "అసాధారణం",
    confirmAnalyze: "ధృవీకరించి విశ్లేషించండి", addTest: "+ పరీక్ష జోడించండి", reset: "రీసెట్",
    confHigh: "ఎక్కువ", confMed: "మధ్యస్థం", confLow: "తక్కువ",
    inherited: "అంతర్గత సూచి డేటా నుండి నింపబడింది",
    dashTitle: "ఆరోగ్య డాష్‌బోర్డ్", overview: "నివేదిక సంగ్రహం",
    totalTests: "మొత్తం పరీక్షలు", inRange: "పరిధిలో", aboveRange: "పరిధి కంటే ఎక్కువ", belowRange: "పరిధి కంటే తక్కువ", noRange: "పరిధి లేదు",
    findings: "ముఖ్య అంశాలు", noFindings: "సంగ్రహించిన అన్ని విలువలు సూచి పరిధిలో ఉన్నాయి.",
    whyDone: "ఈ పరీక్ష ఎందుకు చేస్తారు", whatItMeans: "మీ ఫలితం అర్థం",
    extractedFact: "మీ నివేదిక నుండి సంగ్రహించబడింది", generalEdu: "సాధారణ విద్య (మీ నివేదిక నుండి కాదు)",
    sumTitle: "మొత్తం ల్యాబ్ నివేదిక సారాంశం",
    s1: "నివేదిక సంగ్రహం", s2: "విశ్లేషించిన పరీక్షలు", s3: "ఫలితాల లెక్కలు", s4: "ముఖ్య అంశాలు",
    s5: "అంశాల వివరణ", s6: "లేని లేదా అనిశ్చిత సమాచారం", s7: "సాధారణ ఆరోగ్య విద్య",
    s8: "వైద్యుడిని అడగాల్సిన ప్రశ్నలు",
    noMissing: "అన్ని పరీక్షలకు విలువ మరియు సూచి పరిధి ఉన్నాయి.",
    doctorIntro: "ఈ ప్రశ్నలను తదుపరి సంప్రదింపుకు తీసుకెళ్లండి:",
    q1: (n) => `నా ${n} ఫలితం ఆరోగ్యానికి ఏమర్థం?`,
    q2: (n) => `${n} పరీక్షను మళ్లీ చేయాలా, ఎప్పుడు?`,
    q3: "ఏదైనా మందులు, సప్లిమెంట్లు, ఆహారం లేదా ఇటీవలి అనారోగ్యం ఈ ఫలితాలపై ప్రభావం చూపాయా?",
    q4: "ఈ నివేదిక ఆధారంగా ఇంకా ఏ పరీక్షలు అవసరమా?",
    print: "ప్రింట్ / PDFగా సేవ్ చేయండి",
    eduEdu: "ఇది విద్యాపరమైన సమాచారం మాత్రమే — రోగనిర్ణయం కాదు.",
    statusNormal: (n, v, u, lo, hi) => `మీ ${n} ${v}${u ? " " + u : ""}, అంచనా పరిధిలో ఉంది (${lo} – ${hi}).`,
    statusHigh: (n, v, u, lo, hi) => `మీ ${n} ${v}${u ? " " + u : ""}, అంచనా పరిధి కంటే ఎక్కువ (${lo} – ${hi}). ఇది ఎప్పుడూ వ్యాధి అర్థం కాదు — ఆహారం, మందులు, ఒత్తిడి, ల్యాబ్ పద్ధతుల వల్ల విలువలు మారుతాయి. దయచేసి వైద్యుడితో చర్చించండి.`,
    statusLow: (n, v, u, lo, hi) => `మీ ${n} ${v}${u ? " " + u : ""}, అంచనా పరిధి కంటే తక్కువ (${lo} – ${hi}). ఒక్క ఫలితానికి అనేక నిరీక్షించదగిన కారణాలు ఉండొచ్చు. దయచేసి వైద్యుడితో చర్చించండి.`,
    statusUnknown: (n, v, u) => `${n} కు విలువ దొరికింది (${v}${u ? " " + u : ""}) కానీ సూచి పరిధి లేదు, కాబట్టి స్థితిని నిర్ణయించలేకపోయాము.`,
    genericWhy: "ఈ వరుస అంతర్గత పరీక్ష జాబితాలో గుర్తించబడలేదు, కాబట్టి వివరణ అందుబాటులో లేదు. చూపిన విలువ, గుర్తు సంగ్రహించినవి సరిగ్గా ఉన్నాయి.",
    genericEdu: "సాధారణ గమనిక: సూచి పరిధులు ప్రయోగశాలల మధ్య మారుతాయి, వయస్సు, లింగంపై ఆధారపడతాయి. మీ నివేదికలో ముద్రించిన పరిధితో సరిపోల్చండి.",
    reportDate: "నివేదిక తేదీ",
  },
  hi: {
    navHow: "यह कैसे काम करता है", navResults: "समीक्षा", navDashboard: "डैशबोर्ड", navSummary: "सारांश",
    heroPill: "वास्तविक OCR · बहुभाषी · शैक्षिक", disclaimerTitle: "⚠ चिकित्सा सुरक्षा अस्वीकरण",
    reviewTitle: "निकाले गए परिणामों की समीक्षा", reviewSub: "प्रत्येक पंक्ति को अपनी रिपोर्ट से मिलाएँ, OCR की गलतियाँ ठीक करें, फिर पुष्टि करें।",
    thTest: "परीक्षण", thResult: "परिणाम", thUnit: "इकाई", thRange: "संदर्भ सीमा", thFlag: "चिह्न", thConf: "विश्वास",
    normal: "सामान्य", high: "उच्च", low: "कम", unknown: "अज्ञात", abnormal: "असामान्य",
    confirmAnalyze: "पुष्टि करें और विश्लेषण करें", addTest: "+ परीक्षण जोड़ें", reset: "रीसेट",
    confHigh: "उच्च", confMed: "मध्यम", confLow: "कम",
    inherited: "अंतर्निहित संदर्भ डेटा से भरा",
    dashTitle: "स्वास्थ्य डैशबोर्ड", overview: "रिपोर्ट सारांश",
    totalTests: "कुल परीक्षण", inRange: "सीमा में", aboveRange: "सीमा से ऊँचा", belowRange: "सीमा से कम", noRange: "सीमा नहीं",
    findings: "महत्वपूर्ण निष्कर्ष", noFindings: "निकाले गए सभी मान संदर्भ सीमा के भीतर हैं।",
    whyDone: "यह परीक्षण क्यों किया जाता है", whatItMeans: "आपके परिणाम का अर्थ",
    extractedFact: "आपकी रिपोर्ट से निकाला गया", generalEdu: "सामान्य शिक्षा (आपकी रिपोर्ट से नहीं)",
    sumTitle: "संपूर्ण लैब रिपोर्ट सारांश",
    s1: "रिपोर्ट सारांश", s2: "विश्लेषित परीक्षण", s3: "परिणाम गणना", s4: "महत्वपूर्ण निष्कर्ष",
    s5: "निष्कर्ष व्याख्या", s6: "अनुपस्थित या अनिश्चित जानकारी", s7: "सामान्य स्वास्थ्य शिक्षा",
    s8: "डॉक्टर से पूछने योग्य प्रश्न",
    noMissing: "सभी परीक्षणों के लिए मान और संदर्भ सीमा मिली।",
    doctorIntro: "ये प्रश्न अपनी अगली परामर्श में लें जाएँ:",
    q1: (n) => `मेरा ${n} परिणाम मेरे स्वास्थ्य के लिए क्या मायने रखता है?`,
    q2: (n) => `क्या ${n} दोहराना चाहिए, कब?`,
    q3: "क्या कोई दवा, सप्लीमेंट, आहार या हाल की बीमारी इन परिणामों को प्रभावित कर सकी है?",
    q4: "क्या इस रिपोर्ट के आधार पर और परीक्षण चाहिए?",
    print: "प्रिंट / PDF सेव करें",
    eduEdu: "यह केवल शैक्षिक जानकारी है — निदान नहीं।",
    statusNormal: (n, v, u, lo, hi) => `आपका ${n} ${v}${u ? " " + u : ""} अपेक्षित सीमा के भीतर है (${lo} – ${hi}).`,
    statusHigh: (n, v, u, lo, hi) => `आपका ${n} ${v}${u ? " " + u : ""} अपेक्षित सीमा से अधिक है (${lo} – ${hi}). यह हमेशा रोग नहीं होता — मान आहार, दवाओं, तनाव और लैब विधियों से बदलते हैं। कृपया डॉक्टर से चर्चा करें।`,
    statusLow: (n, v, u, lo, hi) => `आपका ${n} ${v}${u ? " " + u : ""} अपेक्षित सीमा से कम है (${lo} – ${hi}). एक परिणाम के कई निर्दोष कारण हो सकते हैं। कृपया डॉक्टर से चर्चा करें।`,
    statusUnknown: (n, v, u) => `${n} का मान मिला (${v}${u ? " " + u : ""}) पर संदर्भ सीमा नहीं मिली, इसलिए स्थिति निर्धारित नहीं हो सकी।`,
    genericWhy: "यह पंक्ति अंतर्निहित परीक्षण सूची में पहचानी नहीं गई, इसलिए विवरण उपलब्ध नहीं है। दिखाया गया मान और चिह्न वैसा ही है जैसा निकाला गया।",
    genericEdu: "सामान्य टिप्पणी: संदर्भ सीमाएँ प्रयोगशालाओं के बीच भिन्न होती हैं और आयु-लिंग पर निर्भर करती हैं। अपनी रिपोर्ट पर छपी सीमा से तुलना करें।",
    reportDate: "रिपोर्ट दिनांक",
  },
};

/* ------------------------------------------------------------
   Test library: aliases for OCR matching, reference ranges,
   "why performed" and educational text (short, 4 languages).
   Names and units stay in English (medical convention).
------------------------------------------------------------ */
const TEST_LIBRARY = {
  hemoglobin: {
    aliases: ["hemoglobin", "haemoglobin", "hb", "hgb"],
    unit: "g/dL", range: [12.0, 16.0],
    why: { en: "Checked to screen for anemia and to see how well your blood carries oxygen.", kn: "ರಕ್ತಹೀನತೆ ಪತ್ತೆ ಮತ್ತು ಆಮ್ಲಜನಕ ಸಾಗಣೆ ಪರಿಶೀಲನೆಗೆ.", te: "రక్తహీనత మరియు ఆక్సిజన్ రవాణా తనిఖీకి.", hi: "एनीमिया और ऑक्सीजन सागणे की जाँच के लिए।" },
    edu: { en: "Hemoglobin is the oxygen-carrying protein in red blood cells.", kn: "ಹೀಮೋಗ್ಲೋಬಿನ್ ಕೆಂಪು ರಕ್ತ ಕಣಗಳಲ್ಲಿನ ಆಮ್ಲಜನಕ ಸಾಗಿಸುವ ಪ್ರೋಟೀನ್.", te: "హిమోగ్లోబిన్ ఎర్ర రక్త కణాలలో ఆక్సిజన్ మోసే ప్రొటీన్.", hi: "हीमोग्लोबिन लाल रक्त कोशिकाओं में ऑक्सीजन ले जाने वाला प्रोटीन है।" },
  },
  rbc: {
    aliases: ["rbc", "red blood cell count", "rbc count", "erythrocyte count", "total rbc"],
    unit: "million/µL", range: [4.2, 5.4],
    why: { en: "Counts oxygen-carrying red cells; low counts point toward anemia.", kn: "ಆಮ್ಲಜನಕ ಹೊತ್ತ ಕೆಂಪು ಕಣಗಳ ಲೆಕ್ಕ; ಕಡಿಮೆ ಎಂದರೆ ರಕ್ತಹೀನತೆ ಸಾಧ್ಯತೆ.", te: "ఆక్సిజన్ మోసే ఎర్ర కణాల లెక్క; తక్కువ అంటే రక్తహీనత అవకాశం.", hi: "ऑक्सीजन ले जाने वाली लाल कोशिकाओं की गिनती; कम होने पर एनीमिया की संभावना।" },
    edu: { en: "Red blood cells carry oxygen from lungs to tissues.", kn: "ಕೆಂಪು ರಕ್ತ ಕಣಗಳು ಶ್ವಾಸಕೋಶದಿಂದ ಅಂಗಾಂಗಕ್ಕೆ ಆಮ್ಲಜನಕ ಒಯ್ಯುತ್ತವೆ.", te: "ఎర్ర రక్త కణాలు ఊపిరితప్తల నుండి కణజాలానికి ఆక్సిజన్ తరలిస్తాయి.", hi: "लाल रक्त कोशिकाएँ फेफड़ों से ऊतकों तक ऑक्सीजन ले जाती हैं।" },
  },
  wbc: {
    aliases: ["wbc", "white blood cell count", "wbc count", "total leukocyte count", "tlc", "leucocyte count"],
    unit: "cells/µL", range: [4000, 11000],
    why: { en: "Shows whether the immune system is fighting an infection or inflammation.", kn: "ಪ್ರತಿರೋಧಕ ವ್ಯವಸ್ಥೆ ಸೋಂಕು/ಉರಿಯೂತ ಎದುರಿಸುತ್ತಿದೆಯೇ ಎಂಬುದನ್ನು ತೋರಿಸುತ್ತದೆ.", te: "రోగనిరోధక వ్యవస్థ ఇన్‌ఫెక్షన్/మంటతో పోరాడుతున్నదా చూపుతుంది.", hi: "बताता है कि प्रतिरक्षा तंत्र संक्रमण से लड़ रहा है या नहीं।" },
    edu: { en: "White blood cells defend the body against infection.", kn: "ಶ್ವೇತ ರಕ್ತ ಕಣಗಳು ಸೋಂಕಿನ ವಿರುದ್ಧ ರಕ್ಷಿಸುತ್ತವೆ.", te: "తెల్ల రక్త కణాలు ఇన్‌ఫెక్షన్‌కు వ్యతిరేకంగా రక్షిస్తాయి.", hi: "श्वेत रक्त कोशिकाएँ संक्रमण से बचाव करती हैं।" },
  },
  platelets: {
    aliases: ["platelet count", "platelets", "plt", "thrombocyte count"],
    unit: "cells/µL", range: [150000, 450000],
    why: { en: "Checked for clotting ability and bleeding risk.", kn: "ರಕ್ತ ಹೆಪ್ಪುಗಟ್ಟುವಿಕೆ ಮತ್ತು ರಕ್ತಸ್ರಾವ ಅಪಾಯ ಪರಿಶೀಲನೆಗೆ.", te: "రక్తం గడ్డకట్టే సామర్థ్యం, రక్తస్రావ ప్రమాద తనిఖీకి.", hi: "थक्का जमने की क्षमता और रक्तस्राव जोखिम की जाँच।" },
    edu: { en: "Platelets stop bleeding by clumping at injury sites.", kn: "ಪ್ಲೇಟ್‌ಲೆಟ್‌ಗಳು ಗಾಯದಲ್ಲಿ ರಕ್ತ ಸ್ರಾವ ನಿಲ್ಲಿಸುತ್ತವೆ.", te: "ప్లేట్‌లెట్లు గాయం వద్ద రక్తస్రావాన్ని ఆపుతాయి.", hi: "प्लेटलेट चोट की जगह रक्त बहना रोकते हैं।" },
  },
  glucose: {
    aliases: ["glucose", "fasting glucose", "fasting blood sugar", "fbs", "blood sugar fasting", "glucose fasting"],
    unit: "mg/dL", range: [70, 99],
    why: { en: "Screens for diabetes and low blood sugar.", kn: "ಮಧುಮೇಹ ಮತ್ತು ಕಡಿಮೆ ರಕ್ತ ಸಕ್ಕರೆ ಪರೀಕ್ಷೆಗೆ.", te: "మధుమేహం మరియు తక్కువ రక్త చక్కెర తనిఖీకి.", hi: "मधुमेह और निम्न रक्त शर्करा की जाँच।", },
    edu: { en: "Glucose is the body's main fuel, measured after an overnight fast.", kn: "ಗ್ಲುಕೋಸ್ ಶರೀರದ ಮುಖ್ಯ ಇಂಧನ; ರಾತ್ರಿ ಉಪವಾಸದ ನಂತರ ಅಳೆಯುತ್ತಾರೆ.", te: "గ్లూకోస్ శరీర ముఖ్య ఇంధనం; రాత్రి ఉపవాసం తర్వాత కొలుస్తారు.", hi: "ग्लूकोज शरीर का मुख्य ईंधन है; रात के उपवास के बाद मापा जाता है।" },
  },
  hba1c: {
    aliases: ["hba1c", "glycated hemoglobin", "glycosylated hemoglobin", "a1c"],
    unit: "%", range: [4.0, 5.6],
    why: { en: "Shows average blood sugar over the past 2-3 months; used to monitor diabetes.", kn: "2-3 ತಿಂಗಳ ಸರಾಸರಿ ರಕ್ತ ಸಕ್ಕರೆ; ಮಧುಮೇಹ ಮೇಲ್ವಿಚಾರಣೆಗೆ.", te: "2-3 నెలల సగటు రక్త చక్కెర; మధుమేహ పర్యవేక్షణకు.", hi: "2-3 महीने का औसत रक्त शर्करा; मधुमेह निगरानी हेतु।" },
    edu: { en: "HbA1c reflects long-term sugar control, not one meal.", kn: "HbA1c ದೀರ್ಘಕಾಲೀನ ಸಕ್ಕರೆ ನಿಯಂತ್ರಣ ತೋರಿಸುತ್ತದೆ.", te: "HbA1c దీర్ఘకాల చక్కెర నియంత్రణను చూపుతుంది.", hi: "HbA1c दीर्घकालिक शर्करा नियंत्रण दिखाता है।" },
  },
  cholesterol: {
    aliases: ["total cholesterol", "cholesterol total", "serum cholesterol", "cholesterol"],
    unit: "mg/dL", range: [0, 200],
    why: { en: "Part of heart and blood-vessel risk assessment.", kn: "ಹೃದಯ ಮತ್ತು ರಕ್ತನಾಳ ಅಪಾಯ ಮೌಲ್ಯಮಾಪನದ ಭಾಗ.", te: "గుండె, రక్తనాళాల ప్రమాద అంచనాలో భాగం.", hi: "हृदय और रक्तवाहिका जोखिम मूल्यांकन का हिस्सा।" },
    edu: { en: "Cholesterol builds cells; excess can deposit in vessels.", kn: "ಕೊಲೆಸ್ಟರಾಲ್ ಕೋಶ ನಿರ್ಮಾಣಕ್ಕೆ; ಹೆಚ್ಚಳ ನಾಳಗಳಲ್ಲಿ ಶೇಖರವಾಗಬಹುದು.", te: "కొలెస్ట్రాల్ కణ నిర్మాణానికి; ఎక్కువైతే నాళాల్లో చేరుతుంది.", hi: "कोलेस्ट्रॉल कोशिका निर्माण के लिए; अधिक होने पर वाहिकाओं में जम सकता है।" },
  },
  tsh: {
    aliases: ["tsh", "thyroid stimulating hormone", "thyrotropin"],
    unit: "mIU/L", range: [0.4, 4.0],
    why: { en: "Screens how the thyroid gland is working; controls metabolism.", kn: "ಥೈರಾಯ್ಡ್ ಗ್ರಂಥಿ ಕಾರ್ಯದ ಪರಿಶೀಲನೆ; ಚಯಾಪಚಯ ನಿಯಂತ್ರಿಸುತ್ತದೆ.", te: "థైరాయిడ్ గ్రంథి పనితీరు తనిఖీ; జీవక్రియ నియంత్రిస్తుంది.", hi: "थायरॉयड ग्रंथि की कार्यक्षमता जाँच; चयापचय नियंत्रित करता है।" },
    edu: { en: "TSH is the brain's signal that sets thyroid hormone output.", kn: "TSH ಮೆದಳಿನ ಸಂಕೇತ; ಥೈರಾಯ್ಡ್ ಹಾರ್ಮೋನ್ ಪ್ರಮಾಣ ನಿಗದಿಸುತ್ತದೆ.", te: "TSH మెదడి సంకేతం; థైరాయిడ్ హార్మోన్ స్థాయిని నిర్ణయిస్తుంది.", hi: "TSH मस्तिष्क का संकेत है जो थायरॉयड हार्मोन निर्धारित करता है।" },
  },
  t3: {
    aliases: ["free t3", "t3", "ft3", "triiodothyronine"],
    unit: "pg/mL", range: [2.3, 4.2],
    why: { en: "Measures the active thyroid hormone that drives day-to-day metabolism.", kn: "ಸಕ್ರಿಯ ಥೈರಾಯ್ಡ್ ಹಾರ್ಮೋನ್ ಅಳತೆ.", te: "చురుకైన థైరాయిడ్ హార్మోన్ కొలత.", hi: "सक्रिय थायरॉयड हार्मोन की माप।" },
    edu: { en: "T3 is the form of thyroid hormone the body actually uses.", kn: "T3 ಶರೀರ ಬಳಸುವ ಥೈರಾಯ್ಡ್ ಹಾರ್ಮೋನ್ ರೂಪ.", te: "T3 శరీరం వాడే థైరాయిడ్ హార్మోన్ రూపం.", hi: "T3 वह रूप है जिसे शरीर उपयोग करता है।" },
  },
  t4: {
    aliases: ["free t4", "t4", "ft4", "thyroxine"],
    unit: "ng/dL", range: [0.8, 1.8],
    why: { en: "Measures the main thyroid hormone reserve.", kn: "ಮುಖ್ಯ ಥೈರಾಯ್ಡ್ ಹಾರ್ಮೋನ್ ಸಂಚಯ ಅಳತೆ.", te: "ప్రధాన థైరాయిడ్ హార్మోన్ నిల్వ కొలత.", hi: "मुख्य थायरॉयड हार्मोन भंडार माप।" },
    edu: { en: "Most T4 is converted into T3 inside the body.", kn: "T4 ಹೆಚ್ಚಾಗಿ T3 ಆಗಿ ಪರಿವರ್ತನೆಯಾಗುತ್ತದೆ.", te: "T4 ఎక్కువగా T3 గా మారుతుంది.", hi: "अधिकांश T4 शरीर में T3 बन जाता है।" },
  },
  vitaminD: {
    aliases: ["vitamin d", "25 hydroxy vitamin d", "25-oh vitamin d", "vit d", "vitamin d3"],
    unit: "ng/mL", range: [30, 100],
    why: { en: "Checked for bone health and calcium absorption.", kn: "ಮೂಳೆ ಆರೋಗ್ಯ ಮತ್ತು ಕ್ಯಾಲ್ಸಿಯಂ ಹೀರಿಕೆ ಪರಿಶೀಲನೆಗೆ.", te: "ఎముక ఆరోగ్యం, కాల్షియం శోషణ తనిఖీకి.", hi: "हड्डी स्वास्थ्य और कैल्शियम अवशोषण जाँच।" },
    edu: { en: "Vitamin D mostly comes from sunlight and strengthens bones.", kn: "ವಿಟಮಿನ್ D ಬಹುತೇಕ ಸೂರ್ಯನ ಬೆಳಕಿಂದ; ಮೂಳೆ ಬಲಗೊಳಿಸುತ್ತದೆ.", te: "విటమిన్ D ఎక్కువగా సూర్యకాంతి నుండి; ఎముకలు బలోపేతం చేస్తుంది.", hi: "विटामिन D मुख्यतः धूप से; हड्डियाँ मजबूत करता है।" },
  },
  creatinine: {
    aliases: ["creatinine", "serum creatinine", "creat"],
    unit: "mg/dL", range: [0.6, 1.3],
    why: { en: "Shows how well the kidneys filter waste.", kn: "ಮೂತ್ರಪಿಂಡ ಶೋಧನಾ ಸಾಮರ್ಥ್ಯ ತೋರಿಸುತ್ತದೆ.", te: "మూత్రపిండాల శోధన సామర్థ్యం చూపుతుంది.", hi: "गुर्दे की छनाई क्षमता दिखाता है।" },
    edu: { en: "Creatinine is a muscle waste product cleared by the kidneys.", kn: "ಕ್ರಿಯಾಟಿನಿನ್ ಸ್ನಾಯು ತ್ಯಾಜ್ಯ; ಮೂತ್ರಪಿಂಡ ತೆರವುಗೊಳಿಸುತ್ತದೆ.", te: "క్రియాటినిన్ కండరాల వ్యర్థం; మూత్రపిండాలు తొలగిస్తాయి.", hi: "क्रिएटिनिन मांसपेशी अपशिष्ट है; गुर्दे निकालते हैं।" },
  },
  sodium: {
    aliases: ["sodium", "na+", "na", "serum sodium"],
    unit: "mmol/L", range: [135, 145],
    why: { en: "Checks fluid and electrolyte balance.", kn: "ದ್ರವ ಮತ್ತು ಎಲೆಕ್ಟ್ರೊಲೈಟ್ ಸಮತೋಲನ ಪರಿಶೀಲನೆ.", te: "ద్రవ, ఎలక్ట్రోలైట్ సమతుల్య తనిఖీ.", hi: "द्रव और इलेक्ट्रोलाइट संतुलन जाँच।" },
    edu: { en: "Sodium regulates water balance and nerve signals.", kn: "ಸೋಡಿಯಂ ನೀರಿನ ಸಮತೋಲನ ಮತ್ತು ನರ ಸಂಕೇತ ನಿಯಂತ್ರಿಸುತ್ತದೆ.", te: "సోడియం నీటి సమతుల్యం, నాడి సంకేతాల నియంత్రణ.", hi: "सोडियम जल संतुलन और तंत्रिका संकेत नियंत्रित करता है।" },
  },
  potassium: {
    aliases: ["potassium", "k+", "serum potassium"],
    unit: "mmol/L", range: [3.5, 5.1],
    why: { en: "Checked for heart rhythm and muscle function.", kn: "ಹೃದಯ ಬಡಿತ ಮತ್ತು ಸ್ನಾಯು ಕಾರ್ಯಕ್ಕೆ.", te: "గుండె లయ, కండరాల పనితీరుకు.", hi: "हृदय ताल और मांसपेशी कार्य हेतु।" },
    edu: { en: "Potassium keeps the heartbeat steady.", kn: "ಪೊಟ್ಯಾಸಿಯಂ ಹೃದಯ ಬಡಿತ ಸ್ಥಿರವಾಗಿಡುತ್ತದೆ.", te: "పొటాషియం గుండె లయను స్థిరంగా ఉంచుతుంది.", hi: "पोटैशियम हृदय ताल स्थिर रखता है।" },
  },
};

/* ------------------------------------------------------------
   App state
------------------------------------------------------------ */
let state = {
  lang: "en",
  rows: [],
  editingIndex: null,
  sourceLabel: "",
  sourceMethod: "",
  ocrConfidence: null,
  reportDate: null,
  analysisDone: false,
};

const $ = (id) => document.getElementById(id);
const t = (key) => {
  const v = (I18N[state.lang] || I18N.en)[key];
  return typeof v === "function" ? v : v !== undefined ? v : key;
};
const tf = (key, ...args) => (I18N[state.lang] || I18N.en)[key](...args);

/* ------------------------------------------------------------
   Helpers
------------------------------------------------------------ */
function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => (el.hidden = true), 3200);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function fmt(value) {
  if (typeof value !== "number" || !isFinite(value)) return String(value ?? "—");
  if (Math.abs(value) >= 100000) return value.toLocaleString("en-US");
  return String(value);
}

function classify(row) {
  if (typeof row.value !== "number" || !isFinite(row.value)) return "unknown";
  const [low, high] = row.range || [];
  if (typeof low !== "number" || typeof high !== "number") {
    // explicit lab flag can still classify
    if (row.flag === "high" || row.flag === "abnormal") return row.flag === "abnormal" ? "unknown" : "high";
    if (row.flag === "low") return "low";
    return "unknown";
  }
  if (row.value < low) return "low";
  if (row.value > high) return "high";
  return "normal";
}

function statusWord(status) {
  return status === "high" ? t("high") : status === "low" ? t("low") : status === "normal" ? t("normal") : t("unknown");
}

function confidenceLevel(c) {
  if (c === null || c === undefined) return { label: t("confMed"), cls: "med" };
  if (c >= 0.85) return { label: t("confHigh"), cls: "high" };
  if (c >= 0.6) return { label: t("confMed"), cls: "med" };
  return { label: t("confLow"), cls: "low" };
}

function explanationFor(row) {
  const L = I18N[state.lang] || I18N.en;
  const status = classify(row);
  const [low, high] = row.range || ["?", "?"];
  if (status === "normal") return L.statusNormal(row.name, fmt(row.value), row.unit, fmt(low), fmt(high));
  if (status === "high") return L.statusHigh(row.name, fmt(row.value), row.unit, fmt(low), fmt(high));
  if (status === "low") return L.statusLow(row.name, fmt(row.value), row.unit, fmt(low), fmt(high));
  return L.statusUnknown(row.name, fmt(row.value), row.unit);
}

function libraryOf(row) {
  return row.key ? TEST_LIBRARY[row.key] : null;
}

/* ------------------------------------------------------------
   RENDER: review table (extracted rows, editable)
------------------------------------------------------------ */
function renderReview() {
  const tbody = $("resultsBody");
  tbody.innerHTML = "";
  state.rows.forEach((row, i) => {
    const status = classify(row);
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    nameTd.innerHTML = `
      <div class="test-name">${escapeHtml(row.name)}</div>
      <button class="edit-btn" type="button" data-edit="${i}">${state.lang === "en" ? "Edit" : state.lang === "hi" ? "संपादित करें" : state.lang === "kn" ? "ಸಂಪಾದಿಸಿ" : "సవరించండి"}</button>
      ${row.inheritedRange ? `<div class="cell-note">${escapeHtml(t("inherited"))}</div>` : ""}`;

    const valueTd = document.createElement("td");
    valueTd.textContent = fmt(row.value);

    const unitTd = document.createElement("td");
    unitTd.textContent = row.unit || "—";

    const rangeTd = document.createElement("td");
    rangeTd.textContent = row.range ? `${fmt(row.range[0])} – ${fmt(row.range[1])}` : "—";

    const flagTd = document.createElement("td");
    const flagEl = document.createElement("span");
    flagEl.className = `flag flag-${status}`;
    flagEl.textContent = statusWord(status);
    flagTd.appendChild(flagEl);

    const confTd = document.createElement("td");
    const cl = confidenceLevel(row.confidence);
    confTd.innerHTML = `<span class="conf conf-${cl.cls}">${escapeHtml(cl.label)}</span>`;

    tr.append(nameTd, valueTd, unitTd, rangeTd, flagTd, confTd);
    tbody.appendChild(tr);
  });

  const methodNote = state.sourceMethod
    ? `${state.sourceMethod === "pdf-text" ? "PDF text layer" : state.sourceMethod === "pdf-ocr" ? "Scanned PDF (OCR)" : "Image OCR"}`
    : "Demo sample";
  $("fileBanner").innerHTML =
    `<strong>${escapeHtml(state.sourceLabel)}</strong> · ${escapeHtml(methodNote)}` +
    (state.ocrConfidence !== null && state.ocrConfidence !== undefined
      ? ` · OCR confidence: <strong>${Math.round(state.ocrConfidence)}%</strong>`
      : "") +
    (state.reportDate ? ` · ${escapeHtml(t("reportDate"))}: <strong>${escapeHtml(state.reportDate)}</strong>` : "") +
    (state.sourceMethod ? ` — ${state.lang === "en" ? "verify every row below before analysis" : "ವಿಶ್ಲೇಷಣೆಗೆ ಮೊದಲು ಪ್ರತಿ ಸಾಲನ್ನು ಪರಿಶೀಲಿಸಿ / విశ్లేషణకు ముందు ప్రతి వరుసను సరిచూడండి"}` : "");
}

/* ------------------------------------------------------------
   RENDER: dashboard (overview, charts, test cards)
------------------------------------------------------------ */
function computeStats() {
  const stats = { total: state.rows.length, normal: 0, high: 0, low: 0, unknown: 0 };
  state.rows.forEach((r) => { stats[classify(r)]++; });
  return stats;
}

function rangePosition(row) {
  // 0..100 position of the value between low and high (with margins).
  if (!Array.isArray(row.range) || row.range.length !== 2) return null;
  const [low, high] = row.range;
  if (typeof low !== "number" || typeof high !== "number" || high <= low) return null;
  const min = low - (high - low) * 0.5;
  const max = high + (high - low) * 0.5;
  return Math.max(0, Math.min(100, ((row.value - min) / (max - min)) * 100));
}

function renderDashboard() {
  const stats = computeStats();
  $("dashDate").textContent = state.reportDate ? `${t("reportDate")}: ${state.reportDate}` : "";
  $("sumTotal").textContent = String(stats.total);
  $("sumNormal").textContent = String(stats.normal);
  $("sumHigh").textContent = String(stats.high);
  $("sumLow").textContent = String(stats.low);

  // Stacked distribution bar
  const pct = (n) => (stats.total ? (n / stats.total) * 100 : 0);
  $("stackBar").innerHTML = `
    <div class="seg seg-ok" style="width:${pct(stats.normal)}%" title="${t("inRange")}: ${stats.normal}"></div>
    <div class="seg seg-high" style="width:${pct(stats.high)}%" title="${t("aboveRange")}: ${stats.high}"></div>
    <div class="seg seg-low" style="width:${pct(stats.low)}%" title="${t("belowRange")}: ${stats.low}"></div>
    <div class="seg seg-unk" style="width:${pct(stats.unknown)}%" title="${t("noRange")}: ${stats.unknown}"></div>`;

  // Donut
  const okA = pct(stats.normal), hiA = okA + pct(stats.high), loA = hiA + pct(stats.low);
  $("donut").style.background =
    `conic-gradient(var(--ok) 0 ${okA}%, var(--high) ${okA}% ${hiA}%, var(--low) ${hiA}% ${loA}%, #ccc ${loA}% 100%)`;
  $("donut").dataset.center = String(stats.total);

  // Important findings
  const flagged = state.rows.filter((r) => ["high", "low"].includes(classify(r)));
  const findList = $("findList");
  if (!flagged.length) {
    findList.innerHTML = `<li class="ok-note">${escapeHtml(t("noFindings"))}</li>`;
  } else {
    findList.innerHTML = flagged
      .map((r) => `<li><strong>${escapeHtml(r.name)}</strong> — ${statusWord(classify(r))} (${fmt(r.value)}${r.unit ? " " + escapeHtml(r.unit) : ""}; ${r.range ? fmt(r.range[0]) + "–" + fmt(r.range[1]) : "?"})</li>`)
      .join("");
  }

  // Test cards
  const grid = $("testCards");
  grid.innerHTML = "";
  state.rows.forEach((row) => {
    const status = classify(row);
    const lib = libraryOf(row);
    const pos = rangePosition(row);
    const card = document.createElement("div");
    card.className = `test-card status-${status}`;

    const bar = pos !== null
      ? `<div class="range-track">
           <div class="range-band"></div>
           <div class="range-marker" style="left:${pos}%"></div>
           <div class="range-edge lo" title="${fmt(row.range[0])}">${fmt(row.range[0])}</div>
           <div class="range-edge hi" title="${fmt(row.range[1])}">${fmt(row.range[1])}</div>
         </div>`
      : `<div class="range-missing">${escapeHtml(t("noRange"))}</div>`;

    card.innerHTML = `
      <div class="tc-head">
        <div>
          <div class="tc-name">${escapeHtml(row.name)}</div>
          <div class="tc-value">${fmt(row.value)}${row.unit ? ` <span class="tc-unit">${escapeHtml(row.unit)}</span>` : ""}</div>
        </div>
        <span class="flag flag-${status}">${statusWord(status)}</span>
      </div>
      ${bar}
      <details class="tc-detail">
        <summary>${escapeHtml(t("whatItMeans"))}</summary>
        <div class="tc-fact"><span class="tag tag-fact">${escapeHtml(t("extractedFact"))}</span> ${escapeHtml(explanationFor(row))}</div>
        <div class="tc-why"><span class="tag tag-edu">${escapeHtml(t("generalEdu"))}</span>
          <p><strong>${escapeHtml(t("whyDone"))}:</strong> ${escapeHtml((lib && lib.why && (lib.why[state.lang] || lib.why.en)) || t("genericWhy"))}</p>
          <p>${escapeHtml((lib && lib.edu && (lib.edu[state.lang] || lib.edu.en)) || t("genericEdu"))}</p>
        </div>
      </details>`;
    grid.appendChild(card);
  });
}

/* ------------------------------------------------------------
   RENDER: comprehensive overall summary
------------------------------------------------------------ */
function renderSummary() {
  const stats = computeStats();
  const L = I18N[state.lang] || I18N.en;
  const flagged = state.rows.filter((r) => ["high", "low"].includes(classify(r)));
  const uncertain = state.rows.filter((r) => {
    const c = classify(r);
    if (c === "unknown") return true;
    if (r.confidence !== null && r.confidence !== undefined && r.confidence < 0.85 && r.extracted) return true;
    return !r.range;
  });

  const countsLine =
    `${t("totalTests")}: <strong>${stats.total}</strong> · ${t("inRange")}: <strong>${stats.normal}</strong> · ` +
    `${t("aboveRange")}: <strong>${stats.high}</strong> · ${t("belowRange")}: <strong>${stats.low}</strong> · ${t("noRange")}: <strong>${stats.unknown}</strong>`;

  const overview =
    `${escapeHtml(state.sourceLabel)} — ${flagged.length
      ? (state.lang === "en" ? `${flagged.length} of ${stats.total} extracted values fall outside the reference range printed with them.`
        : state.lang === "kn" ? `${stats.total} ರಲ್ಲಿ ${flagged.length} ಮೌಲ್ಯಗಳು ಶ್ರೇಣಿ ಹೊರಗೆ ಇವೆ.`
        : state.lang === "te" ? `${stats.total}లో ${flagged.length} విలువలు పరిధి వెలుపల ఉన్నాయి.`
        : `${stats.total} में से ${flagged.length} मान सीमा से बाहर हैं।`)
      : t("noFindings")}`;

  const findingsHtml = flagged.length
    ? `<ul>${flagged.map((r) => `<li><strong>${escapeHtml(r.name)}</strong> — ${escapeHtml(statusWord(classify(r)))}: ${fmt(r.value)}${r.unit ? " " + escapeHtml(r.unit) : ""} ${r.range ? `(${fmt(r.range[0])}–${fmt(r.range[1])})` : ""}</li>`).join("")}</ul>`
    : `<p class="ok-note">${escapeHtml(t("noFindings"))}</p>`;

  const explainHtml = flagged.length
    ? `<ul>${flagged.map((r) => `<li><strong>${escapeHtml(r.name)}:</strong> ${escapeHtml(explanationFor(r))}</li>`).join("")}</ul>`
    : `<p class="ok-note">${escapeHtml(t("noFindings"))}</p>`;

  const missingHtml = uncertain.length
    ? `<ul>${uncertain.map((r) => {
        const bits = [];
        if (!r.range) bits.push(state.lang === "en" ? "no reference range" : state.lang === "kn" ? "ಉಲ್ಲೇಖ ಶ್ರೇಣಿ ಇಲ್ಲ" : state.lang === "te" ? "సూచి పరిధి లేదు" : "संदर्भ सीमा नहीं");
        if (classify(r) === "unknown" && r.range) bits.push(state.lang === "en" ? "status could not be judged" : "ಸ್ಥಿತಿ ನಿರ್ಧಾರಿಸಲಾಗಲಿಲ್ಲ / స్థితి నిర్ణయించలేకపోయాము");
        if (r.extracted && r.confidence < 0.85) bits.push(state.lang === "en" ? "low OCR confidence" : "ಕಡಿಮೆ OCR ವಿಶ್ವಾಸ / తక్కువ OCR విశ్వాసం");
        return `<li><strong>${escapeHtml(r.name)}</strong> — ${bits.join(", ")}</li>`;
      }).join("")}</ul>`
    : `<p class="ok-note">${escapeHtml(t("noMissing"))}</p>`;

  const eduTopics = [];
  if (stats.high || stats.low) {
    eduTopics.push(
      state.lang === "en" ? "Out-of-range values on a single report are common and often temporary; they are a reason to talk to a doctor, not a diagnosis by themselves."
        : state.lang === "kn" ? "ಒಂದೇ ವರದಿಯಲ್ಲಿ ಶ್ರೇಣಿ ಹೊರಗಿನ ಮೌಲ್ಯಗಳು ಸಾಮಾನ್ಯ ಮತ್ತು ಆಗಾಗ್ಗೆ ತಾತ್ಕಾಲಿಕ; ಇವು ವೈದ್ಯರೊಂದಿಗೆ ಮಾತನಾಡಲು ಕಾರಣ, ರೋಗನಿರ್ಣಯವಲ್ಲ."
        : state.lang === "te" ? "ఒకే నివేదికలో పరిధి వెలుపల విలువలు సాధారణం, తరచుగా తాత్కాలికం; వైద్యుడితో మాట్లాడటానికి కారణం, రోగనిర్ణయం కాదు."
        : "एक रिपोर्ट में सीमा से बाहर मान आम और अक्सर अस्थायी होते हैं; ये डॉक्टर से बात करने का कारण हैं, स्वयं निदान नहीं।"
    );
  }
  if (state.rows.some((r) => r.key === "hba1c" || r.key === "glucose")) {
    eduTopics.push(
      state.lang === "en" ? "Blood-sugar tests are usually interpreted together: fasting glucose reflects today, HbA1c reflects the last 2-3 months."
        : state.lang === "kn" ? "ರಕ್ತ ಸಕ್ಕರೆ ಪರೀಕ್ಷೆಗಳನ್ನು ಒಟ್ಟಿಗೆ ಅರ್ಥೈಸಲಾಗುತ್ತದೆ: ಉಪವಾಸ ಗ್ಲುಕೋಸ್ ಇಂದಿನ, HbA1c 2-3 ತಿಂಗಳ."
        : state.lang === "te" ? "రక్త చక్కెర పరీక్షలను కలిపి అర్థం చేసుకోవాలి: ఉపవాస గ్లూకోస్ ఈరోజు, HbA1c 2-3 నెలలు."
        : "रक्त शर्करा परीक्षण एकसाथ देखे जाते हैं: उपवास ग्लूकोज आज का, HbA1c 2-3 महीने का।"
    );
  }
  if (!eduTopics.length) eduTopics.push(L.genericEdu);

  const focusNames = (flagged.length ? flagged : state.rows).slice(0, 3).map((r) => r.name);
  const questions = [];
  focusNames.forEach((n) => { questions.push(L.q1(n)); questions.push(L.q2(n)); });
  questions.push(L.q3, L.q4);

  $("summaryBox").innerHTML = `
    <h3>${escapeHtml(t("sumTitle"))}</h3>
    <div class="sum-part"><h4>1. ${escapeHtml(t("s1"))}</h4><p>${overview}</p></div>
    <div class="sum-part"><h4>2. ${escapeHtml(t("s2"))}</h4><p>${escapeHtml(String(stats.total))}</p></div>
    <div class="sum-part"><h4>3. ${escapeHtml(t("s3"))}</h4><p>${countsLine}</p></div>
    <div class="sum-part"><h4>4. ${escapeHtml(t("s4"))}</h4>${findingsHtml}</div>
    <div class="sum-part"><h4>5. ${escapeHtml(t("s5"))}</h4>${explainHtml}</div>
    <div class="sum-part"><h4>6. ${escapeHtml(t("s6"))}</h4>${missingHtml}</div>
    <div class="sum-part"><h4>7. ${escapeHtml(t("s7"))}</h4><ul>${eduTopics.map((e) => `<li>${escapeHtml(e)}</li>`).join("")}</ul></div>
    <div class="sum-part"><h4>8. ${escapeHtml(t("s8"))}</h4><p>${escapeHtml(L.doctorIntro)}</p><ol>${questions.map((q) => `<li>${escapeHtml(q)}</li>`).join("")}</ol></div>
    <p class="summary-note">${escapeHtml(t("eduEdu"))}</p>`;
}

/* ------------------------------------------------------------
   Section visibility / language application
------------------------------------------------------------ */
function reveal(ids) {
  ids.forEach((id) => $(id).removeAttribute("hidden"));
}

function applyLanguageToStaticUi() {
  const map = {
    "nav-how": t("navHow"), "nav-results": t("navResults"), "nav-dash": t("navDashboard"),
    "nav-summary": t("navSummary"), "rev-title": t("reviewTitle"), "rev-sub": t("reviewSub"),
    "dash-title": t("dashTitle"), "disclaimer-title": t("disclaimerTitle"),
    "label-total": t("totalTests"), "label-in": t("inRange"), "label-high": t("aboveRange"), "label-low": t("belowRange"),
    "findings-title": t("findings"), "confirmAnalyze": t("confirmAnalyze"), "addRow": t("addTest"),
    "resetResults": t("reset"), "printSummary": t("print"), "sum-heading": t("sumTitle"),
  };
  Object.keys(map).forEach((id) => {
    const el = $(id);
    if (el) el.textContent = map[id];
  });
  const th = ["thTest", "thResult", "thUnit", "thRange", "thFlag", "thConf"];
  const vals = [t("thTest"), t("thResult"), t("thUnit"), t("thRange"), t("thFlag"), t("thConf")];
  th.forEach((id, i) => { const el = $(id); if (el) el.textContent = vals[i]; });
}

function rerenderAll() {
  applyLanguageToStaticUi();
  if (state.rows.length) renderReview();
  if (state.analysisDone) { renderDashboard(); renderSummary(); }
}

/* ------------------------------------------------------------
   Pipeline: upload -> validate -> OCR -> review
------------------------------------------------------------ */
const MAX_FILE_BYTES = 10 * 1024 * 1024;

function looksLikePdf(bytes) { return bytes.length > 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46; }
function looksLikeJpeg(bytes) { return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff; }
function looksLikePng(bytes) { return bytes.length > 7 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47; }

async function validateFile(file) {
  if (!file) throw { code: "no-file", message: "No file selected." };
  if (file.size > MAX_FILE_BYTES) throw { code: "too-large", message: "This file is larger than 10 MB. Please upload a smaller file." };
  const head = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const isPdf = looksLikePdf(head), isJpg = looksLikeJpeg(head), isPng = looksLikePng(head);
  const extOk = /\.(pdf|jpe?g|png)$/i.test(file.name);
  if (!isPdf && !isJpg && !isPng) {
    // Extension cannot rescue a bad signature: this is what blocks
    // renamed/executable uploads masquerading as reports.
    throw {
      code: "bad-type",
      message: extOk
        ? "The file content does not match its extension. Please export a real PDF, JPG or PNG."
        : "Unsupported file type. Please upload a PDF, JPG or PNG report.",
    };
  }
  return { isPdf, isJpg, isPng };
}

function showLoader(show, pct, stage) {
  const overlay = $("ocrLoader");
  overlay.hidden = !show;
  if (show) {
    $("loaderPct").textContent = pct !== undefined ? `${Math.round(pct)}%` : "";
    $("loaderStage").textContent = stage || "";
  }
}

async function handleFile(file) {
  try {
    const kind = await validateFile(file);
    showLoader(true, 0, "Starting");
    const deps = {
      pdfjsLib: window.pdfjsLib,
      Tesseract: window.Tesseract,
      isPdf: () => kind.isPdf,
      isImage: () => kind.isJpg || kind.isPng,
      makeCanvas: (w, h) => {
        const c = document.createElement("canvas");
        c.width = Math.floor(w); c.height = Math.floor(h);
        return c;
      },
    };
    if (kind.isPdf && !window.pdfjsLib) throw { code: "no-lib", message: "The PDF engine could not be loaded. Check your internet connection and reload the page." };
    if (!window.Tesseract) throw { code: "no-lib", message: "The OCR engine could not be loaded. Check your internet connection and reload the page." };

    const result = await LabExplainExtraction.performExtraction(file, deps, (pct, stage) => showLoader(true, pct, stage));
    showLoader(false);

    const parsed = LabExplainExtraction.parseReportText(result.text, TEST_LIBRARY);
    if (!parsed.rows.length) {
      toast("No test rows were recognized. Use “Add a Test” to enter values manually, or upload a clearer report.");
      reveal(["results"]);
      state.sourceLabel = file.name;
      state.sourceMethod = result.method;
      state.ocrConfidence = result.confidence;
      state.reportDate = parsed.date;
      state.rows = [];
      state.analysisDone = false;
      renderReview();
      return;
    }

    state.rows = parsed.rows;
    state.sourceLabel = file.name;
    state.sourceMethod = result.method;
    state.ocrConfidence = result.confidence;
    state.reportDate = parsed.date;
    state.analysisDone = false;
    reveal(["results"]);
    renderReview();
    toast(`${parsed.rows.length} tests extracted — please review before analysis.`);
    $("results").scrollIntoView({ behavior: "smooth" });
  } catch (err) {
    showLoader(false);
    // Friendly message only — never expose internals to the user.
    toast(err && err.message ? err.message : "The file could not be processed. Please try again.");
  }
}

/* ------------------------------------------------------------
   Demo sample loader (clearly labelled, kept for offline demos)
------------------------------------------------------------ */
const SAMPLE_KEYS = {
  cbc: ["hemoglobin", "rbc", "wbc", "platelets"],
  metabolic: ["glucose", "hba1c", "cholesterol", "creatinine", "sodium", "potassium"],
  thyroid: ["tsh", "t3", "t4"],
};
const DISPLAY_NAMES = {
  hemoglobin: "Hemoglobin (Hb)", rbc: "RBC Count", wbc: "WBC Count (TLC)",
  platelets: "Platelet Count", glucose: "Glucose (Fasting)", hba1c: "HbA1c",
  cholesterol: "Total Cholesterol", creatinine: "Creatinine", sodium: "Sodium",
  potassium: "Potassium", tsh: "TSH", t3: "Free T3", t4: "Free T4",
};
const SAMPLE_VALUES = {
  cbc: { hemoglobin: 10.8, rbc: 4.0, wbc: 9200, platelets: 310000 },
  metabolic: { glucose: 118, hba1c: 6.2, cholesterol: 224, creatinine: 0.9, sodium: 139, potassium: 4.2 },
  thyroid: { tsh: 6.8, t3: 2.1, t4: 0.9 },
};

function loadSample(sampleKey, label) {
  const keys = SAMPLE_KEYS[sampleKey];
  const values = SAMPLE_VALUES[sampleKey];
  state.rows = keys.map((k) => {
    const lib = TEST_LIBRARY[k];
    return { key: k, name: DISPLAY_NAMES[k] || k, value: values[k], unit: lib.unit, range: [...lib.range], confidence: null, extracted: false };
  });
  state.sourceLabel = label;
  state.sourceMethod = "";
  state.ocrConfidence = null;
  state.reportDate = null;
  state.analysisDone = false;
  reveal(["results"]);
  renderReview();
  toast(`${label} — demo data, no OCR involved.`);
  $("results").scrollIntoView({ behavior: "smooth" });
}

function runAnalysis() {
  if (!state.rows.length) { toast("No tests to analyze yet."); return; }
  state.analysisDone = true;
  reveal(["dashboard", "summary"]);
  renderDashboard();
  renderSummary();
  toast("Analysis complete.");
  $("dashboard").scrollIntoView({ behavior: "smooth" });
}

/* ------------------------------------------------------------
   Edit modal (Save button AND Enter key both submit)
------------------------------------------------------------ */
const REF_PATTERN = /^\s*(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)\s*$/;

function openEdit(i) {
  state.editingIndex = i;
  const row = state.rows[i];
  $("editTitle").textContent = row.custom ? (state.lang === "kn" ? "ಪರೀಕ್ಷೆ ಸೇರಿಸಿ" : state.lang === "te" ? "పరీక్ష జోడించండి" : state.lang === "hi" ? "परीक्षण जोड़ें" : "Add Test")
    : (state.lang === "kn" ? "ಪರೀಕ್ಷೆ ಸಂಪಾದಿಸಿ" : state.lang === "te" ? "పరీక్ష సవరించండి" : state.lang === "hi" ? "परीक्षण संपादित करें" : "Edit Test");
  $("editName").value = String(row.name ?? "");
  $("editValue").value = String(row.value ?? "");
  $("editUnit").value = String(row.unit ?? "");
  $("editRef").value = row.range ? String(`${row.range[0]} - ${row.range[1]}`) : "";
  clearEditError();
  ["editName", "editValue", "editRef"].forEach((id) => $(id).classList.remove("invalid"));
  $("editModal").hidden = false;
  $("editName").focus();
}

function closeEdit() {
  $("editModal").hidden = true;
  state.editingIndex = null;
}

function showEditError(message, fieldIds = []) {
  const el = $("editError");
  el.textContent = message;
  el.hidden = false;
  ["editName", "editValue", "editUnit", "editRef"].forEach((id) => $(id).classList.remove("invalid"));
  fieldIds.forEach((id) => $(id).classList.add("invalid"));
  (fieldIds[0] ? $(fieldIds[0]) : el).focus();
}

function clearEditError() {
  const el = $("editError");
  el.hidden = true;
  el.textContent = "";
  ["editName", "editValue", "editUnit", "editRef"].forEach((id) => $(id).classList.remove("invalid"));
}

function readEditForm() {
  const formData = {
    name: String($("editName").value ?? "").trim(),
    valueRaw: String($("editValue").value ?? "").trim(),
    unit: String($("editUnit").value ?? "").trim(),
    refRaw: String($("editRef").value ?? "").trim(),
  };
  if (!formData.name) { showEditError("Test name is required.", ["editName"]); return null; }
  const value = Number(formData.valueRaw);
  if (formData.valueRaw === "" || !isFinite(value)) { showEditError("Result value must be a number (e.g. 13.5).", ["editValue"]); return null; }
  formData.value = value;
  if (!formData.unit) { showEditError("Unit is required (e.g. g/dL, mg/dL).", ["editUnit"]); return null; }

  if (formData.refRaw === "") {
    formData.range = null; // allowed: status stays Unknown, never invented
  } else {
    const refMatch = formData.refRaw.match(REF_PATTERN);
    if (!refMatch) { showEditError("Reference range must look like “low - high” using numbers.", ["editRef"]); return null; }
    const low = Number(refMatch[1]), high = Number(refMatch[2]);
    if (low < 0 || high < 0) { showEditError("Reference range values cannot be negative.", ["editRef"]); return null; }
    if (low >= high) { showEditError("The low end of the range must be smaller than the high end.", ["editRef"]); return null; }
    formData.range = [low, high];
  }
  return formData;
}

function saveEdit() {
  const i = state.editingIndex;
  if (i === null || i < 0 || i >= state.rows.length) {
    showEditError("This test no longer exists. Please close and try again.");
    return false;
  }
  const data = readEditForm();
  if (!data) return false;
  try {
    const row = state.rows[i];
    row.name = data.name;
    row.value = data.value;
    row.unit = data.unit;
    if (data.range) row.range = data.range;
    else row.range = row.range || null; // preserve existing range; never invent one
    row.confidence = 1; // user-verified
    row.inheritedRange = false;
    // Re-match the (possibly renamed) test against the library
    const matched = matchLibraryEntrySafe(data.name);
    if (matched) row.key = matched.key;

    closeEdit();
    renderReview();
    if (state.analysisDone) { renderDashboard(); renderSummary(); }
    toast(`Saved “${data.name}”.`);
    return true;
  } catch (err) {
    showEditError("Could not save the test: " + err.message);
    return false;
  }
}

function matchLibraryEntrySafe(name) {
  if (typeof LabExplainExtraction === "undefined") return null;
  const m = LabExplainExtraction.matchLibraryEntry(name, TEST_LIBRARY);
  return m ? { key: m.key } : null;
}

/* ------------------------------------------------------------
   Events
------------------------------------------------------------ */
document.addEventListener("DOMContentLoaded", () => {
  // PDF.js worker (CDN, no credentials involved)
  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  }

  // Mobile nav
  const navToggle = $("navToggle");
  const navLinks = $("navLinks");
  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  navLinks.querySelectorAll("a,button,select").forEach((a) =>
    a.addEventListener("click", () => navLinks.classList.remove("open"))
  );

  // Language switch
  $("langSelect").addEventListener("change", (e) => {
    state.lang = e.target.value;
    rerenderAll();
    toast(state.lang === "kn" ? "ಭಾಷೆ: ಕನ್ನಡ" : state.lang === "te" ? "భాష: తెలుగు" : state.lang === "hi" ? "भाषा: हिंदी" : "Language: English");
  });

  // Upload: picker + drag & drop
  const fileInput = $("fileInput");
  const dropZone = $("dropZone");
  fileInput.addEventListener("change", () => {
    if (fileInput.files.length) handleFile(fileInput.files[0]);
    fileInput.value = "";
  });
  ["dragenter", "dragover"].forEach((ev) =>
    dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.add("dragover"); })
  );
  ["dragleave", "drop"].forEach((ev) =>
    dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.classList.remove("dragover"); })
  );
  dropZone.addEventListener("drop", (e) => {
    if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
  });

  // Sample buttons (offline demo path — clearly labelled)
  document.querySelectorAll("[data-sample]").forEach((btn) =>
    btn.addEventListener("click", () => loadSample(btn.dataset.sample, `Demo sample: ${btn.textContent.trim()}`))
  );

  // Row edit (delegated)
  $("resultsBody").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-edit]");
    if (btn) openEdit(Number(btn.dataset.edit));
  });

  // Modal: submit via Save button OR Enter key inside any input
  $("editForm").addEventListener("submit", (e) => {
    e.preventDefault();
    saveEdit();
  });
  $("editCancel").addEventListener("click", closeEdit);
  $("editModal").addEventListener("click", (e) => {
    if (e.target === $("editModal")) closeEdit();
  });
  ["editName", "editValue", "editUnit", "editRef"].forEach((id) =>
    $(id).addEventListener("input", clearEditError)
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("editModal").hidden) closeEdit();
  });

  // Actions
  $("confirmAnalyze").addEventListener("click", runAnalysis);
  $("addRow").addEventListener("click", () => {
    state.rows.push({
      key: null, name: state.lang === "kn" ? "ಹೊಸ ಪರೀಕ್ಷೆ" : state.lang === "te" ? "కొత్త పరీక్ష" : state.lang === "hi" ? "नया परीक्षण" : "New Test",
      value: 0, unit: "", range: null, confidence: 1, custom: true, extracted: false,
    });
    renderReview();
    openEdit(state.rows.length - 1);
  });
  $("resetResults").addEventListener("click", () => {
    state.rows = [];
    state.analysisDone = false;
    ["results", "dashboard", "summary"].forEach((id) => $(id).setAttribute("hidden", ""));
    toast("Cleared. Upload a new report when ready.");
    $("upload").scrollIntoView({ behavior: "smooth" });
  });
  $("printSummary").addEventListener("click", () => window.print());

  applyLanguageToStaticUi();
});
