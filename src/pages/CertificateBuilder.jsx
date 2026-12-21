import { useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "../context/useLanguage";
import PageHero from "../components/PageHero";
import { ProgressRing } from "../components/Motion";
import CertificatePreviewPaper from "../components/CertificatePreviewPaper";
import ExportConfirmModal from "../components/ExportConfirmModal";
import { exportDocument } from "../utils/exportDocument";
import {
  CERTIFICATE_ACCENTS,
  CERTIFICATE_PRESETS,
  CERTIFICATE_TEMPLATES,
  CERTIFICATE_TEMPLATE_IDS,
  SAMPLE_CERTIFICATE_DATA,
} from "../data/certificateTemplates";

function createInitialCertificate() {
  return {
    organizationName: "",
    organizationSub: "",
    logo: "",
    title: "",
    subtitle: "",
    recipientName: "",
    courseTitle: "",
    description: "",
    distinction: "",
    issueDate: "",
    location: "",
    certificateId: "",
    sealText: "OFFICIAL SEAL",
    signatory1Name: "",
    signatory1Role: "",
    signatory2Name: "",
    signatory2Role: "",
  };
}

function CertificateBuilder() {
  const { language, t } = useLanguage();

  const [template, setTemplate] = useState(() => {
    try {
      const saved = localStorage.getItem("khmer-life-helper-cert-template");
      return CERTIFICATE_TEMPLATE_IDS.includes(saved) ? saved : "royal-gold";
    } catch {
      return "royal-gold";
    }
  });

  const [accent, setAccent] = useState(() => {
    try {
      const saved = localStorage.getItem("khmer-life-helper-cert-accent");
      return CERTIFICATE_ACCENTS.some((a) => a.id === saved) ? saved : "gold";
    } catch {
      return "gold";
    }
  });

  const [orientation, setOrientation] = useState(() => {
    try {
      const saved = localStorage.getItem("khmer-life-helper-cert-orientation");
      return saved === "portrait" ? "portrait" : "landscape";
    } catch {
      return "landscape";
    }
  });

  const [logoError, setLogoError] = useState("");
  const [exportingFormat, setExportingFormat] = useState("");
  const [exportError, setExportError] = useState("");
  const [mobilePreviewMode, setMobilePreviewMode] = useState("compact");
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState("pdf");
  const [exportFileName, setExportFileName] = useState("");
  const previewContainerRef = useRef(null);

  const [cert, setCert] = useState(() => {
    const initial = createInitialCertificate();
    try {
      const saved = localStorage.getItem("khmer-life-helper-certificate");
      if (!saved) return initial;
      const parsed = JSON.parse(saved);
      return parsed && typeof parsed === "object"
        ? { ...initial, ...parsed }
        : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("khmer-life-helper-certificate", JSON.stringify(cert));
    } catch {
      // Ignore storage quota errors
    }
  }, [cert]);

  useEffect(() => {
    try {
      localStorage.setItem("khmer-life-helper-cert-template", template);
    } catch {
      // Ignore storage errors
    }
  }, [template]);

  useEffect(() => {
    try {
      localStorage.setItem("khmer-life-helper-cert-accent", accent);
    } catch {
      // Ignore storage errors
    }
  }, [accent]);

  useEffect(() => {
    try {
      localStorage.setItem("khmer-life-helper-cert-orientation", orientation);
    } catch {
      // Ignore storage errors
    }
  }, [orientation]);

  function handleChange(event) {
    const { name, value } = event.target;
    setCert((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleLogoChange(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setLogoError(t("ui.cv.invalidImage"));
      event.target.value = "";
      return;
    }

    setLogoError("");
    const reader = new FileReader();
    reader.onload = () => {
      setCert((prev) => ({
        ...prev,
        logo: reader.result,
      }));
    };
    reader.readAsDataURL(file);
  }

  function removeLogo() {
    setLogoError("");
    setCert((prev) => ({
      ...prev,
      logo: "",
    }));
  }

  function applyPreset(preset) {
    setCert((prev) => ({
      ...prev,
      title: language === "kh" ? preset.titleKh : preset.titleEn,
      subtitle: language === "kh" ? preset.subtitleKh : preset.subtitleEn,
    }));
  }

  function fillSampleCertificate() {
    setLogoError("");
    setCert((prev) => ({
      ...SAMPLE_CERTIFICATE_DATA,
      logo: prev.logo || SAMPLE_CERTIFICATE_DATA.logo,
    }));
  }

  function clearCertificate() {
    if (!window.confirm(t("certificateBuilder.messages.clearConfirm"))) {
      return;
    }

    setLogoError("");
    try {
      localStorage.removeItem("khmer-life-helper-certificate");
    } catch {
      // Ignore storage errors
    }

    setCert(createInitialCertificate());
  }

  function printCertificate() {
    setExportModalOpen(false);
    window.setTimeout(() => window.print(), 80);
  }

  function openExportModal(requestedFormat = "pdf") {
    setExportFormat(requestedFormat === "jpg" ? "jpg" : "pdf");
    setExportFileName(
      cert.recipientName?.trim()
        ? `${cert.recipientName.trim()}-certificate`
        : "khmer-life-helper-certificate",
    );
    setExportError("");
    setExportModalOpen(true);
  }

  async function handleExport(format) {
    if (exportingFormat) return;
    const paperEl = previewContainerRef.current?.querySelector(".cert-paper");
    if (!paperEl) return;

    const isLandscape = orientation !== "portrait";
    setExportError("");
    setExportingFormat(format);

    try {
      const result = await exportDocument({
        element: paperEl,
        width: isLandscape ? 1122 : 794,
        height: isLandscape ? 794 : 1122,
        contentScale: 1,
        orientation,
        format,
        fileName:
          exportFileName.trim() ||
          (cert.recipientName
            ? `${cert.recipientName}-certificate`
            : "khmer-life-helper-certificate"),
        isCV: false,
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
    () =>
      CERTIFICATE_TEMPLATES.find((tpl) => tpl.id === template) ||
      CERTIFICATE_TEMPLATES[0],
    [template],
  );

  const completeness = useMemo(() => {
    const checks = [
      Boolean(cert.organizationName.trim()),
      Boolean(cert.title.trim()),
      Boolean(cert.recipientName.trim()),
      Boolean(cert.courseTitle.trim()),
      Boolean(cert.description.trim()),
      Boolean(cert.issueDate.trim()),
      Boolean(cert.signatory1Name.trim()),
      Boolean(cert.certificateId.trim() || cert.location.trim()),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [cert]);

  return (
    <main className="cert-builder-page">
      <style>{`@media print { @page { size: ${orientation}; margin: 0; } }`}</style>

      <PageHero
        badge={t("certificateBuilder.badge")}
        badgeIcon="bi-award"
        title={t("certificateBuilder.heroTitle")}
        subtitle={t("certificateBuilder.heroDescription")}
        color="warning"
        aside={
          <div className="card border-0 rounded-4">
            <div className="card-body p-4 d-flex align-items-center justify-content-between gap-4">
              <div>
                <small className="text-secondary d-block mb-1">
                  {t("certificateBuilder.completeness")}
                </small>
                <h5 className="fw-bold mb-3">
                  {cert.recipientName ||
                    t("certificateBuilder.preview.recipientFallback")}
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
                color="#d97706"
              />
            </div>
          </div>
        }
      />

      <div className="klh-container klh-workspace-section">
        {/* =========================
            TEMPLATE STYLE SELECTOR
        ========================= */}
        <section className="cert-template-picker-card mb-5">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
            <div>
              <h4 className="fw-bold mb-1">
                <i className="bi bi-award text-warning me-2"></i>
                {t("certificateBuilder.templatePicker.title")}
              </h4>
              <p className="text-secondary small mb-0">
                {t("certificateBuilder.templatePicker.subtitle")}
              </p>
            </div>

            <button
              type="button"
              className="btn btn-outline-primary btn-sm rounded-pill px-3 py-2 fw-semibold"
              onClick={fillSampleCertificate}
            >
              <i className="bi bi-magic me-1"></i>
              {t("certificateBuilder.buttons.fillSample")}
            </button>
          </div>

          <div className="cert-template-grid">
            {CERTIFICATE_TEMPLATES.map((tpl) => {
              const isSelected = template === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`cert-template-option ${isSelected ? "is-active" : ""}`}
                  onClick={() => setTemplate(tpl.id)}
                >
                  {isSelected && (
                    <span className="cv-tpl-check" aria-hidden="true">
                      <i className="bi bi-check-lg"></i>
                    </span>
                  )}

                  <div
                    className="cert-tpl-thumb"
                    style={{ background: tpl.surface }}
                  >
                    <div
                      className="cert-tpl-thumb-inner"
                      style={{
                        border: `2px solid ${tpl.primary}`,
                        boxShadow:
                          tpl.id === "khmer-formal"
                            ? `inset 0 0 0 2px ${tpl.accent}`
                            : undefined,
                        borderLeftWidth:
                          tpl.id === "executive-navy" ? "8px" : "2px",
                        borderTopWidth:
                          tpl.id === "minimal-clean" ? "5px" : "2px",
                      }}
                    >
                      <span
                        className="cert-tpl-thumb-line"
                        style={{ width: "68%", background: tpl.primary }}
                      />
                      <span
                        className="cert-tpl-thumb-line"
                        style={{ width: "48%", background: tpl.accent }}
                      />
                      <span
                        className="cert-tpl-thumb-seal"
                        style={{ background: tpl.accent }}
                      />
                    </div>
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
          <div className="col-lg-5 col-xl-5 order-2 order-lg-1 cert-form-area">
            <div className="card border-0">
              <div className="card-body klh-form-card-body">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4 pb-3 border-bottom">
                  <div>
                    <h4 className="fw-bold mb-1">
                      {t("certificateBuilder.form.title")}
                    </h4>
                    <p className="text-secondary small mb-0">
                      {t("certificateBuilder.form.description")}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm px-3"
                    onClick={clearCertificate}
                    title={t("certificateBuilder.buttons.clear")}
                  >
                    <i className="bi bi-trash me-1"></i>
                    {t("certificateBuilder.buttons.clear")}
                  </button>
                </div>

                {/* QUICK PRESETS */}
                <div className="klh-form-section klh-form-section-first">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-warning-subtle text-warning">
                        <i className="bi bi-lightning-charge"></i>
                      </span>
                      <span>{t("certificateBuilder.sections.presets")}</span>
                    </h5>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {CERTIFICATE_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className="cert-preset-pill"
                        onClick={() => applyPreset(preset)}
                      >
                        {t(preset.labelKey)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* ORGANIZATION / ISSUER */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-building"></i>
                      </span>
                      <span>{t("certificateBuilder.sections.issuer")}</span>
                    </h5>
                  </div>

                  <div className="d-flex flex-column gap-3">
                    <div>
                      <label className="form-label">
                        {t("certificateBuilder.fields.organizationName")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="organizationName"
                        value={cert.organizationName}
                        placeholder={t(
                          "certificateBuilder.placeholders.organizationName",
                        )}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        {t("certificateBuilder.fields.organizationSub")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="organizationSub"
                        value={cert.organizationSub}
                        placeholder={t(
                          "certificateBuilder.placeholders.organizationSub",
                        )}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        {t("certificateBuilder.fields.logo")}
                      </label>
                      <div className="d-flex align-items-center gap-3">
                        {cert.logo && (
                          <img
                            src={cert.logo}
                            alt={t("certificateBuilder.fields.logo")}
                            className="cert-logo-preview"
                          />
                        )}
                        <div className="flex-grow-1">
                          <input
                            type="file"
                            className="form-control"
                            accept="image/*"
                            onChange={handleLogoChange}
                          />
                          {logoError && (
                            <div className="text-danger small mt-2" role="alert">
                              <i className="bi bi-exclamation-circle me-1"></i>
                              {logoError}
                            </div>
                          )}
                          {cert.logo && (
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm mt-2"
                              onClick={removeLogo}
                            >
                              <i className="bi bi-trash me-1"></i>
                              {t("certificateBuilder.buttons.removeLogo")}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* CERTIFICATE CONTENT */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-warning-subtle text-warning">
                        <i className="bi bi-award"></i>
                      </span>
                      <span>{t("certificateBuilder.sections.content")}</span>
                    </h5>
                  </div>

                  <div className="d-flex flex-column gap-3">
                    <div>
                      <label className="form-label">
                        {t("certificateBuilder.fields.title")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="title"
                        value={cert.title}
                        placeholder={t("certificateBuilder.placeholders.title")}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        {t("certificateBuilder.fields.subtitle")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="subtitle"
                        value={cert.subtitle}
                        placeholder={t(
                          "certificateBuilder.placeholders.subtitle",
                        )}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        {t("certificateBuilder.fields.recipientName")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="recipientName"
                        value={cert.recipientName}
                        placeholder={t(
                          "certificateBuilder.placeholders.recipientName",
                        )}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        {t("certificateBuilder.fields.courseTitle")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="courseTitle"
                        value={cert.courseTitle}
                        placeholder={t(
                          "certificateBuilder.placeholders.courseTitle",
                        )}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        {t("certificateBuilder.fields.description")}
                      </label>
                      <textarea
                        className="form-control"
                        rows="3"
                        name="description"
                        value={cert.description}
                        placeholder={t(
                          "certificateBuilder.placeholders.description",
                        )}
                        onChange={handleChange}
                      ></textarea>
                    </div>

                    <div>
                      <label className="form-label">
                        {t("certificateBuilder.fields.distinction")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="distinction"
                        value={cert.distinction}
                        placeholder={t(
                          "certificateBuilder.placeholders.distinction",
                        )}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                {/* ISSUE DETAILS */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-calendar-check"></i>
                      </span>
                      <span>{t("certificateBuilder.sections.details")}</span>
                    </h5>
                  </div>

                  <div className="d-flex flex-column gap-3">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label">
                          {t("certificateBuilder.fields.issueDate")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="issueDate"
                          value={cert.issueDate}
                          placeholder={t(
                            "certificateBuilder.placeholders.issueDate",
                          )}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">
                          {t("certificateBuilder.fields.certificateId")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="certificateId"
                          value={cert.certificateId}
                          placeholder={t(
                            "certificateBuilder.placeholders.certificateId",
                          )}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="form-label">
                        {t("certificateBuilder.fields.location")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="location"
                        value={cert.location}
                        placeholder={t(
                          "certificateBuilder.placeholders.location",
                        )}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                {/* SIGNATURES & SEAL */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-pen"></i>
                      </span>
                      <span>{t("certificateBuilder.sections.signatures")}</span>
                    </h5>
                  </div>

                  <div className="klh-repeat-card">
                    <div className="row g-3">
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("certificateBuilder.fields.signatory1Name")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="signatory1Name"
                          value={cert.signatory1Name}
                          placeholder={t(
                            "certificateBuilder.placeholders.signatory1Name",
                          )}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("certificateBuilder.fields.signatory1Role")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="signatory1Role"
                          value={cert.signatory1Role}
                          placeholder={t(
                            "certificateBuilder.placeholders.signatory1Role",
                          )}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="klh-repeat-card">
                    <div className="row g-3">
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("certificateBuilder.fields.signatory2Name")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="signatory2Name"
                          value={cert.signatory2Name}
                          placeholder={t(
                            "certificateBuilder.placeholders.signatory2Name",
                          )}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("certificateBuilder.fields.signatory2Role")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="signatory2Role"
                          value={cert.signatory2Role}
                          placeholder={t(
                            "certificateBuilder.placeholders.signatory2Role",
                          )}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-3">
                    <label className="form-label">
                      {t("certificateBuilder.fields.sealText")}
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      name="sealText"
                      value={cert.sealText}
                      placeholder={t(
                        "certificateBuilder.placeholders.sealText",
                      )}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* =========================
              RIGHT - PREVIEW
          ========================= */}
          <div className="col-lg-7 col-xl-7 order-1 order-lg-2 klh-sticky-preview-col">
            <div className="cert-preview-wrapper" ref={previewContainerRef}>
              <div className="cert-preview-toolbar d-flex justify-content-between align-items-center flex-wrap gap-2 gap-md-3 mb-3 mb-lg-4 p-3 p-md-4 bg-white rounded-4 border">
                <div>
                  <h5 className="fw-bold mb-0">
                    {t("certificateBuilder.preview.title")}
                  </h5>
                  <small className="text-secondary">
                    {t("certificateBuilder.preview.live")} • #
                    {activeTemplate.number} {t(activeTemplate.nameKey)}
                  </small>
                </div>

                <div className="d-flex align-items-center gap-2 gap-md-3 flex-wrap">
                  {/* Orientation Toggle */}
                  <div
                    className="klh-lang-switch"
                    role="group"
                    aria-label={t("certificateBuilder.orientation.label")}
                  >
                    <button
                      type="button"
                      className={`klh-lang-pill ${
                        orientation === "landscape" ? "is-active" : ""
                      }`}
                      onClick={() => setOrientation("landscape")}
                    >
                      <i className="bi bi-aspect-ratio me-1"></i>
                      {t("certificateBuilder.orientation.landscape")}
                    </button>
                    <button
                      type="button"
                      className={`klh-lang-pill ${
                        orientation === "portrait" ? "is-active" : ""
                      }`}
                      onClick={() => setOrientation("portrait")}
                    >
                      <i className="bi bi-file-earmark me-1"></i>
                      {t("certificateBuilder.orientation.portrait")}
                    </button>
                  </div>

                  {/* Accent Dots */}
                  <div className="d-flex align-items-center gap-2">
                    {CERTIFICATE_ACCENTS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={item.label}
                        title={item.label}
                        className={`cv-accent-dot ${
                          accent === item.id ? "is-active" : ""
                        }`}
                        style={{ backgroundColor: item.accent }}
                        onClick={() => setAccent(item.id)}
                      />
                    ))}
                  </div>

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

              <div className={`klh-mobile-preview-body is-${mobilePreviewMode}`}>
                <CertificatePreviewPaper
                  cert={cert}
                  template={template}
                  accent={accent}
                  orientation={orientation}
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
        onPrint={printCertificate}
        exportingFormat={exportingFormat}
        exportError={exportError}
        completeness={completeness}
        title={t("ui.exportModal.certTitle")}
        previewNode={
          <CertificatePreviewPaper
            cert={cert}
            template={template}
            accent={accent}
            orientation={orientation}
            t={t}
          />
        }
        t={t}
      />
    </main>
  );
}

export default CertificateBuilder;
