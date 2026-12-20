import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "../context/useLanguage";
import PageHero from "../components/PageHero";
import { ProgressRing } from "../components/Motion";
import CVPreviewPaper from "../components/CVPreviewPaper";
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

    skills: [""],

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

  function handleSkillChange(index, event) {
    const value = event.target.value;

    setCv((previousCv) => {
      const skills = [...previousCv.skills];

      skills[index] = value;

      return {
        ...previousCv,
        skills,
      };
    });
  }

  function addSkill() {
    setCv((previousCv) => ({
      ...previousCv,
      skills: [...previousCv.skills, ""],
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
  // PRINT CV
  // =========================

  function printCV() {
    window.print();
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
      cv.skills.some((s) => s.trim()),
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
    <main className="cv-builder-page pb-5">
      <PageHero
        badge={t("cvBuilder.badge")}
        badgeIcon="bi-file-earmark-person"
        title={t("cvBuilder.heroTitle")}
        subtitle={t("cvBuilder.heroDescription")}
        color="primary"
        breadcrumbs={[
          { label: t("navbar.career"), to: "/career" },
          { label: t("career.tools.cv.title") },
        ]}
        aside={
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4 d-flex align-items-center justify-content-between gap-3">
              <div>
                <small className="text-secondary d-block mb-1">
                  {t("ui.cv.completeness")}
                </small>
                <h5 className="fw-bold mb-2">
                  {cv.fullName || t("cvBuilder.preview.yourName")}
                </h5>
                <button
                  type="button"
                  className="btn btn-dark btn-sm"
                  onClick={printCV}
                >
                  <i className="bi bi-printer me-2"></i>
                  {t("cvBuilder.preview.print")}
                </button>
              </div>
              <ProgressRing
                value={completeness}
                size={84}
                strokeWidth={7}
                color="#2563eb"
              />
            </div>
          </div>
        }
      />

      <div
        className="container-xxl px-3 px-lg-4 pt-5"
        style={{ maxWidth: "1400px" }}
      >
        {/* =========================
            TEMPLATE STYLE SELECTOR
        ========================= */}
        <section className="cv-template-picker-card p-3 p-md-4 mb-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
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
              className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold"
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

        <div className="row g-4">
          {/* =========================
              LEFT - FORM
          ========================= */}

          <div className="col-lg-5 col-xl-4 cv-form-area">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                {/* FORM HEADER */}
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                  <div>
                    <h4 className="fw-bold mb-1">
                      {t("cvBuilder.form.title")}
                    </h4>

                    <p className="text-secondary mb-0">
                      {t("cvBuilder.form.description")}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={clearCV}
                    title={t("cvBuilder.buttons.clear")}
                  >
                    <i className="bi bi-trash me-1"></i>
                    {t("cvBuilder.buttons.clear")}
                  </button>
                </div>

                {/* PERSONAL INFORMATION */}
                <h5 className="fw-bold border-bottom pb-2">
                  {t("cvBuilder.sections.personal")}
                </h5>

                {/* FULL NAME */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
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

                {/* JOB TITLE */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">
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

                {/* PHOTO */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">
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

                {/* PHONE + EMAIL */}
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">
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
                    <label className="form-label fw-semibold">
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

                {/* LOCATION */}
                <div className="mb-3 mt-3">
                  <label className="form-label fw-semibold">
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

                {/* WEBSITE */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">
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
                <div className="border rounded-3 p-3 mb-4 bg-light bg-opacity-50">
                  <button
                    type="button"
                    className="btn btn-link text-decoration-none text-dark fw-bold p-0 w-100 d-flex justify-content-between align-items-center"
                    onClick={() => setShowPersonalExtra((prev) => !prev)}
                  >
                    <span>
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
                    <div className="row g-2 mt-2">
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">
                          {t("cvBuilder.fields.gender")}
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          name="gender"
                          value={cv.personalInfo?.gender || ""}
                          placeholder={t("cvBuilder.placeholders.gender")}
                          onChange={handlePersonalInfoChange}
                        />
                      </div>

                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">
                          {t("cvBuilder.fields.dob")}
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          name="dob"
                          value={cv.personalInfo?.dob || ""}
                          placeholder={t("cvBuilder.placeholders.dob")}
                          onChange={handlePersonalInfoChange}
                        />
                      </div>

                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">
                          {t("cvBuilder.fields.maritalStatus")}
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          name="maritalStatus"
                          value={cv.personalInfo?.maritalStatus || ""}
                          placeholder={t("cvBuilder.placeholders.maritalStatus")}
                          onChange={handlePersonalInfoChange}
                        />
                      </div>

                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">
                          {t("cvBuilder.fields.nationality")}
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          name="nationality"
                          value={cv.personalInfo?.nationality || ""}
                          placeholder={t("cvBuilder.placeholders.nationality")}
                          onChange={handlePersonalInfoChange}
                        />
                      </div>

                      <div className="col-12">
                        <label className="form-label small fw-semibold mb-1">
                          {t("cvBuilder.fields.pob")}
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          name="pob"
                          value={cv.personalInfo?.pob || ""}
                          placeholder={t("cvBuilder.placeholders.pob")}
                          onChange={handlePersonalInfoChange}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* SUMMARY */}
                <h5 className="fw-bold border-bottom pb-2">
                  {t("cvBuilder.sections.summary")}
                </h5>

                <div className="mb-4">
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
                <h5 className="fw-bold border-bottom pb-2">
                  {t("cvBuilder.sections.objective")}
                </h5>

                <div className="mb-4">
                  <textarea
                    className="form-control"
                    rows="3"
                    name="objective"
                    value={cv.objective || ""}
                    placeholder={t("cvBuilder.placeholders.objective")}
                    onChange={handleChange}
                  ></textarea>
                </div>

                {/* =========================
                    EDUCATION
                ========================= */}

                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold mb-0">
                    {t("cvBuilder.sections.education")}
                  </h5>

                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={addEducation}
                    title={t("cvBuilder.buttons.add")}
                  >
                    <i className="bi bi-plus"></i>
                  </button>
                </div>

                {cv.education.map((education, index) => (
                  <div className="border rounded p-3 mb-3" key={index}>
                    <div className="d-flex justify-content-between mb-3">
                      <strong>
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

                    <input
                      type="text"
                      className="form-control mb-2"
                      name="school"
                      value={education.school}
                      placeholder={t("cvBuilder.placeholders.school")}
                      onChange={(event) => handleEducationChange(index, event)}
                    />

                    <input
                      type="text"
                      className="form-control mb-2"
                      name="degree"
                      value={education.degree}
                      placeholder={t("cvBuilder.placeholders.degree")}
                      onChange={(event) => handleEducationChange(index, event)}
                    />

                    <input
                      type="text"
                      className="form-control mb-2"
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
                ))}

                {/* =========================
                    SKILLS
                ========================= */}

                <div className="d-flex justify-content-between align-items-center mb-3 mt-4">
                  <h5 className="fw-bold mb-0">
                    {t("cvBuilder.sections.skills")}
                  </h5>

                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={addSkill}
                    title={t("cvBuilder.buttons.add")}
                  >
                    <i className="bi bi-plus"></i>
                  </button>
                </div>

                {cv.skills.map((skill, index) => (
                  <div className="input-group mb-2" key={index}>
                    <input
                      type="text"
                      className="form-control"
                      value={skill}
                      placeholder={t("cvBuilder.placeholders.skill")}
                      onChange={(event) => handleSkillChange(index, event)}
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
                ))}

                {/* =========================
                    PROJECTS
                ========================= */}

                <div className="d-flex justify-content-between align-items-center mb-3 mt-4">
                  <h5 className="fw-bold mb-0">
                    {t("cvBuilder.sections.projects")}
                  </h5>

                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={addProject}
                    title={t("cvBuilder.buttons.add")}
                  >
                    <i className="bi bi-plus"></i>
                  </button>
                </div>

                {cv.projects.map((project, index) => (
                  <div className="border rounded p-3 mb-3" key={index}>
                    <div className="d-flex justify-content-between mb-3">
                      <strong>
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

                    <input
                      type="text"
                      className="form-control mb-2"
                      name="name"
                      value={project.name}
                      placeholder={t("cvBuilder.placeholders.projectName")}
                      onChange={(event) => handleProjectChange(index, event)}
                    />

                    <textarea
                      className="form-control mb-2"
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
                      className="form-control mb-2"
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
                ))}

                {/* =========================
                    EXPERIENCE
                ========================= */}

                <div className="d-flex justify-content-between align-items-center mb-3 mt-4">
                  <h5 className="fw-bold mb-0">
                    {t("cvBuilder.sections.experience")}
                  </h5>

                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={addExperience}
                    title={t("cvBuilder.buttons.add")}
                  >
                    <i className="bi bi-plus"></i>
                  </button>
                </div>

                {cv.experience.map((experience, index) => (
                  <div className="border rounded p-3 mb-3" key={index}>
                    <div className="d-flex justify-content-between mb-3">
                      <strong>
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

                    <input
                      type="text"
                      className="form-control mb-2"
                      name="company"
                      value={experience.company}
                      placeholder={t("cvBuilder.placeholders.company")}
                      onChange={(event) => handleExperienceChange(index, event)}
                    />

                    <input
                      type="text"
                      className="form-control mb-2"
                      name="position"
                      value={experience.position}
                      placeholder={t("cvBuilder.placeholders.position")}
                      onChange={(event) => handleExperienceChange(index, event)}
                    />

                    <input
                      type="text"
                      className="form-control mb-2"
                      name="duration"
                      value={experience.duration}
                      placeholder={t("cvBuilder.placeholders.duration")}
                      onChange={(event) => handleExperienceChange(index, event)}
                    />

                    <textarea
                      className="form-control"
                      rows="3"
                      name="description"
                      value={experience.description}
                      placeholder={t("cvBuilder.placeholders.responsibilities")}
                      onChange={(event) => handleExperienceChange(index, event)}
                    ></textarea>
                  </div>
                ))}

                {/* =========================
                    LANGUAGES
                ========================= */}

                <div className="d-flex justify-content-between align-items-center mb-3 mt-4">
                  <h5 className="fw-bold mb-0">
                    {t("cvBuilder.sections.languages")}
                  </h5>

                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={addLanguage}
                    title={t("cvBuilder.buttons.add")}
                  >
                    <i className="bi bi-plus"></i>
                  </button>
                </div>

                {cv.languages.map((language, index) => (
                  <div className="input-group mb-2" key={index}>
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

                {/* =========================
                    REFERENCES
                ========================= */}

                <div className="d-flex justify-content-between align-items-center mb-3 mt-4">
                  <h5 className="fw-bold mb-0">
                    {t("cvBuilder.sections.references")}
                  </h5>

                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={addReference}
                    title={t("cvBuilder.buttons.add")}
                  >
                    <i className="bi bi-plus"></i>
                  </button>
                </div>

                {(cv.references || []).map((ref, index) => (
                  <div className="border rounded p-3 mb-3" key={index}>
                    <div className="d-flex justify-content-between mb-2">
                      <strong>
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

                    <input
                      type="text"
                      className="form-control mb-2"
                      name="name"
                      value={ref.name}
                      placeholder={t("cvBuilder.placeholders.refName")}
                      onChange={(event) => handleReferenceChange(index, event)}
                    />

                    <input
                      type="text"
                      className="form-control mb-2"
                      name="role"
                      value={ref.role}
                      placeholder={t("cvBuilder.placeholders.refRole")}
                      onChange={(event) => handleReferenceChange(index, event)}
                    />

                    <div className="row g-2">
                      <div className="col-6">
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
                      <div className="col-6">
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
                ))}
              </div>
            </div>
          </div>

          {/* =========================
              RIGHT - PREVIEW
          ========================= */}

          <div className="col-lg-7 col-xl-8">
            <div className="cv-preview-wrapper">
              <div className="cv-preview-toolbar d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3 p-3 bg-white rounded-4 border shadow-xs">
                <div>
                  <h5 className="fw-bold mb-0">{t("cvBuilder.preview.title")}</h5>
                  <small className="text-secondary">
                    {t("cvBuilder.preview.live")} • #{activeTemplate.number}{" "}
                    {t(activeTemplate.nameKey)}
                  </small>
                </div>

                <div className="d-flex align-items-center gap-3 flex-wrap">
                  {template === "classic" && (
                    <div className="d-flex align-items-center gap-2">
                      <small className="text-secondary fw-semibold">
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

                  <button type="button" className="btn btn-dark" onClick={printCV}>
                    <i className="bi bi-printer me-2"></i>
                    {t("cvBuilder.preview.print")}
                  </button>
                </div>
              </div>

              {/* CV PAPER */}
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
    </main>
  );
}

export default CVBuilder;

