import { useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "../context/useLanguage";
import PageHero from "../components/PageHero";
import { ProgressRing } from "../components/Motion";
import WeddingPreviewPaper from "../components/WeddingPreviewPaper";
import ExportConfirmModal from "../components/ExportConfirmModal";
import { exportDocument } from "../utils/exportDocument";
import {
  SAMPLE_WEDDING_DATA,
  WEDDING_PRESETS,
  WEDDING_THEME_IDS,
  WEDDING_THEMES,
  WEDDING_VIEWS,
} from "../data/weddingTemplates";

function createEmptyWedding() {
  return {
    coverTitleKh: "",
    innerTitleKh: "",
    innerTitleEn: "",
    inviteHeadingEn: "",
    guestHonorLineKh: "",
    guestName: "",
    groomShortKh: "",
    brideShortKh: "",
    groomNameKh: "",
    brideNameKh: "",
    groomNameEn: "",
    brideNameEn: "",
    monogramKh: "",
    monogramEn: "",
    groomFatherKh: "",
    groomMotherKh: "",
    brideFatherKh: "",
    brideMotherKh: "",
    groomFatherEn: "",
    groomMotherEn: "",
    brideFatherEn: "",
    brideMotherEn: "",
    inviteTitleKh: "",
    inviteBodyKh: "",
    inviteBodyEn: "",
    dateKh: "",
    lunarDateKh: "",
    timeKh: "",
    venueKh: "",
    dateEn: "",
    venueEn: "",
    closingNoteKh: "",
    mapTitleKh: "",
    mapMainRoad: "",
    mapLandmarkLeft: "",
    mapLandmarkRight: "",
    mapTurnLabel: "",
    mapDistance: "",
    mapVenueBadge: "",
    mapRiverLabel: "",
    mapImage: "",
    scheduleMorning: "",
    scheduleEvening: "",
    thankNoteKh: "",
    backBlessingKh: "",
  };
}

function WeddingBuilder() {
  const { t } = useLanguage();

  const [themeId, setThemeId] = useState(() => {
    try {
      const saved = localStorage.getItem("khmer-life-helper-wedding-theme");
      return WEDDING_THEME_IDS.includes(saved) ? saved : "sapphire-gold";
    } catch {
      return "sapphire-gold";
    }
  });

  const [cardView, setCardView] = useState(() => {
    try {
      const saved = localStorage.getItem("khmer-life-helper-wedding-view");
      return WEDDING_VIEWS.some((v) => v.id === saved) ? saved : "suite";
    } catch {
      return "suite";
    }
  });

  const [wedding, setWedding] = useState(() => {
    try {
      const saved = localStorage.getItem("khmer-life-helper-wedding");
      if (!saved) return { ...SAMPLE_WEDDING_DATA };
      const parsed = JSON.parse(saved);
      return parsed && typeof parsed === "object"
        ? { ...createEmptyWedding(), ...parsed }
        : { ...SAMPLE_WEDDING_DATA };
    } catch {
      return { ...SAMPLE_WEDDING_DATA };
    }
  });

  const [mapError, setMapError] = useState("");
  const [exportingFormat, setExportingFormat] = useState("");
  const [exportError, setExportError] = useState("");
  const [mobilePreviewMode, setMobilePreviewMode] = useState("compact");
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState("pdf");
  const [exportFileName, setExportFileName] = useState("");
  const previewContainerRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem("khmer-life-helper-wedding", JSON.stringify(wedding));
    } catch {
      // Ignore storage quota errors
    }
  }, [wedding]);

  useEffect(() => {
    try {
      localStorage.setItem("khmer-life-helper-wedding-theme", themeId);
    } catch {
      // Ignore storage errors
    }
  }, [themeId]);

  useEffect(() => {
    try {
      localStorage.setItem("khmer-life-helper-wedding-view", cardView);
    } catch {
      // Ignore storage errors
    }
  }, [cardView]);

  function handleChange(event) {
    const { name, value } = event.target;
    setWedding((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleMapUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMapError(t("ui.cv.invalidImage"));
      event.target.value = "";
      return;
    }

    setMapError("");
    const reader = new FileReader();
    reader.onload = () => {
      setWedding((prev) => ({
        ...prev,
        mapImage: reader.result,
      }));
    };
    reader.readAsDataURL(file);
  }

  function removeMapImage() {
    setMapError("");
    setWedding((prev) => ({
      ...prev,
      mapImage: "",
    }));
  }

  function applyPreset(preset) {
    setWedding((prev) => {
      const next = { ...prev };
      Object.entries(preset).forEach(([key, val]) => {
        if (key !== "id" && key !== "labelKey") {
          next[key] = val;
        }
      });
      return next;
    });
  }

  function fillSampleWedding() {
    setMapError("");
    setWedding({ ...SAMPLE_WEDDING_DATA });
  }

  function clearWedding() {
    if (!window.confirm(t("weddingBuilder.messages.clearConfirm"))) {
      return;
    }

    setMapError("");
    try {
      localStorage.removeItem("khmer-life-helper-wedding");
    } catch {
      // Ignore storage errors
    }
    setWedding(createEmptyWedding());
  }

  function printWedding() {
    setExportModalOpen(false);
    window.setTimeout(() => window.print(), 80);
  }

  function openExportModal(requestedFormat = "pdf") {
    setExportFormat(requestedFormat === "jpg" ? "jpg" : "pdf");
    const coupleSlug =
      wedding.groomNameEn && wedding.brideNameEn
        ? `${wedding.groomNameEn}-${wedding.brideNameEn}-wedding-${cardView}`
        : `wedding-invitation-${cardView}`;
    setExportFileName(coupleSlug);
    setExportError("");
    setExportModalOpen(true);
  }

  async function handleExport(format) {
    if (exportingFormat) return;
    const paperEl = previewContainerRef.current?.querySelector(".wed-paper");
    if (!paperEl) return;

    const activeViewMeta =
      WEDDING_VIEWS.find((v) => v.id === cardView) || WEDDING_VIEWS[0];
    const isLandscape = activeViewMeta.orientation !== "portrait";

    setExportError("");
    setExportingFormat(format);

    try {
      const result = await exportDocument({
        element: paperEl,
        width: isLandscape ? 1122 : 794,
        height: isLandscape ? 794 : 1122,
        contentScale: 1,
        orientation: activeViewMeta.orientation,
        format,
        fileName: exportFileName.trim() || `wedding-invitation-${cardView}`,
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

  const activeTheme = useMemo(
    () =>
      WEDDING_THEMES.find((item) => item.id === themeId) || WEDDING_THEMES[0],
    [themeId],
  );

  const activeViewMeta = useMemo(
    () => WEDDING_VIEWS.find((v) => v.id === cardView) || WEDDING_VIEWS[0],
    [cardView],
  );

  const completeness = useMemo(() => {
    const checks = [
      Boolean(wedding.groomNameKh.trim() && wedding.brideNameKh.trim()),
      Boolean(wedding.groomNameEn.trim() && wedding.brideNameEn.trim()),
      Boolean(wedding.groomFatherKh.trim() || wedding.brideFatherKh.trim()),
      Boolean(wedding.inviteBodyKh.trim()),
      Boolean(wedding.dateKh.trim() && wedding.timeKh.trim()),
      Boolean(wedding.venueKh.trim()),
      Boolean(wedding.dateEn.trim() && wedding.venueEn.trim()),
      Boolean(wedding.mapMainRoad.trim() || wedding.mapImage),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [wedding]);

  const coupleDisplayTitle =
    wedding.groomShortKh && wedding.brideShortKh
      ? `${wedding.groomShortKh} ♥ ${wedding.brideShortKh}`
      : wedding.groomNameEn && wedding.brideNameEn
        ? `${wedding.groomNameEn} & ${wedding.brideNameEn}`
        : t("weddingBuilder.heroFallbackTitle");

  return (
    <main className="wed-builder-page">
      <PageHero
        badge={t("weddingBuilder.badge")}
        badgeIcon="bi-envelope-heart"
        title={t("weddingBuilder.heroTitle")}
        subtitle={t("weddingBuilder.heroDescription")}
        color="primary"
        aside={
          <div className="card border-0 rounded-4">
            <div className="card-body p-4 d-flex align-items-center justify-content-between gap-4">
              <div>
                <small className="text-secondary d-block mb-1">
                  {t("weddingBuilder.completeness")}
                </small>
                <h5 className="fw-bold mb-3">{coupleDisplayTitle}</h5>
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
                color={activeTheme.primary}
              />
            </div>
          </div>
        }
      />

      <div className="klh-container klh-workspace-section">
        {/* =========================
            THEME PICKER & CARD VIEW
        ========================= */}
        <section className="cert-template-picker-card mb-5">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
            <div>
              <h4 className="fw-bold mb-1">
                <i className="bi bi-palette2 text-primary me-2"></i>
                {t("weddingBuilder.themePicker.title")}
              </h4>
              <p className="text-secondary small mb-0">
                {t("weddingBuilder.themePicker.subtitle")}
              </p>
            </div>

            <button
              type="button"
              className="btn btn-outline-primary btn-sm rounded-pill px-3 py-2 fw-semibold"
              onClick={fillSampleWedding}
            >
              <i className="bi bi-magic me-1"></i>
              {t("weddingBuilder.buttons.fillSample")}
            </button>
          </div>

          <div className="wed-template-grid">
            {WEDDING_THEMES.map((tpl) => {
              const isSelected = themeId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setThemeId(tpl.id)}
                  className={`cert-template-option ${
                    isSelected ? "is-active" : ""
                  }`}
                >
                  {isSelected && (
                    <span className="cv-tpl-check" aria-hidden="true">
                      <i className="bi bi-check-lg"></i>
                    </span>
                  )}

                  <div className="wed-tpl-thumb">
                    <div
                      className="wed-tpl-thumb-inner"
                      style={{ borderColor: tpl.gold }}
                    >
                      <div
                        className="wed-tpl-thumb-top"
                        style={{ background: tpl.primary }}
                      >
                        <div
                          className="wed-tpl-thumb-badge"
                          style={{ borderColor: tpl.goldBright }}
                        ></div>
                      </div>
                      <div className="wed-tpl-thumb-bottom">
                        <span
                          className="wed-tpl-thumb-line"
                          style={{ width: "68%", background: tpl.gold }}
                        />
                        <span
                          className="wed-tpl-thumb-line"
                          style={{ width: "44%", background: tpl.primary }}
                        />
                      </div>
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
          <div className="col-lg-5 col-xl-5 order-2 order-lg-1 wed-form-area">
            <div className="card border-0">
              <div className="card-body klh-form-card-body">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4 pb-3 border-bottom">
                  <div>
                    <h4 className="fw-bold mb-1">
                      {t("weddingBuilder.form.title")}
                    </h4>
                    <p className="text-secondary small mb-0">
                      {t("weddingBuilder.form.description")}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm px-3"
                    onClick={clearWedding}
                  >
                    <i className="bi bi-trash me-1"></i>
                    {t("weddingBuilder.buttons.clear")}
                  </button>
                </div>

                {/* PRESETS */}
                <div className="klh-form-section klh-form-section-first">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-warning-subtle text-warning">
                        <i className="bi bi-lightning-charge"></i>
                      </span>
                      <span>{t("weddingBuilder.sections.presets")}</span>
                    </h5>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {WEDDING_PRESETS.map((preset) => (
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

                {/* GUEST & HEADINGS */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-envelope-paper-heart"></i>
                      </span>
                      <span>{t("weddingBuilder.sections.coverGuest")}</span>
                    </h5>
                  </div>

                  <div className="klh-field-stack">
                    <div>
                      <label className="form-label">
                        {t("weddingBuilder.fields.guestName")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="guestName"
                        value={wedding.guestName}
                        placeholder={t("weddingBuilder.placeholders.guestName")}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="row g-3">
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.coverTitleKh")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="coverTitleKh"
                          value={wedding.coverTitleKh}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.innerTitleKh")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="innerTitleKh"
                          value={wedding.innerTitleKh}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.innerTitleEn")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="innerTitleEn"
                          value={wedding.innerTitleEn}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.guestHonorLineKh")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="guestHonorLineKh"
                          value={wedding.guestHonorLineKh}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* COUPLE DETAILS */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-danger-subtle text-danger">
                        <i className="bi bi-hearts"></i>
                      </span>
                      <span>{t("weddingBuilder.sections.couple")}</span>
                    </h5>
                  </div>

                  <div className="klh-field-stack">
                    <div className="row g-3">
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.groomShortKh")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="groomShortKh"
                          value={wedding.groomShortKh}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.brideShortKh")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="brideShortKh"
                          value={wedding.brideShortKh}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.groomNameKh")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="groomNameKh"
                          value={wedding.groomNameKh}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.brideNameKh")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="brideNameKh"
                          value={wedding.brideNameKh}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.groomNameEn")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="groomNameEn"
                          value={wedding.groomNameEn}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.brideNameEn")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="brideNameEn"
                          value={wedding.brideNameEn}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.monogramKh")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="monogramKh"
                          value={wedding.monogramKh}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.monogramEn")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="monogramEn"
                          value={wedding.monogramEn}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* PARENTS */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-people"></i>
                      </span>
                      <span>{t("weddingBuilder.sections.parents")}</span>
                    </h5>
                  </div>

                  <div className="klh-field-stack">
                    <div className="row g-3">
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.groomFatherKh")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="groomFatherKh"
                          value={wedding.groomFatherKh}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.groomMotherKh")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="groomMotherKh"
                          value={wedding.groomMotherKh}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.brideFatherKh")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="brideFatherKh"
                          value={wedding.brideFatherKh}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.brideMotherKh")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="brideMotherKh"
                          value={wedding.brideMotherKh}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.groomFatherEn")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="groomFatherEn"
                          value={wedding.groomFatherEn}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.groomMotherEn")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="groomMotherEn"
                          value={wedding.groomMotherEn}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.brideFatherEn")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="brideFatherEn"
                          value={wedding.brideFatherEn}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.brideMotherEn")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="brideMotherEn"
                          value={wedding.brideMotherEn}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* DATE, TIME & VENUE */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-calendar2-event"></i>
                      </span>
                      <span>{t("weddingBuilder.sections.dateVenue")}</span>
                    </h5>
                  </div>

                  <div className="klh-field-stack">
                    <div>
                      <label className="form-label">
                        {t("weddingBuilder.fields.dateKh")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="dateKh"
                        value={wedding.dateKh}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        {t("weddingBuilder.fields.lunarDateKh")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="lunarDateKh"
                        value={wedding.lunarDateKh}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        {t("weddingBuilder.fields.timeKh")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="timeKh"
                        value={wedding.timeKh}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        {t("weddingBuilder.fields.venueKh")}
                      </label>
                      <textarea
                        className="form-control"
                        rows="2"
                        name="venueKh"
                        value={wedding.venueKh}
                        onChange={handleChange}
                      ></textarea>
                    </div>

                    <div>
                      <label className="form-label">
                        {t("weddingBuilder.fields.dateEn")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="dateEn"
                        value={wedding.dateEn}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        {t("weddingBuilder.fields.venueEn")}
                      </label>
                      <textarea
                        className="form-control"
                        rows="2"
                        name="venueEn"
                        value={wedding.venueEn}
                        onChange={handleChange}
                      ></textarea>
                    </div>
                  </div>
                </div>

                {/* VENUE MAP & SCHEDULE */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-geo-alt"></i>
                      </span>
                      <span>{t("weddingBuilder.sections.mapSchedule")}</span>
                    </h5>
                  </div>

                  <div className="klh-field-stack">
                    <div className="row g-3">
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.mapMainRoad")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="mapMainRoad"
                          value={wedding.mapMainRoad}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.mapDistance")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="mapDistance"
                          value={wedding.mapDistance}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.mapLandmarkLeft")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="mapLandmarkLeft"
                          value={wedding.mapLandmarkLeft}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.mapLandmarkRight")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="mapLandmarkRight"
                          value={wedding.mapLandmarkRight}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.mapTurnLabel")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="mapTurnLabel"
                          value={wedding.mapTurnLabel}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">
                          {t("weddingBuilder.fields.mapVenueBadge")}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          name="mapVenueBadge"
                          value={wedding.mapVenueBadge}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="form-label">
                        {t("weddingBuilder.fields.mapImage")}
                      </label>
                      <input
                        type="file"
                        className="form-control"
                        accept="image/*"
                        onChange={handleMapUpload}
                      />
                      {mapError && (
                        <div className="text-danger small mt-2" role="alert">
                          <i className="bi bi-exclamation-circle me-1"></i>
                          {mapError}
                        </div>
                      )}
                      {wedding.mapImage && (
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm mt-2"
                          onClick={removeMapImage}
                        >
                          <i className="bi bi-trash me-1"></i>
                          {t("weddingBuilder.buttons.removeMap")}
                        </button>
                      )}
                    </div>

                    <div>
                      <label className="form-label">
                        {t("weddingBuilder.fields.scheduleMorning")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="scheduleMorning"
                        value={wedding.scheduleMorning}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        {t("weddingBuilder.fields.scheduleEvening")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="scheduleEvening"
                        value={wedding.scheduleEvening}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                {/* MESSAGE WORDING */}
                <div className="klh-form-section">
                  <div className="klh-form-section-head">
                    <h5 className="klh-form-section-title">
                      <span className="klh-form-section-icon bg-primary-subtle text-primary">
                        <i className="bi bi-chat-quote"></i>
                      </span>
                      <span>{t("weddingBuilder.sections.wording")}</span>
                    </h5>
                  </div>

                  <div className="klh-field-stack">
                    <div>
                      <label className="form-label">
                        {t("weddingBuilder.fields.inviteBodyKh")}
                      </label>
                      <textarea
                        className="form-control"
                        rows="3"
                        name="inviteBodyKh"
                        value={wedding.inviteBodyKh}
                        onChange={handleChange}
                      ></textarea>
                    </div>

                    <div>
                      <label className="form-label">
                        {t("weddingBuilder.fields.inviteBodyEn")}
                      </label>
                      <textarea
                        className="form-control"
                        rows="2"
                        name="inviteBodyEn"
                        value={wedding.inviteBodyEn}
                        onChange={handleChange}
                      ></textarea>
                    </div>

                    <div>
                      <label className="form-label">
                        {t("weddingBuilder.fields.thankNoteKh")}
                      </label>
                      <textarea
                        className="form-control"
                        rows="2"
                        name="thankNoteKh"
                        value={wedding.thankNoteKh}
                        onChange={handleChange}
                      ></textarea>
                    </div>

                    <div>
                      <label className="form-label">
                        {t("weddingBuilder.fields.backBlessingKh")}
                      </label>
                      <textarea
                        className="form-control"
                        rows="2"
                        name="backBlessingKh"
                        value={wedding.backBlessingKh}
                        onChange={handleChange}
                      ></textarea>
                    </div>

                    <div>
                      <label className="form-label">
                        {t("weddingBuilder.fields.closingNoteKh")}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="closingNoteKh"
                        value={wedding.closingNoteKh}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* =========================
              RIGHT - STICKY PREVIEW
          ========================= */}
          <div className="col-lg-7 col-xl-7 order-1 order-lg-2 klh-sticky-preview-col">
            <div className="wed-preview-wrapper" ref={previewContainerRef}>
              <div className="wed-preview-toolbar d-flex justify-content-between align-items-center flex-wrap gap-2 gap-md-3 mb-3 mb-lg-4 p-3 p-md-4 bg-white rounded-4 border">
                <div>
                  <h5 className="fw-bold mb-0">
                    {t("weddingBuilder.preview.title")}
                  </h5>
                  <small className="text-secondary">
                    {t("weddingBuilder.preview.live")} • #{activeTheme.number}{" "}
                    {t(activeTheme.nameKey)} • {t(activeViewMeta.labelKey)}
                  </small>
                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap">
                  {/* View Switcher */}
                  <div className="btn-group btn-group-sm" role="group">
                    {WEDDING_VIEWS.map((view) => (
                      <button
                        key={view.id}
                        type="button"
                        className={`btn ${
                          cardView === view.id
                            ? "btn-primary"
                            : "btn-outline-secondary"
                        }`}
                        onClick={() => setCardView(view.id)}
                      >
                        {t(view.labelKey)}
                      </button>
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
                <WeddingPreviewPaper
                  wedding={wedding}
                  themeId={themeId}
                  cardView={cardView}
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
        onPrint={printWedding}
        exportingFormat={exportingFormat}
        exportError={exportError}
        completeness={completeness}
        title={t("ui.exportModal.weddingTitle")}
        previewNode={
          <WeddingPreviewPaper
            wedding={wedding}
            themeId={themeId}
            cardView={cardView}
          />
        }
        t={t}
      />
    </main>
  );
}

export default WeddingBuilder;
