// ─────────────────────────────────────────────────────────────
// utils/aiSummary.js
// Mock AI report summary generator.
// Returns realistic-sounding medical summaries.
// Replace generateSummary() with a real AI API call later
// (e.g. Anthropic Claude, OpenAI GPT, Google Gemini).
// ─────────────────────────────────────────────────────────────

// Pool of mock summaries grouped by loose report "type" keywords
const summaryPool = {
  blood: [
    "Blood report indicates hemoglobin levels within normal range. RBC and WBC counts are satisfactory. No signs of infection or anemia detected. Routine monitoring recommended.",
    "CBC results show slightly elevated WBC count, suggesting a mild inflammatory response. Platelet count is normal. Follow-up test advised in 4 weeks.",
    "Blood sugar levels are mildly elevated (pre-diabetic range). Cholesterol within acceptable limits. Physician recommends dietary adjustments and retest in 3 months.",
  ],
  xray: [
    "Chest X-ray shows clear lung fields with no consolidation or pleural effusion. Heart size appears normal. No acute cardiopulmonary abnormality detected.",
    "X-ray findings reveal mild scoliosis in the lumbar region. No fractures or dislocations observed. Physiotherapy consultation recommended.",
    "Bone density appears adequate for patient age. No lytic or blastic lesions noted. Incidental finding of minor degenerative changes in the spine.",
  ],
  mri: [
    "MRI scan shows no evidence of intracranial hemorrhage or mass lesions. White matter appears normal. Mild sinusitis noted as an incidental finding.",
    "MRI of the right knee reveals a partial tear of the anterior cruciate ligament (ACL). Mild effusion present. Orthopedic consultation and physiotherapy advised.",
    "Spinal MRI indicates a mild disc bulge at L4-L5 with no significant nerve root compression. Conservative management with rest and NSAIDs recommended.",
  ],
  scan: [
    "Ultrasound scan of the abdomen shows no abnormalities in the liver, gallbladder, or kidneys. Mild fatty infiltration noted in the liver. Lifestyle modification advised.",
    "CT scan reveals no evidence of pulmonary embolism. Lung parenchyma appears normal. Findings are reassuring; continue prescribed treatment.",
    "Thyroid ultrasound shows a small hypoechoic nodule (0.8 cm). No vascularity noted. Fine needle aspiration (FNAC) advised as a precautionary measure.",
  ],
  general: [
    "Patient shows overall improvement since the last visit. Vitals are stable. Continue current medication and follow up in 4 weeks.",
    "Report findings are largely within normal limits. Minor anomalies noted but not clinically significant at this stage. Patient advised to maintain healthy lifestyle.",
    "Clinical indicators suggest a stable condition. No acute or critical findings observed in this report. Routine follow-up is recommended.",
    "Examination results are consistent with the patient's current diagnosis. Treatment plan appears effective. Physician review recommended before next dosage adjustment.",
    "Preliminary findings do not indicate any immediate concern. Further diagnostic workup may be required for a conclusive assessment.",
  ],
};

// ─── Keyword matcher ──────────────────────────────────────────
const detectCategory = (title = "") => {
  const t = title.toLowerCase();
  if (t.includes("blood") || t.includes("cbc") || t.includes("sugar") || t.includes("hemo"))
    return "blood";
  if (t.includes("xray") || t.includes("x-ray") || t.includes("x ray") || t.includes("bone"))
    return "xray";
  if (t.includes("mri") || t.includes("magnetic"))
    return "mri";
  if (t.includes("scan") || t.includes("ct") || t.includes("ultrasound") || t.includes("thyroid"))
    return "scan";
  return "general";
};

// ─── Pick a random item from an array ────────────────────────
const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ─────────────────────────────────────────────────────────────
// @param   title  {string}  Report title (used for category detection)
// @returns        {string}  A 2–3 line mock AI summary
// ─────────────────────────────────────────────────────────────
const generateSummary = (title = "") => {
  const category = detectCategory(title);
  const summary  = pickRandom(summaryPool[category]);

  // Log for development visibility
  console.log(`🤖 [MOCK AI] Generated summary for category: "${category}"`);

  return summary;
};

module.exports = { generateSummary };
