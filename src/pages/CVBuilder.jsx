import { useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "../context/useLanguage";
import PageHero from "../components/PageHero";
import { ProgressRing } from "../components/Motion";
import CVPreviewPaper from "../components/CVPreviewPaper";
import ExportConfirmModal from "../components/ExportConfirmModal";
import { exportDocument } from "../utils/exportDocument";
import {
  clampSkillPercent,
  getDefaultSkillPercent,
  parseLevelItem,
} from "../utils/skillFormat";
import {
  CV_TEMPLATES,
  CV_TEMPLATE_IDS,
  SAMPLE_CV_DATA,
} from "../data/cvTemplates";

function createInitialCV() {
  return {
    fullName: "",
    jobTitle: "",
    phone: "",
    email: "",
    location: "",
    website: "",
    photo: "",
    summary: "",
    objective: "",
    personalInfo: {
      gender: "",
      dob: "",
      maritalStatus: "",
      nationality: "",
      pob: "",
    },

    education: [
      {
        school: "",
        degree: "",
        year: "",
        description: "",
      },
    ],

    skills: [{ name: "", percent: 80 }],

    projects: [
      {
        name: "",
        description: "",
        technologies: "",
        link: "",
      },
    ],

    experience: [
      {
        company: "",
        position: "",
        duration: "",
        description: "",
      },
    ],

    languages: [""],

    references: [
      {
        name: "",
        role: "",
        phone: "",
        email: "",
      },
    ],
  };
}

function CVBuilder() {
  const { t } = useLanguage();
  const [template, setTemplate] = useState(function () {
    try {
      const saved = localStorage.getItem("khmer-life-helper-cv-template");
      return CV_TEMPLATE_IDS.includes(saved) ? saved : "navy-gold";
    } catch {
      return "navy-gold";
    }
  });
  const [accent, setAccent] = useState(function () {
    try {
      return localStorage.getItem("khmer-life-helper-cv-accent") || "blue";
    } catch {
      return "blue";
    }
  });
  const [photoError, setPhotoError] = useState("");
  const [showPersonalExtra, setShowPersonalExtra] = useState(false);
  const [exportingFormat, setExportingFormat] = useState("");
  const [exportError, setExportError] = useState("");
  const [mobilePreviewMode, setMobilePreviewMode] = useState("compact");
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState("pdf");
  const [exportFileName, setExportFileName] = useState("");
  const previewContainerRef = useRef(null);

  const [cv, setCv] = useState(function () {
    const initial = createInitialCV();
    try {
      const saved = localStorage.getItem("khmer-life-helper-cv");
      if (!saved) return initial;
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === "object") {
        return {
          ...initial,
          ...parsed,
          personalInfo: {
            ...initial.personalInfo,
            ...(parsed.personalInfo && typeof parsed.personalInfo === "object"
              ? parsed.personalInfo
              : {}),
          },
          references:
            Array.isArray(parsed.references) && parsed.references.length > 0
              ? parsed.references
              : initial.references,
        };
      }
      return initial;
    } catch {
      return initial;
    }
  });

  useEffect(
    function () {
      try {
        localStorage.setItem("khmer-life-helper-cv", JSON.stringify(cv));
      } catch {
        // Ignore storage quota errors (e.g. very large profile photo)
      }
    },
    [cv],
  );

  useEffect(
    function () {
      try {
        localStorage.setItem("khmer-life-helper-cv-template", template);
      } catch {
        // Ignore storage errors
      }
    },
    [template],
  );

  useEffect(
    function () {
      try {
        localStorage.setItem("khmer-life-helper-cv-accent", accent);
      } catch {
        // Ignore storage errors
      }
    },
    [accent],
  );

  // =========================
  // PERSONAL INFORMATION
  // =========================

  function handleChange(event) {
    const { name, value } = event.target;

    setCv((previousCv) => ({
      ...previousCv,
      [name]: value,
    }));
  }

  function handlePersonalInfoChange(event) {
    const { name, value } = event.target;

    setCv((previousCv) => ({
      ...previousCv,
      personalInfo: {
        ...previousCv.personalInfo,
        [name]: value,
      },
    }));
  }

  // =========================
  // PHOTO
  // =========================

  function handlePhotoChange(event) {
    const file = event.target.files[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setPhotoError(t("ui.cv.invalidImage"));
      event.target.value = "";
      return;
    }

    setPhotoError("");
    const reader = new FileReader();

    reader.onload = function () {
      setCv((previousCv) => ({
        ...previousCv,
        photo: reader.result,
      }));
    };

    reader.readAsDataURL(file);
  }

  function removePhoto() {
    setPhotoError("");
    setCv((previousCv) => ({
      ...previousCv,
      photo: "",
    }));
  }

  // =========================
  // EDUCATION
  // =========================

  function handleEducationChange(index, event) {
    const { name, value } = event.target;

    setCv((previousCv) => {
      const education = [...previousCv.education];

      education[index] = {
        ...education[index],
        [name]: value,
      };

      return {
        ...previousCv,
        education,
      };
    });
  }

  function addEducation() {
    setCv((previousCv) => ({
      ...previousCv,
      education: [
        ...previousCv.education,
        {
          school: "",
          degree: "",
          year: "",
          description: "",
        },
      ],
    }));
  }

  function removeEducation(index) {
    setCv((previousCv) => ({
      ...previousCv,
      education: previousCv.education.filter((_, i) => i !== index),
    }));
  }

  // =========================
  // SKILLS
  // =========================

  function handleSkillNameChange(index, value) {
    setCv((previousCv) => {
      const skills = [...previousCv.skills];
      const current = parseLevelItem(skills[index], index);
      skills[index] = {
        name: value,
        percent: current.percent,
      };
      return {
        ...previousCv,
        skills,
      };
    });
  }

  function handleSkillPercentChange(index, value) {
    const nextPct = clampSkillPercent(value, getDefaultSkillPercent(index));

    setCv((previousCv) => {
      const skills = [...previousCv.skills];
      const current = parseLevelItem(skills[index], index);
      skills[index] = {
        name: current.rawLabel ?? current.label,
        percent: nextPct,
      };
      return {
        ...previousCv,
        skills,
      };
    });
  }

  function addSkill() {
    setCv((previousCv) => ({
      ...previousCv,
      skills: [
        ...previousCv.skills,
        {
          name: "",
          percent: getDefaultSkillPercent(previousCv.skills.length),
        },
      ],
    }));
  }

  function removeSkill(index) {
    setCv((previousCv) => ({
      ...previousCv,
      skills: previousCv.skills.filter((_, i) => i !== index),
    }));
  }

  // =========================
  // PROJECTS
  // =========================

  function handleProjectChange(index, event) {
    const { name, value } = event.target;

    setCv((previousCv) => {
      const projects = [...previousCv.projects];

      projects[index] = {
        ...projects[index],
        [name]: value,
      };

      return {
        ...previousCv,
        projects,
      };
    });
  }

  function addProject() {
    setCv((previousCv) => ({
      ...previousCv,
      projects: [
        ...previousCv.projects,
        {
          name: "",
          description: "",
          technologies: "",
          link: "",
        },
      ],
    }));
  }

  function removeProject(index) {
    setCv((previousCv) => ({
      ...previousCv,
      projects: previousCv.projects.filter((_, i) => i !== index),
    }));
  }

  // =========================
  // EXPERIENCE
  // =========================

  function handleExperienceChange(index, event) {
    const { name, value } = event.target;

    setCv((previousCv) => {
      const experience = [...previousCv.experience];

      experience[index] = {
        ...experience[index],
        [name]: value,
      };

      return {
        ...previousCv,
        experience,
      };
    });
  }

  function addExperience() {
    setCv((previousCv) => ({
      ...previousCv,
      experience: [
        ...previousCv.experience,
        {
          company: "",
          position: "",
          duration: "",
          description: "",
        },
      ],
    }));
  }

  function removeExperience(index) {
    setCv((previousCv) => ({
      ...previousCv,
      experience: previousCv.experience.filter((_, i) => i !== index),
    }));
  }

  // =========================
  // LANGUAGES
  // =========================

  function handleLanguageChange(index, event) {
    const value = event.target.value;

    setCv((previousCv) => {
      const languages = [...previousCv.languages];

      languages[index] = value;

      return {
        ...previousCv,
        languages,
      };
    });
  }

  function addLanguage() {
    setCv((previousCv) => ({
      ...previousCv,
      languages: [...previousCv.languages, ""],
    }));
  }

  function removeLanguage(index) {
    setCv((previousCv) => ({
      ...previousCv,
      languages: previousCv.languages.filter((_, i) => i !== index),
    }));
  }

  // =========================
  // REFERENCES
  // =========================

  function handleReferenceChange(index, event) {
    const { name, value } = event.target;

    setCv((previousCv) => {
      const references = [...(previousCv.references || [])];
      references[index] = {
        ...references[index],
        [name]: value,
      };
      return {
        ...previousCv,
        references,
      };
    });
  }

  function addReference() {
    setCv((previousCv) => ({
      ...previousCv,
      references: [
        ...(previousCv.references || []),
        { name: "", role: "", phone: "", email: "" },
      ],
    }));
  }

  function removeReference(index) {
    setCv((previousCv) => ({
      ...previousCv,
      references: (previousCv.references || []).filter((_, i) => i !== index),
    }));
  }

  // =========================
  // FILL SAMPLE CV
  // =========================

  function fillSampleCV() {
    setCv((previousCv) => ({
      ...SAMPLE_CV_DATA,
      photo: previousCv.photo || SAMPLE_CV_DATA.photo,
    }));
  }

  // =========================
  // CLEAR CV
  // =========================

  function clearCV() {
    const confirmClear = window.confirm(t("cvBuilder.messages.clearConfirm"));

    if (!confirmClear) {
      return;
    }

    setPhotoError("");
    try {
      localStorage.removeItem("khmer-life-helper-cv");
    } catch {
      // Ignore storage errors
    }

    setCv(createInitialCV());
  }

  // =========================
  // PRINT & EXPORT CV (PDF / JPG)
  // =========================

  function printCV() {
    setExportModalOpen(false);
    window.setTimeout(() => window.print(), 80);
  }

  function openExportModal(requestedFormat = "pdf") {
    setExportFormat(requestedFormat === "jpg" ? "jpg" : "pdf");
    setExportFileName(
      cv.fullName?.trim()
        ? `${cv.fullName.trim()}-CV`
        : "khmer-life-helper-cv",
    );
    setExportError("");
    setExportModalOpen(true);
  }

  async function handleExport(format) {
    if (exportingFormat) return;
    const frameEl =
      previewContainerRef.current?.querySelector(".cv-paper-frame");
    const paperEl = frameEl?.querySelector(".cv-paper");
    if (!paperEl) return;

    const contentScale =
      Number(frameEl.getAttribute("data-cv-content-scale")) || 1;
    setExportError("");
    setExportingFormat(format);

    try {
      const result = await exportDocument({
        element: paperEl,
        width: 794,
        height: 1122,
        contentScale,
        orientation: "portrait",
        format,
        fileName:
          exportFileName.trim() ||
          (cv.fullName ? `${cv.fullName}-CV` : "khmer-life-helper-cv"),
        isCV: true,
      });
      if (!result?.isIOS) {
        setExportModalOpen(false);
      }
      return result;
    } catch {
      setExportError(t("ui.export.error"));
      return null;
    } finally {
      setExportingFormat("");
    }
  }

  const activeTemplate = useMemo(
    () => CV_TEMPLATES.find((tpl) => tpl.id === template) || CV_TEMPLATES[0],
    [template],
  );

  const completeness = useMemo(() => {
    const checks = [
      Boolean(cv.fullName.trim()),
      Boolean(cv.jobTitle.trim()),
      Boolean(cv.phone.trim() || cv.email.trim()),
      Boolean(cv.summary.trim()),
      cv.education.some((e) => e.school.trim() || e.degree.trim()),
      cv.skills.some((s, idx) => Boolean(parseLevelItem(s, idx).label)),
      cv.projects.some((p) => p.name.trim()) ||
        cv.experience.some((ex) => ex.company.trim() || ex.position.trim()),
      cv.languages.some((l) => l.trim()),
    ];
    const score = checks.filter(Boolean).length;
    return Math.round((score / checks.length) * 100);
  }, [cv]);

  const accentThemes = [
    { id: "blue", color: "#2563eb", label: "Blue" },
    { id: "indigo", color: "#4f46e5", label: "Indigo" },
    { id: "emerald", color: "#059669", label: "Emerald" },
    { id: "slate", color: "#0f172a", label: "Slate" },
  ];

  // =========================
  // RETURN
  // =========================

  return (
    <main className="cv-builder-page">
      <PageHero
        badge={t("cvBuilder.badge")}
        badgeIcon="bi-file-earmark-person"
        title={t("cvBuilder.heroTitle")}
        subtitle={t("cvBuilder.heroDescription")}
        color="primary"
        aside={
          <div className="card border-0 rounded-4">
            <div className="card-body p-4 d-flex align-items-center justify-content-between gap-4">
              <div>
                <small className="text-secondary d-block mb-1">
                  {t("ui.cv.completeness")}
                </small>
                <h5 className="fw-bold mb-3">
                  {cv.fullName || t("cvBuilder.preview.yourName")}
                </h5>
                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm px-3"
                    disabled={Boolean(exportingFormat)}
                    onClick={() => openExportModal("pdf")}
                  >
                    <i className="bi bi-file-earmark-pdf me-1"></i>
                    {t("ui.export.pdf")}
                  </button>
                  <button
                    type="button"
                    className="btn btn-success btn-sm px-3"
                    disabled={Boolean(exportingFormat)}
                    onClick={() => openExportModal("jpg")}
                  >
                    <i className="bi bi-file-earmark-image me-1"></i>
                    {t("ui.export.jpg")}
                  </button>
                </div>
              </div>
              <ProgressRing
                value={completeness}
                size={88}
                strokeWidth={7}
                color="#2563eb"
              />
            </div>
          </div>
        }
      />

      <div className="klh-container klh-workspace-section">
        {/* =========================
            TEMPLATE STYLE SELECTOR
        ========================= */}
        <section className="cv-template-picker-card mb-5">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
            <div>
              <h4 className="fw-bold mb-1">
                <i className="bi bi-palette2 text-primary me-2"></i>
                {t("cvBuilder.templatePicker.title")}
              </h4>
              <p className="text-secondary small mb-0">
                {t("cvBuilder.templatePicker.subtitle")}
              </p>
            </div>

            <button
              type="button"
              className="btn btn-outline-primary btn-sm rounded-pill px-3 py-2 fw-semibold"
              onClick={fillSampleCV}
            >
              <i className="bi bi-magic me-1"></i>
              {t("cvBuilder.buttons.fillSample")}
            </button>
          </div>

          <div className="cv-template-grid">
            {CV_TEMPLATES.map((tpl) => {
              const isSelected = template === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`cv-template-option ${isSelected ? "is-active" : ""}`}
                  onClick={() => {
                    setTemplate(tpl.id);
                    if (tpl.id === "bilingual-dark-header") {
                      setShowPersonalExtra(true);
                    }
                  }}
                >
                  {isSelected && (
                    <span className="cv-tpl-check" aria-hidden="true">
                      <i className="bi bi-check-lg"></i>
                    </span>
                  )}

                  <div className="cv-tpl-thumb" data-thumb={tpl.id}>
                    {tpl.id === "classic" ? (
                      <div className="cv-tpl-thumb-main">
                        <div
                          className="cv-tpl-thumb-banner"
                          style={{ background: tpl.accent, borderBottom: `2px solid ${tpl.primary}` }}
                        ></div>
                        <div className="cv-tpl-thumb-lines" style={{ color: tpl.primary }}>
                          <span></span>
                          <span></span>
                          <span></span>
                        </div>
                      </div>
                    ) : tpl.id === "midnight-card" ? (
                      <div
                        className="w-100 h-100 d-flex flex-column"
                        style={{ background: tpl.sidebarBg }}
                      >
                        <div style={{ height: "13px", background: tpl.sidebarBg }} />
                        <div className="d-flex flex-grow-1" style={{ minHeight: 0 }}>
                          <div
                            className="cv-tpl-thumb-side"
                            style={{ background: tpl.sidebarBg, color: tpl.sidebarText }}
                          >
                            <div className="cv-tpl-thumb-photo" style={{ borderRadius: "4px" }}></div>
                            <div className="cv-tpl-thumb-lines">
                              <span></span>
                              <span></span>
                            </div>
                          </div>
                          <div
                            className="cv-tpl-thumb-main"
                            style={{
                              background: tpl.mainBg,
                              borderTopLeftRadius: "10px",
                              color: tpl.primary,
                            }}
                          >
                            <div className="cv-tpl-thumb-lines">
                              <span></span>
                              <span></span>
                              <span></span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : tpl.id === "sage-minimal" ? (
                      <div className="w-100 h-100 d-flex flex-column">
                        <div className="d-flex flex-grow-1" style={{ minHeight: 0 }}>
                          <div
                            className="cv-tpl-thumb-side"
                            style={{ background: tpl.sidebarBg, color: tpl.sidebarText }}
                          >
                            <div className="cv-tpl-thumb-photo" style={{ borderRadius: "2px" }}></div>
                            <div className="cv-tpl-thumb-lines">
                              <span></span>
                              <span></span>
                            </div>
                          </div>
                          <div
                            className="cv-tpl-thumb-main"
                            style={{ background: tpl.mainBg, color: tpl.accent }}
                          >
                            <div
                              className="cv-tpl-thumb-banner"
                              style={{ background: tpl.primary }}
                            ></div>
                            <div className="cv-tpl-thumb-lines">
                              <span></span>
                              <span></span>
                            </div>
                          </div>
                        </div>
                        <div style={{ height: "7px", background: tpl.primary }} />
                      </div>
                    ) : (
                      <>
                        <div
                          className="cv-tpl-thumb-side"
                          style={{
                            background: tpl.sidebarBg,
                            color: tpl.sidebarText,
                            border: tpl.id === "blush-framed" ? `1px solid ${tpl.accent}` : undefined,
                          }}
                        >
                          <div className="cv-tpl-thumb-photo"></div>
                          <div className="cv-tpl-thumb-lines">
                            <span></span>
                            <span></span>
                            <span></span>
                          </div>
                        </div>
                        <div
                          className="cv-tpl-thumb-main"
                          style={{
                            background: tpl.mainBg,
                            color:
                              tpl.id === "blush-framed" || tpl.id === "mauve-chevron"
                                ? tpl.accent
                                : tpl.primary,
                          }}
                        >
                          {(tpl.id === "slate-split" ||
                            tpl.id === "bilingual-dark-header" ||
                            tpl.id === "taupe-editorial" ||
                            tpl.id === "blush-framed" ||
                            tpl.id === "charcoal-ribbon" ||
                            tpl.id === "mauve-chevron") && (
                            <div
                              className="cv-tpl-thumb-banner"
                              style={{
                                background:
                                  tpl.id === "taupe-editorial" ? tpl.accent : tpl.primary,
                              }}
                            ></div>
                          )}
                          {(tpl.id === "navy-gold" || tpl.id === "cobalt-wave") && (
                            <div
                              className="cv-tpl-thumb-corner"
                              style={{ background: tpl.primary }}
                            ></div>
                          )}
                          <div className="cv-tpl-thumb-lines">
                            <span></span>
                            <span></span>
                            <span></span>
                            <span></span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <span className="cv-tpl-thumb-name">{t(tpl.nameKey)}</span>
                  <span className="cv-tpl-thumb-tag">
                    #{tpl.number} • {t(tpl.tagKey)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="row g-4 g-xl-5 klh-editor-row">
          {/* =========================
              LEFT - FORM
          ========================= */}

          <div className="col-lg-5 col-xl-5 order-2 order-lg-1 cv-form-area">
            <div className="card border-0">
              <div className="card-body klh-form-card-body">
                {/* FORM HEADER */}
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4 pb-3 border-bottom">
                  <div>
                    <h4 className="fw-bold mb-1">
                      {t("cvBuilder.form.title")}
                    </h4>

                    <p className="text-secondary small mb-0">
                      {t("cvBuilder.form.description")}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm px-3"
                    onClick={clearCV}
                    title={t("cvBuilder.buttons.clear")}
                  >
                    <i className="bi bi-trash me-1"></i>
                    {t("cvBuilder.buttons.clear")}
                  </button>
                </div>

                {/* PERSONAL INFORMATION */}
                <div className="klh-form-section klh-form-section-first">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-person"></i>
                      </span>
                      <span>{t("cvBuilder.sections.personal")}</span>
                    </h5>
                  </div>

                  <div className="d-flex flex-column gap-3">
                    <div>
                      <label className="form-label">
                        {t("cvBuilder.fields.fullName")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="fullName"
                        value={cv.fullName}
                        placeholder={t("cvBuilder.placeholders.fullName")}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        {t("cvBuilder.fields.jobTitle")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="jobTitle"
                        value={cv.jobTitle}
                        placeholder={t("cvBuilder.placeholders.jobTitle")}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        {t("cvBuilder.fields.photo")}
                      </label>
                      <div className="d-flex align-items-center gap-3">
                        {cv.photo && (
                          <img
                            src={cv.photo}
                            alt={t("cvBuilder.fields.photo")}
                            className="cv-photo-preview"
                          />
                        )}

                        <div className="flex-grow-1">
                          <input
                            type="file"
                            className="form-control"
                            accept="image/*"
                            onChange={handlePhotoChange}
                          />

                          {photoError && (
                            <div className="text-danger small mt-2" role="alert">
                              <i className="bi bi-exclamation-circle me-1"></i>
                              {photoError}
                            </div>
                          )}

                          {cv.photo && (
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm mt-2"
                              onClick={removePhoto}
                            >
                              <i className="bi bi-trash me-1"></i>
                              {t("cvBuilder.buttons.removePhoto")}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label">
                          {t("cvBuilder.fields.phone")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="phone"
                          value={cv.phone}
                          placeholder={t("cvBuilder.placeholders.phone")}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">
                          {t("cvBuilder.fields.email")}
                        </label>
                        <input
                          type="email"
                          className="form-control"
                          name="email"
                          value={cv.email}
                          placeholder={t("cvBuilder.placeholders.email")}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="form-label">
                        {t("cvBuilder.fields.location")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="location"
                        value={cv.location}
                        placeholder={t("cvBuilder.placeholders.location")}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        {t("cvBuilder.fields.website")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="website"
                        value={cv.website}
                        placeholder={t("cvBuilder.placeholders.website")}
                        onChange={handleChange}
                      />
                    </div>

                    {/* OPTIONAL BILINGUAL PERSONAL INFO */}
                    <div className="border rounded-4 p-3 bg-light">
                      <button
                        type="button"
                        className="btn btn-link text-decoration-none text-dark fw-bold p-0 w-100 d-flex justify-content-between align-items-center"
                        onClick={() => setShowPersonalExtra((prev) => !prev)}
                      >
                        <span className="text-start">
                          <i className="bi bi-person-vcard me-2 text-primary"></i>
                          {t("cvBuilder.sections.personalExtra")}
                        </span>
                        <i
                          className={`bi ${
                            showPersonalExtra ? "bi-chevron-up" : "bi-chevron-down"
                          }`}
                        ></i>
                      </button>

                      {showPersonalExtra && (
                        <div className="row g-3 mt-1">
                          <div className="col-sm-6">
                            <label className="form-label">
                              {t("cvBuilder.fields.gender")}
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              name="gender"
                              value={cv.personalInfo?.gender || ""}
                              placeholder={t("cvBuilder.placeholders.gender")}
                              onChange={handlePersonalInfoChange}
                            />
                          </div>

                          <div className="col-sm-6">
                            <label className="form-label">
                              {t("cvBuilder.fields.dob")}
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              name="dob"
                              value={cv.personalInfo?.dob || ""}
                              placeholder={t("cvBuilder.placeholders.dob")}
                              onChange={handlePersonalInfoChange}
                            />
                          </div>

                          <div className="col-sm-6">
                            <label className="form-label">
                              {t("cvBuilder.fields.maritalStatus")}
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              name="maritalStatus"
                              value={cv.personalInfo?.maritalStatus || ""}
                              placeholder={t(
                                "cvBuilder.placeholders.maritalStatus",
                              )}
                              onChange={handlePersonalInfoChange}
                            />
                          </div>

                          <div className="col-sm-6">
                            <label className="form-label">
                              {t("cvBuilder.fields.nationality")}
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              name="nationality"
                              value={cv.personalInfo?.nationality || ""}
                              placeholder={t(
                                "cvBuilder.placeholders.nationality",
                              )}
                              onChange={handlePersonalInfoChange}
                            />
                          </div>

                          <div className="col-12">
                            <label className="form-label">
                              {t("cvBuilder.fields.pob")}
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              name="pob"
                              value={cv.personalInfo?.pob || ""}
                              placeholder={t("cvBuilder.placeholders.pob")}
                              onChange={handlePersonalInfoChange}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* SUMMARY */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-card-text"></i>
                      </span>
                      <span>{t("cvBuilder.sections.summary")}</span>
                    </h5>
                  </div>

                  <textarea
                    className="form-control"
                    rows="4"
                    name="summary"
                    value={cv.summary}
                    placeholder={t("cvBuilder.placeholders.summary")}
                    onChange={handleChange}
                  ></textarea>
                </div>

                {/* CAREER OBJECTIVE */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-bullseye"></i>
                      </span>
                      <span>{t("cvBuilder.sections.objective")}</span>
                    </h5>
                  </div>

                  <textarea
                    className="form-control"
                    rows="3"
                    name="objective"
                    value={cv.objective || ""}
                    placeholder={t("cvBuilder.placeholders.objective")}
                    onChange={handleChange}
                  ></textarea>
                </div>

                {/* EDUCATION */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-mortarboard"></i>
                      </span>
                      <span>{t("cvBuilder.sections.education")}</span>
                    </h5>

                    <button
                      type="button"
                      className="btn btn-primary btn-sm px-2"
                      onClick={addEducation}
                      title={t("cvBuilder.buttons.add")}
                    >
                      <i className="bi bi-plus-lg"></i>
                    </button>
                  </div>

                  {cv.education.map((education, index) => (
                    <div className="klh-repeat-card" key={index}>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <strong className="small text-uppercase text-secondary">
                          {t("cvBuilder.labels.education")} {index + 1}
                        </strong>

                        {cv.education.length > 1 && (
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => removeEducation(index)}
                            title={t("cvBuilder.buttons.remove")}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        )}
                      </div>

                      <div className="klh-field-stack">
                        <input
                          type="text"
                          className="form-control"
                          name="school"
                          value={education.school}
                          placeholder={t("cvBuilder.placeholders.school")}
                          onChange={(event) => handleEducationChange(index, event)}
                        />

                        <input
                          type="text"
                          className="form-control"
                          name="degree"
                          value={education.degree}
                          placeholder={t("cvBuilder.placeholders.degree")}
                          onChange={(event) => handleEducationChange(index, event)}
                        />

                        <input
                          type="text"
                          className="form-control"
                          name="year"
                          value={education.year}
                          placeholder={t("cvBuilder.placeholders.year")}
                          onChange={(event) => handleEducationChange(index, event)}
                        />

                        <textarea
                          className="form-control"
                          rows="2"
                          name="description"
                          value={education.description}
                          placeholder={t("cvBuilder.placeholders.description")}
                          onChange={(event) => handleEducationChange(index, event)}
                        ></textarea>
                      </div>
                    </div>
                  ))}
                </div>

                {/* SKILLS */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-stars"></i>
                      </span>
                      <span>{t("cvBuilder.sections.skills")}</span>
                    </h5>

                    <button
                      type="button"
                      className="btn btn-primary btn-sm px-2"
                      onClick={addSkill}
                      title={t("cvBuilder.buttons.add")}
                    >
                      <i className="bi bi-plus-lg"></i>
                    </button>
                  </div>

                  <div className="klh-field-stack">
                    {cv.skills.map((skill, index) => {
                      const parsed = parseLevelItem(skill, index);
                      const displayValue =
                        typeof skill === "object" && skill !== null
                          ? String(skill.name ?? "")
                          : parsed.rawLabel;

                      return (
                        <div className="klh-skill-item" key={index}>
                          <div className="input-group">
                            <input
                              type="text"
                              className="form-control"
                              value={displayValue}
                              placeholder={t("cvBuilder.placeholders.skill")}
                              onChange={(event) =>
                                handleSkillNameChange(index, event.target.value)
                              }
                            />

                            {cv.skills.length > 1 && (
                              <button
                                type="button"
                                className="btn btn-outline-danger"
                                onClick={() => removeSkill(index)}
                                title={t("cvBuilder.buttons.remove")}
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            )}
                          </div>

                          <div className="klh-skill-level-row">
                            <span className="klh-skill-level-label">
                              {t("cvBuilder.labels.skillLevel")}
                            </span>
                            <input
                              type="range"
                              className="form-range klh-skill-range"
                              min="0"
                              max="100"
                              step="1"
                              value={parsed.percent}
                              aria-label={`${t("cvBuilder.labels.skillLevel")} ${index + 1}`}
                              onChange={(event) =>
                                handleSkillPercentChange(
                                  index,
                                  event.target.value,
                                )
                              }
                            />
                            <div className="input-group input-group-sm klh-skill-pct-box">
                              <input
                                type="number"
                                className="form-control text-center px-1"
                                min="0"
                                max="100"
                                value={parsed.percent}
                                aria-label={`${t("cvBuilder.labels.skillLevel")} %`}
                                onChange={(event) =>
                                  handleSkillPercentChange(
                                    index,
                                    event.target.value,
                                  )
                                }
                              />
                              <span className="input-group-text px-2">%</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* PROJECTS */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-kanban"></i>
                      </span>
                      <span>{t("cvBuilder.sections.projects")}</span>
                    </h5>

                    <button
                      type="button"
                      className="btn btn-primary btn-sm px-2"
                      onClick={addProject}
                      title={t("cvBuilder.buttons.add")}
                    >
                      <i className="bi bi-plus-lg"></i>
                    </button>
                  </div>

                  {cv.projects.map((project, index) => (
                    <div className="klh-repeat-card" key={index}>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <strong className="small text-uppercase text-secondary">
                          {t("cvBuilder.labels.project")} {index + 1}
                        </strong>

                        {cv.projects.length > 1 && (
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => removeProject(index)}
                            title={t("cvBuilder.buttons.remove")}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        )}
                      </div>

                      <div className="klh-field-stack">
                        <input
                          type="text"
                          className="form-control"
                          name="name"
                          value={project.name}
                          placeholder={t("cvBuilder.placeholders.projectName")}
                          onChange={(event) => handleProjectChange(index, event)}
                        />

                        <textarea
                          className="form-control"
                          rows="3"
                          name="description"
                          value={project.description}
                          placeholder={t(
                            "cvBuilder.placeholders.projectDescription",
                          )}
                          onChange={(event) => handleProjectChange(index, event)}
                        ></textarea>

                        <input
                          type="text"
                          className="form-control"
                          name="technologies"
                          value={project.technologies}
                          placeholder={t("cvBuilder.placeholders.technologies")}
                          onChange={(event) => handleProjectChange(index, event)}
                        />

                        <input
                          type="text"
                          className="form-control"
                          name="link"
                          value={project.link}
                          placeholder={t("cvBuilder.placeholders.projectLink")}
                          onChange={(event) => handleProjectChange(index, event)}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* EXPERIENCE */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-briefcase"></i>
                      </span>
                      <span>{t("cvBuilder.sections.experience")}</span>
                    </h5>

                    <button
                      type="button"
                      className="btn btn-primary btn-sm px-2"
                      onClick={addExperience}
                      title={t("cvBuilder.buttons.add")}
                    >
                      <i className="bi bi-plus-lg"></i>
                    </button>
                  </div>

                  {cv.experience.map((experience, index) => (
                    <div className="klh-repeat-card" key={index}>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <strong className="small text-uppercase text-secondary">
                          {t("cvBuilder.labels.experience")} {index + 1}
                        </strong>

                        {cv.experience.length > 1 && (
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => removeExperience(index)}
                            title={t("cvBuilder.buttons.remove")}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        )}
                      </div>

                      <div className="klh-field-stack">
                        <input
                          type="text"
                          className="form-control"
                          name="company"
                          value={experience.company}
                          placeholder={t("cvBuilder.placeholders.company")}
                          onChange={(event) =>
                            handleExperienceChange(index, event)
                          }
                        />

                        <input
                          type="text"
                          className="form-control"
                          name="position"
                          value={experience.position}
                          placeholder={t("cvBuilder.placeholders.position")}
                          onChange={(event) =>
                            handleExperienceChange(index, event)
                          }
                        />

                        <input
                          type="text"
                          className="form-control"
                          name="duration"
                          value={experience.duration}
                          placeholder={t("cvBuilder.placeholders.duration")}
                          onChange={(event) =>
                            handleExperienceChange(index, event)
                          }
                        />

                        <textarea
                          className="form-control"
                          rows="3"
                          name="description"
                          value={experience.description}
                          placeholder={t(
                            "cvBuilder.placeholders.responsibilities",
                          )}
                          onChange={(event) =>
                            handleExperienceChange(index, event)
                          }
                        ></textarea>
                      </div>
                    </div>
                  ))}
                </div>

                {/* LANGUAGES */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-translate"></i>
                      </span>
                      <span>{t("cvBuilder.sections.languages")}</span>
                    </h5>

                    <button
                      type="button"
                      className="btn btn-primary btn-sm px-2"
                      onClick={addLanguage}
                      title={t("cvBuilder.buttons.add")}
                    >
                      <i className="bi bi-plus-lg"></i>
                    </button>
                  </div>

                  <div className="klh-field-stack">
                    {cv.languages.map((language, index) => (
                      <div className="input-group" key={index}>
                        <input
                          type="text"
                          className="form-control"
                          value={language}
                          placeholder={t("cvBuilder.placeholders.language")}
                          onChange={(event) => handleLanguageChange(index, event)}
                        />

                        {cv.languages.length > 1 && (
                          <button
                            type="button"
                            className="btn btn-outline-danger"
                            onClick={() => removeLanguage(index)}
                            title={t("cvBuilder.buttons.remove")}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* REFERENCES */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-person-check"></i>
                      </span>
                      <span>{t("cvBuilder.sections.references")}</span>
                    </h5>

                    <button
                      type="button"
                      className="btn btn-primary btn-sm px-2"
                      onClick={addReference}
                      title={t("cvBuilder.buttons.add")}
                    >
                      <i className="bi bi-plus-lg"></i>
                    </button>
                  </div>

                  {(cv.references || []).map((ref, index) => (
                    <div className="klh-repeat-card" key={index}>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <strong className="small text-uppercase text-secondary">
                          {t("cvBuilder.labels.reference")} {index + 1}
                        </strong>

                        {(cv.references || []).length > 1 && (
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => removeReference(index)}
                            title={t("cvBuilder.buttons.remove")}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        )}
                      </div>

                      <div className="klh-field-stack">
                        <input
                          type="text"
                          className="form-control"
                          name="name"
                          value={ref.name}
                          placeholder={t("cvBuilder.placeholders.refName")}
                          onChange={(event) => handleReferenceChange(index, event)}
                        />

                        <input
                          type="text"
                          className="form-control"
                          name="role"
                          value={ref.role}
                          placeholder={t("cvBuilder.placeholders.refRole")}
                          onChange={(event) => handleReferenceChange(index, event)}
                        />

                        <div className="row g-3">
                          <div className="col-sm-6">
                            <input
                              type="text"
                              className="form-control"
                              name="phone"
                              value={ref.phone}
                              placeholder={t("cvBuilder.placeholders.phone")}
                              onChange={(event) =>
                                handleReferenceChange(index, event)
                              }
                            />
                          </div>
                          <div className="col-sm-6">
                            <input
                              type="text"
                              className="form-control"
                              name="email"
                              value={ref.email}
                              placeholder={t("cvBuilder.placeholders.email")}
                              onChange={(event) =>
                                handleReferenceChange(index, event)
                              }
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* =========================
              RIGHT - PREVIEW
          ========================= */}

          <div className="col-lg-7 col-xl-7 order-1 order-lg-2 klh-sticky-preview-col">
            <div className="cv-preview-wrapper" ref={previewContainerRef}>
              <div className="cv-preview-toolbar d-flex justify-content-between align-items-center flex-wrap gap-2 gap-md-3 mb-3 mb-lg-4 p-3 p-md-4 bg-white rounded-4 border">
                <div>
                  <h5 className="fw-bold mb-0">{t("cvBuilder.preview.title")}</h5>
                  <small className="text-secondary">
                    {t("cvBuilder.preview.live")} • #{activeTemplate.number}{" "}
                    {t(activeTemplate.nameKey)}
                  </small>
                </div>

                <div className="d-flex align-items-center gap-2 gap-md-3 flex-wrap">
                  {template === "classic" && (
                    <div className="d-flex align-items-center gap-2">
                      <small className="text-secondary fw-semibold d-none d-sm-inline">
                        {t("ui.cv.accentColor")}:
                      </small>
                      {accentThemes.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          aria-label={item.label}
                          className={`cv-accent-dot ${
                            accent === item.id ? "is-active" : ""
                          }`}
                          style={{ backgroundColor: item.color }}
                          onClick={() => setAccent(item.id)}
                        />
                      ))}
                    </div>
                  )}

                  {/* Mobile sticky preview mode switch */}
                  <div className="klh-lang-switch d-lg-none" role="group">
                    <button
                      type="button"
                      className={`klh-lang-pill ${
                        mobilePreviewMode === "compact" ? "is-active" : ""
                      }`}
                      onClick={() => setMobilePreviewMode("compact")}
                    >
                      {t("ui.previewMode.compact")}
                    </button>
                    <button
                      type="button"
                      className={`klh-lang-pill ${
                        mobilePreviewMode === "full" ? "is-active" : ""
                      }`}
                      onClick={() => setMobilePreviewMode("full")}
                    >
                      {t("ui.previewMode.full")}
                    </button>
                    <button
                      type="button"
                      className={`klh-lang-pill ${
                        mobilePreviewMode === "hidden" ? "is-active" : ""
                      }`}
                      onClick={() => setMobilePreviewMode("hidden")}
                    >
                      {t("ui.previewMode.hide")}
                    </button>
                  </div>

                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm px-3"
                      disabled={Boolean(exportingFormat)}
                      onClick={() => openExportModal("pdf")}
                    >
                      <i className="bi bi-file-earmark-pdf me-1"></i>
                      {t("ui.export.pdf")}
                    </button>

                    <button
                      type="button"
                      className="btn btn-success btn-sm px-3"
                      disabled={Boolean(exportingFormat)}
                      onClick={() => openExportModal("jpg")}
                    >
                      <i className="bi bi-file-earmark-image me-1"></i>
                      {t("ui.export.jpg")}
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm px-2 d-none d-md-inline-flex"
                      onClick={() => openExportModal("pdf")}
                      title={t("ui.export.print")}
                    >
                      <i className="bi bi-printer me-1"></i>
                      {t("ui.export.print")}
                    </button>
                  </div>
                </div>
              </div>

              {exportError && (
                <div className="alert alert-danger py-2 px-3 small mb-3" role="alert">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  {exportError}
                </div>
              )}

              {/* CV PAPER */}
              <div className={`klh-mobile-preview-body is-${mobilePreviewMode}`}>
                <CVPreviewPaper
                  cv={cv}
                  template={template}
                  accent={accent}
                  t={t}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <ExportConfirmModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        format={exportFormat}
        onFormatChange={setExportFormat}
        fileName={exportFileName}
        onFileNameChange={setExportFileName}
        onConfirmExport={handleExport}
        onPrint={printCV}
        exportingFormat={exportingFormat}
        exportError={exportError}
        completeness={completeness}
        title={t("ui.exportModal.cvTitle")}
        previewNode={
          <CVPreviewPaper cv={cv} template={template} accent={accent} t={t} />
        }
        t={t}
      />
    </main>
  );
}

export default CVBuilder;

