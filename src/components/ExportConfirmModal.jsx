import { useEffect, useState } from "react";

function ExportConfirmModal({
  isOpen,
  onClose,
  format,
  onFormatChange,
  fileName,
  onFileNameChange,
  onConfirmExport,
  onPrint,
  exportingFormat,
  exportError,
  completeness,
  title,
  previewNode,
  t,
}) {
  const [readyFile, setReadyFile] = useState(null);
  const [shareNote, setShareNote] = useState("");

  useEffect(() => {
    const objectUrl = readyFile?.objectUrl;
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [readyFile]);

  const handleCloseModal = () => {
    setReadyFile(null);
    setShareNote("");
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !exportingFormat) {
        setReadyFile(null);
        setShareNote("");
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, exportingFormat, onClose]);

  if (!isOpen) return null;

  const isExporting = Boolean(exportingFormat);
  const activeFormat = format === "jpg" ? "jpg" : "pdf";

  async function handleConfirmClick() {
    setShareNote("");
    const result = await onConfirmExport(activeFormat);
    if (result?.isIOS) {
      setReadyFile(result);
    }
  }

  async function handleIOSShare() {
    if (!readyFile) return;
    setShareNote("");

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        const shareData = { title: readyFile.fileName };
        const canShareFile =
          readyFile.file &&
          (!navigator.canShare || navigator.canShare({ files: [readyFile.file] }));

        if (canShareFile) {
          await navigator.share({
            ...shareData,
            files: [readyFile.file],
          });
          return;
        }
      }
    } catch (error) {
      if (error?.name === "AbortError") {
        return;
      }
    }

    if (readyFile.objectUrl) {
      window.open(readyFile.objectUrl, "_blank", "noopener,noreferrer");
    } else {
      setShareNote(t("ui.exportModal.iosHoldNote"));
    }
  }

  return (
    <div
      className="klh-export-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(event) => {
        if (event.target === event.currentTarget && !isExporting) {
          handleCloseModal();
        }
      }}
    >
      <div className="klh-export-modal">
        {/* Header */}
        <div className="klh-export-modal-header">
          <div className="d-flex align-items-center gap-3 min-width-0">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3 bg-primary-subtle text-primary flex-shrink-0"
              style={{ width: "42px", height: "42px", fontSize: "1.2rem" }}
            >
              <i className="bi bi-file-earmark-check"></i>
            </span>
            <div className="min-width-0">
              <h5 className="fw-bold mb-0 text-truncate">{title}</h5>
              <small className="text-secondary d-block">
                {t("ui.exportModal.subtitle")}
              </small>
            </div>
          </div>

          <button
            type="button"
            className="btn-close"
            aria-label={t("common.close")}
            disabled={isExporting}
            onClick={handleCloseModal}
          />
        </div>

        {/* Scrollable Body */}
        <div className="klh-export-modal-body">
          {/* Confirmation & Options Strip */}
          <div className="klh-export-options-card mb-3">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-2">
                  <i className="bi bi-shield-check me-1"></i>
                  {t("ui.exportModal.confirmBadge")}
                </span>
                <span
                  className={`badge rounded-pill px-3 py-2 ${
                    completeness >= 75
                      ? "bg-success-subtle text-success"
                      : "bg-warning-subtle text-warning-emphasis"
                  }`}
                >
                  {completeness}% {t("common.progress")}
                </span>
              </div>

              <div className="klh-lang-switch" role="group">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => {
                    setReadyFile(null);
                    setShareNote("");
                    onFormatChange("pdf");
                  }}
                  className={`klh-lang-pill ${
                    activeFormat === "pdf" ? "is-active" : ""
                  }`}
                >
                  <i className="bi bi-file-earmark-pdf me-1 text-primary"></i>
                  PDF
                </button>
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => {
                    setReadyFile(null);
                    setShareNote("");
                    onFormatChange("jpg");
                  }}
                  className={`klh-lang-pill ${
                    activeFormat === "jpg" ? "is-active" : ""
                  }`}
                >
                  <i className="bi bi-file-earmark-image me-1 text-success"></i>
                  JPG
                </button>
              </div>
            </div>

            <div className="row g-2 align-items-center">
              <div className="col-sm-auto">
                <label className="form-label mb-0 small fw-semibold">
                  {t("ui.exportModal.fileName")}
                </label>
              </div>
              <div className="col">
                <div className="input-group input-group-sm">
                  <input
                    type="text"
                    className="form-control"
                    value={fileName}
                    disabled={isExporting}
                    onChange={(event) => {
                      setReadyFile(null);
                      onFileNameChange(event.target.value);
                    }}
                    placeholder="document"
                  />
                  <span className="input-group-text fw-semibold text-secondary">
                    .{activeFormat}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {exportError && (
            <div className="alert alert-danger py-2 px-3 small mb-3" role="alert">
              <i className="bi bi-exclamation-triangle me-2"></i>
              {exportError}
            </div>
          )}

          {/* iPhone / iPad Ready Save & Share Card */}
          {readyFile && (
            <div className="klh-ios-ready-card mb-3">
              <div className="d-flex align-items-start gap-2 mb-2">
                <i className="bi bi-check-circle-fill text-success fs-5 mt-1"></i>
                <div>
                  <div className="fw-bold text-dark">
                    {t("ui.exportModal.iosReadyTitle")}
                  </div>
                  <small className="text-secondary d-block">
                    {readyFile.format === "jpg"
                      ? t("ui.exportModal.iosJpgTip")
                      : t("ui.exportModal.iosPdfTip")}
                  </small>
                </div>
              </div>

              <div className="d-flex flex-wrap gap-2 mt-3">
                <button
                  type="button"
                  className="btn btn-primary btn-sm px-3 fw-semibold"
                  onClick={handleIOSShare}
                >
                  <i className="bi bi-share me-2"></i>
                  {t("ui.exportModal.iosShareBtn")}
                </button>

                {readyFile.objectUrl && (
                  <a
                    href={readyFile.objectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={readyFile.fileName}
                    className="btn btn-outline-primary btn-sm px-3 fw-semibold"
                  >
                    <i className="bi bi-box-arrow-up-right me-2"></i>
                    {t("ui.exportModal.iosOpenBtn")}
                  </a>
                )}
              </div>

              {shareNote && (
                <div className="small text-primary fw-semibold mt-2">
                  {shareNote}
                </div>
              )}

              {readyFile.format === "jpg" && readyFile.previewDataUrl && (
                <div className="klh-ios-img-wrap mt-3">
                  <img
                    src={readyFile.previewDataUrl}
                    alt={readyFile.fileName}
                    className="klh-ios-export-img"
                  />
                  <small className="text-secondary d-block text-center mt-2">
                    {t("ui.exportModal.iosHoldNote")}
                  </small>
                </div>
              )}
            </div>
          )}

          {/* Formatted Document Preview */}
          <div className="klh-export-preview-stage">
            <div className="d-flex align-items-center justify-content-between mb-2 px-1">
              <small className="fw-semibold text-secondary">
                <i className="bi bi-eye me-1 text-primary"></i>
                {t("ui.exportModal.previewLabel")}
              </small>
              <small className="text-secondary">
                {activeFormat.toUpperCase()} • A4
              </small>
            </div>
            {previewNode}
          </div>
        </div>

        {/* Footer */}
        <div className="klh-export-modal-footer">
          <button
            type="button"
            className="btn btn-outline-secondary d-inline-flex align-items-center"
            disabled={isExporting}
            onClick={() => {
              setReadyFile(null);
              onPrint();
            }}
          >
            <i className="bi bi-printer me-2"></i>
            {t("ui.export.print")}
          </button>

          <div className="d-flex align-items-center gap-2 ms-auto flex-wrap">
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={isExporting}
              onClick={handleCloseModal}
            >
              {t("common.cancel")}
            </button>

            <button
              type="button"
              disabled={isExporting}
              className={`btn ${
                activeFormat === "jpg" ? "btn-success" : "btn-primary"
              } px-4`}
              onClick={handleConfirmClick}
            >
              {isExporting ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    aria-hidden="true"
                  ></span>
                  {t("ui.export.exporting")}
                </>
              ) : (
                <>
                  <i
                    className={`bi ${
                      activeFormat === "jpg"
                        ? "bi-file-earmark-image"
                        : "bi-file-earmark-pdf"
                    } me-2`}
                  ></i>
                  {readyFile
                    ? t("ui.exportModal.regenerate")
                    : activeFormat === "jpg"
                      ? t("ui.exportModal.confirmJpg")
                      : t("ui.exportModal.confirmPdf")}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ExportConfirmModal;
