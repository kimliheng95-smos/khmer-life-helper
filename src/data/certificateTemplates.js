export const CERTIFICATE_TEMPLATES = [
  {
    id: "royal-gold",
    number: "01",
    nameKey: "certificateBuilder.templates.royalGold.name",
    tagKey: "certificateBuilder.templates.royalGold.tag",
    primary: "#0f2942",
    accent: "#c59b27",
    surface: "#fffdf7",
  },
  {
    id: "executive-navy",
    number: "02",
    nameKey: "certificateBuilder.templates.executiveNavy.name",
    tagKey: "certificateBuilder.templates.executiveNavy.tag",
    primary: "#1e3a8a",
    accent: "#d97706",
    surface: "#ffffff",
  },
  {
    id: "emerald-academic",
    number: "03",
    nameKey: "certificateBuilder.templates.emeraldAcademic.name",
    tagKey: "certificateBuilder.templates.emeraldAcademic.tag",
    primary: "#064e3b",
    accent: "#059669",
    surface: "#fcfefd",
  },
  {
    id: "minimal-clean",
    number: "04",
    nameKey: "certificateBuilder.templates.minimalClean.name",
    tagKey: "certificateBuilder.templates.minimalClean.tag",
    primary: "#0f172a",
    accent: "#2563eb",
    surface: "#ffffff",
  },
  {
    id: "khmer-formal",
    number: "05",
    nameKey: "certificateBuilder.templates.khmerFormal.name",
    tagKey: "certificateBuilder.templates.khmerFormal.tag",
    primary: "#7f1d1d",
    accent: "#ca8a04",
    surface: "#fffcf5",
  },
  {
    id: "creative-ribbon",
    number: "06",
    nameKey: "certificateBuilder.templates.creativeRibbon.name",
    tagKey: "certificateBuilder.templates.creativeRibbon.tag",
    primary: "#2563eb",
    accent: "#4f46e5",
    surface: "#ffffff",
  },
];

export const CERTIFICATE_TEMPLATE_IDS = CERTIFICATE_TEMPLATES.map(
  (tpl) => tpl.id,
);

export const CERTIFICATE_ACCENTS = [
  { id: "gold", label: "Gold", primary: "#92400e", accent: "#d97706", soft: "#fffbeb" },
  { id: "blue", label: "Royal Blue", primary: "#1e3a8a", accent: "#2563eb", soft: "#eff6ff" },
  { id: "emerald", label: "Emerald", primary: "#065f46", accent: "#059669", soft: "#ecfdf5" },
  { id: "crimson", label: "Crimson", primary: "#881337", accent: "#e11d48", soft: "#fff1f2" },
  { id: "slate", label: "Slate", primary: "#0f172a", accent: "#475569", soft: "#f8fafc" },
];

export const CERTIFICATE_PRESETS = [
  {
    id: "completion",
    labelKey: "certificateBuilder.presets.completion",
    titleEn: "CERTIFICATE OF COMPLETION",
    subtitleEn: "This certificate is proudly presented to",
    titleKh: "វិញ្ញាបនបត្របញ្ជាក់ការសិក្សា",
    subtitleKh: "វិញ្ញាបនបត្រនេះត្រូវបានប្រគល់ជូន",
  },
  {
    id: "appreciation",
    labelKey: "certificateBuilder.presets.appreciation",
    titleEn: "CERTIFICATE OF APPRECIATION",
    subtitleEn: "In grateful recognition and appreciation presented to",
    titleKh: "លិខិតថ្លែងអំណរគុណ",
    subtitleKh: "សូមប្រគល់ជូនដោយក្តីគោរពដឹងគុណចំពោះ",
  },
  {
    id: "achievement",
    labelKey: "certificateBuilder.presets.achievement",
    titleEn: "CERTIFICATE OF ACHIEVEMENT",
    subtitleEn: "Awarded with honor in recognition of outstanding performance to",
    titleKh: "វិញ្ញាបនបត្រស្នាដៃឆ្នើម",
    subtitleKh: "ត្រូវបានប្រគល់ជូនជាកិត្តិយសចំពោះស្នាដៃឆ្នើមដល់",
  },
  {
    id: "participation",
    labelKey: "certificateBuilder.presets.participation",
    titleEn: "CERTIFICATE OF PARTICIPATION",
    subtitleEn: "This certifies the active participation of",
    titleKh: "វិញ្ញាបនបត្រចូលរួម",
    subtitleKh: "សូមបញ្ជាក់ការចូលរួមយ៉ាងសកម្មរបស់",
  },
];

export const SAMPLE_CERTIFICATE_DATA = {
  organizationName: "KHMER DIGITAL ACADEMY",
  organizationSub: "Department of Software & Design Studies",
  logo: `${import.meta.env.BASE_URL}logo.svg`,
  title: "CERTIFICATE OF COMPLETION",
  subtitle: "This certificate is proudly presented to",
  recipientName: "Chan Karona",
  courseTitle: "Full-Stack Web & UI/UX Design Program",
  description:
    "For successfully completing 120 hours of intensive training, practical capstone projects, and final evaluation with distinction.",
  distinction: "Grade A • 120 Hours",
  issueDate: "December 21, 2026",
  location: "Phnom Penh, Cambodia",
  certificateId: "KDA-2026-0842",
  sealText: "OFFICIAL SEAL",
  signatory1Name: "Kim Liheng",
  signatory1Role: "Program Director",
  signatory2Name: "Sokha Vann",
  signatory2Role: "Lead Instructor",
};
