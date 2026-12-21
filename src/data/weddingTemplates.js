export const WEDDING_THEMES = [
  {
    id: "sapphire-gold",
    number: "01",
    nameKey: "weddingBuilder.themes.sapphireGold.name",
    tagKey: "weddingBuilder.themes.sapphireGold.tag",
    primary: "#0b67b2",
    primaryDark: "#063d73",
    latticeLight: "#1682d6",
    gold: "#b7882f",
    goldBright: "#e3bc63",
    goldDeep: "#7c5714",
    paperTint: "#f7fbff",
    ink: "#5d4313",
    inkDark: "#1e293b",
  },
  {
    id: "crimson-gold",
    number: "02",
    nameKey: "weddingBuilder.themes.crimsonGold.name",
    tagKey: "weddingBuilder.themes.crimsonGold.tag",
    primary: "#9b1c2c",
    primaryDark: "#630d19",
    latticeLight: "#bf263a",
    gold: "#b8862b",
    goldBright: "#ecc46d",
    goldDeep: "#7a5210",
    paperTint: "#fffaf7",
    ink: "#634112",
    inkDark: "#271418",
  },
  {
    id: "emerald-gold",
    number: "03",
    nameKey: "weddingBuilder.themes.emeraldGold.name",
    tagKey: "weddingBuilder.themes.emeraldGold.tag",
    primary: "#0f6b54",
    primaryDark: "#074233",
    latticeLight: "#168c6e",
    gold: "#b7882f",
    goldBright: "#e6c36c",
    goldDeep: "#765313",
    paperTint: "#f7fcfa",
    ink: "#594012",
    inkDark: "#11241d",
  },
  {
    id: "ivory-champagne",
    number: "04",
    nameKey: "weddingBuilder.themes.ivoryChampagne.name",
    tagKey: "weddingBuilder.themes.ivoryChampagne.tag",
    primary: "#8a6d3b",
    primaryDark: "#5e4721",
    latticeLight: "#a6854d",
    gold: "#a98237",
    goldBright: "#dfc17b",
    goldDeep: "#6c4e18",
    paperTint: "#fffdf8",
    ink: "#684c1b",
    inkDark: "#292218",
  },
  {
    id: "lotus-rose",
    number: "05",
    nameKey: "weddingBuilder.themes.lotusRose.name",
    tagKey: "weddingBuilder.themes.lotusRose.tag",
    primary: "#9f3662",
    primaryDark: "#6e1c40",
    latticeLight: "#bf4c7b",
    gold: "#b28133",
    goldBright: "#e4bf74",
    goldDeep: "#734e15",
    paperTint: "#fff9fb",
    ink: "#654418",
    inkDark: "#2d1620",
  },
];

export const WEDDING_THEME_IDS = WEDDING_THEMES.map((item) => item.id);

export const WEDDING_VIEWS = [
  { id: "suite", orientation: "portrait", labelKey: "weddingBuilder.views.suite" },
  { id: "inner", orientation: "landscape", labelKey: "weddingBuilder.views.inner" },
  { id: "cover", orientation: "portrait", labelKey: "weddingBuilder.views.cover" },
  { id: "map-back", orientation: "landscape", labelKey: "weddingBuilder.views.mapBack" },
];

export const WEDDING_PRESETS = [
  {
    id: "khmer-classic",
    labelKey: "weddingBuilder.presets.khmerClassic",
    coverTitleKh: "សិរីសួស្តីអាពាហ៍ពិពាហ៍",
    innerTitleKh: "សិរីមង្គលអាពាហ៍ពិពាហ៍",
    innerTitleEn: "The Wedding day",
    inviteTitleKh: "សូមគោរពអញ្ជើញ",
    inviteBodyKh:
      "ឯកឧត្តម អ្នកឧកញ៉ា លោកជំទាវ លោក លោកស្រី អ្នកនាង កញ្ញា និងប្រិយមិត្ត អញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស ដើម្បីប្រសិទ្ធពរជ័យ សិរីសួស្តី ជ័យមង្គលក្នុង ពិធីរៀបអាពាហ៍ពិពាហ៍ កូនប្រុស ស្រី របស់យើងខ្ញុំ និងពិសាភោជនាហារ",
    inviteBodyEn:
      "Request the Pleasure of your Presence on the Auspicious Occasion of the Wedding of Our Children",
  },
  {
    id: "royal-elegant",
    labelKey: "weddingBuilder.presets.royalElegant",
    coverTitleKh: "សិរីមង្គលអាពាហ៍ពិពាហ៍",
    innerTitleKh: "ពិធីមង្គលអាពាហ៍ពិពាហ៍",
    innerTitleEn: "Wedding Celebration",
    inviteTitleKh: "សូមគោរពអញ្ជើញ",
    inviteBodyKh:
      "សម្តេច ទ្រង់ ឯកឧត្តម អ្នកឧកញ៉ា លោកជំទាវ លោក លោកស្រី អ្នកនាង កញ្ញា មេត្តាអញ្ជើញចូលរួមជាកិត្តិយស និងប្រទានពរជ័យសិរីមង្គលដល់គូស្វាមីភរិយាថ្មី ក្នុងកម្មវិធីមង្គលការកូនប្រុស ស្រី របស់យើងខ្ញុំ",
    inviteBodyEn:
      "Cordially invite you to share in the joy and blessings at the wedding reception of our beloved children",
  },
  {
    id: "guest-blank",
    labelKey: "weddingBuilder.presets.guestBlank",
    guestName: "",
  },
];

export const SAMPLE_WEDDING_DATA = {
  coverTitleKh: "សិរីសួស្តីអាពាហ៍ពិពាហ៍",
  innerTitleKh: "សិរីមង្គលអាពាហ៍ពិពាហ៍",
  innerTitleEn: "The Wedding day",
  inviteHeadingEn: "Wedding Invitation",
  guestHonorLineKh: "ចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស",
  guestName: "លោក សុភ័ក្រ តារា និងភរិយា",

  groomShortKh: "វិបុល",
  brideShortKh: "សុខលីន",
  groomNameKh: "ណែត វិបុល",
  brideNameKh: "ផុន សុខលីន",
  groomNameEn: "Naet Vibol",
  brideNameEn: "Phon Soklin",
  monogramKh: "វ ល",
  monogramEn: "V&L",

  groomFatherKh: "លោក កុយ ណាក់",
  groomMotherKh: "អ្នកស្រី សាន សាម៉ូន",
  brideFatherKh: "លោក ញ៉ឹក សារ៉ន",
  brideMotherKh: "អ្នកស្រី ថ្លាង សារ៉ុន",

  groomFatherEn: "Mr. KOY NAK",
  groomMotherEn: "Mrs. SAN SAMOUN",
  brideFatherEn: "Mr. NHEOK SARORN",
  brideMotherEn: "Mrs. THLANG SARUN",

  inviteTitleKh: "សូមគោរពអញ្ជើញ",
  inviteBodyKh:
    "ឯកឧត្តម អ្នកឧកញ៉ា លោកជំទាវ លោក លោកស្រី អ្នកនាង កញ្ញា និងប្រិយមិត្ត អញ្ជើញចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស ដើម្បីប្រសិទ្ធពរជ័យ សិរីសួស្តី ជ័យមង្គលក្នុង ពិធីរៀបអាពាហ៍ពិពាហ៍ កូនប្រុស ស្រី របស់យើងខ្ញុំ និងពិសាភោជនាហារ",
  inviteBodyEn:
    "Request the Pleasure of your Presence on the Auspicious Occasion of the Wedding of Our Children",

  dateKh: "ថ្ងៃ ចន្ទ ទី ០៧ ខែ មករា ឆ្នាំ ២០១៩",
  lunarDateKh: "និងថ្ងៃ ២កើត ខែ បុស្ស ឆ្នាំ ច សំរឹទ្ធិស័ក ព.ស ២៥៦២",
  timeKh: "វេលាម៉ោង ៤:០០ នាទីរសៀល នៅគេហដ្ឋានខាងស្រី",
  venueKh: "ភូមិកំពង់ប្រាសាទ ឃុំសែប ស្រុកកំពង់ត្រឡាច ខេត្តកំពង់ឆ្នាំង",

  dateEn: "Monday 07th January 2019, 4:00 pm",
  venueEn:
    "at Bride's house, Kampong prasat Village, Saeb Commune, Kampong Tralach District, Kampong Chhnang Province.",
  closingNoteKh: "(សូមអភ័យទោសប្រសិនបើមានការខុសឆ្គង) សូមអរគុណ!",

  mapTitleKh: "ប្លង់ផ្ទះពិធី",
  mapMainRoad: "ផ្លូវជាតិលេខ ៥",
  mapLandmarkLeft: "ទីរួមខេត្តកំពង់ឆ្នាំង",
  mapLandmarkRight: "ទីរួមស្រុកកំពង់ត្រឡាច",
  mapTurnLabel: "បត់ចូលតាមក្លោងទ្វារវត្ត ៦Km",
  mapDistance: "6 Km",
  mapVenueBadge: "គេហដ្ឋានខាងស្រី",
  mapRiverLabel: "ទន្លេសាប",
  mapImage: "",

  scheduleMorning: "ម៉ោង ០៧:០០ ព្រឹក • ពិធីហែជំនូន និងកាត់សក់បង្កក់សិរី",
  scheduleEvening: "ម៉ោង ០៤:០០ រសៀល • ពិសាភោជនាហារភ្ញៀវកិត្តិយស",
  thankNoteKh:
    "វត្តមានដ៏ឧត្តុង្គឧត្តមរបស់លោក លោកស្រី អ្នកនាង កញ្ញា គឺជាកិត្តិយសដ៏ធំធេងសម្រាប់ក្រុមគ្រួសារយើងខ្ញុំទាំងពីរ។",
  backBlessingKh:
    "វត្តមានឯកឧត្តម លោកឧកញ៉ា លោកជំទាវ លោក លោកស្រី អ្នកនាងកញ្ញា និង ប្រិយមិត្តជាកិត្តិយស ដ៏ឧត្តុង្គឧត្តមចំពោះក្រុមគ្រួសារយើងខ្ញុំ",
};
