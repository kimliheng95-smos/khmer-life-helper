import { useEffect, useRef, useState } from "react";
import { CERTIFICATE_ACCENTS } from "../data/certificateTemplates";
import "../styles/certificateTemplates.css";

const KHMER_REGEX = /[\u1780-\u17FF\u19E0-\u19FF]/;

function khmerLang(value) {
  return KHMER_REGEX.test(String(value || "")) ? "km" : undefined;
}

function CornerFlourish({ className, stroke }) {
  return (
    <svg
      className={`cert-corner ${className}`}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 58V14C4 8.477 8.477 4 14 4H58"
        stroke={stroke}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M12 46V18C12 14.686 14.686 12 18 12H46"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <circle cx="14" cy="14" r="3.5" fill={stroke} />
    </svg>
  );
}

function OfficialSeal({ text, primary, accent }) {
  const label = (text || "OFFICIAL SEAL").trim().slice(0, 16).toUpperCase();
  return (
    <svg
      className="cert-seal-svg"
      viewBox="0 0 120 120"
      role="img"
      aria-label={label}
    >
      <circle
        cx="60"
        cy="60"
        r="52"
        fill={accent}
        fillOpacity="0.12"
        stroke={accent}
        strokeWidth="2.5"
        strokeDasharray="5 3"
      />
      <circle
        cx="60"
        cy="60"
        r="43"
        fill="none"
        stroke={primary}
        strokeWidth="2"
      />
      <circle
        cx="60"
        cy="60"
        r="34"
        fill={primary}
        fillOpacity="0.06"
        stroke={accent}
        strokeWidth="1.2"
      />
      <path
        d="M60 22L63.5 29.5L71.5 30.5L65.7 36.2L67.1 44.2L60 40.3L52.9 44.2L54.3 36.2L48.5 30.5L56.5 29.5L60 22Z"
        fill={accent}
      />
      <text
        x="60"
        y="65"
        textAnchor="middle"
        fill={primary}
        fontSize="10"
        fontWeight="800"
        letterSpacing="0.8"
      >
        {label}
      </text>
      <text
        x="60"
        y="80"
        textAnchor="middle"
        fill={accent}
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="1.2"
      >
        ★ VERIFIED ★
      </text>
    </svg>
  );
}

function CertificatePreviewPaper({
  cert,
  template,
  accent,
  orientation,
  t,
}) {
  const frameRef = useRef(null);
  const [scale, setScale] = useState(0.65);

  const isLandscape = orientation !== "portrait";
  const baseWidth = isLandscape ? 1122 : 794;
  const baseHeight = isLandscape ? 794 : 1122;

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;

    const updateScale = () => {
      const available = frame.clientWidth;
      if (!available) return;
      setScale(Math.min(1, available / baseWidth));
    };

    updateScale();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateScale);
      return () => window.removeEventListener("resize", updateScale);
    }

    const observer = new ResizeObserver(updateScale);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [baseWidth]);

  const accentTheme =
    CERTIFICATE_ACCENTS.find((a) => a.id === accent) || CERTIFICATE_ACCENTS[0];

  const showCorners =
    template === "royal-gold" ||
    template === "emerald-academic" ||
    template === "khmer-formal";

  const hasSecondSignatory = Boolean(
    cert.signatory2Name?.trim() || cert.signatory2Role?.trim(),
  );

  return (
    <div
      ref={frameRef}
      className={`cert-paper-frame ${isLandscape ? "is-landscape" : "is-portrait"}`}
      style={{
        height: `${Math.round(baseHeight * scale)}px`,
        "--cert-fit-scale": scale,
      }}
    >
      <div
        className="cert-paper-scaler"
        style={{
          width: `${baseWidth}px`,
          height: `${baseHeight}px`,
          transform: `scale(${scale})`,
        }}
      >
        <div
          className={`cert-paper cert-tpl-${template} ${
            isLandscape ? "is-landscape" : "is-portrait"
          }`}
          style={{
            "--cert-primary": accentTheme.primary,
            "--cert-accent": accentTheme.accent,
            "--cert-soft": accentTheme.soft,
          }}
        >
          {template === "executive-navy" && (
            <>
              <div className="cert-exec-band" aria-hidden="true" />
              <div className="cert-exec-gold-stripe" aria-hidden="true" />
            </>
          )}

          <div className="cert-frame-outer">
            {template === "creative-ribbon" && (
              <>
                <div className="cert-ribbon-corner" aria-hidden="true" />
                <div className="cert-ribbon-corner-bl" aria-hidden="true" />
              </>
            )}

            {showCorners && (
              <>
                <CornerFlourish
                  className="cert-corner-tl"
                  stroke={accentTheme.accent}
                />
                <CornerFlourish
                  className="cert-corner-tr"
                  stroke={accentTheme.accent}
                />
                <CornerFlourish
                  className="cert-corner-bl"
                  stroke={accentTheme.accent}
                />
                <CornerFlourish
                  className="cert-corner-br"
                  stroke={accentTheme.accent}
                />
              </>
            )}

            {/* HEADER */}
            <header className="cert-header">
              <div className="cert-org-row">
                {cert.logo && (
                  <img
                    src={cert.logo}
                    alt={cert.organizationName || "Organization Logo"}
                    className="cert-logo-img"
                  />
                )}
                <div>
                  <div
                    className="cert-org-name"
                    lang={khmerLang(cert.organizationName)}
                  >
                    {cert.organizationName ||
                      t("certificateBuilder.preview.orgFallback")}
                  </div>
                  {cert.organizationSub && (
                    <div
                      className="cert-org-sub"
                      lang={khmerLang(cert.organizationSub)}
                    >
                      {cert.organizationSub}
                    </div>
                  )}
                </div>
              </div>

              <h1 className="cert-title" lang={khmerLang(cert.title)}>
                {cert.title || t("certificateBuilder.preview.titleFallback")}
              </h1>

              <div className="cert-title-divider" aria-hidden="true">
                <span></span>
                <i className="bi bi-award-fill"></i>
                <span></span>
              </div>
            </header>

            {/* MAIN CONTENT */}
            <section className="cert-body">
              <p className="cert-subtitle" lang={khmerLang(cert.subtitle)}>
                {cert.subtitle || t("certificateBuilder.preview.subtitleFallback")}
              </p>

              <div
                className="cert-recipient"
                lang={khmerLang(cert.recipientName)}
              >
                {cert.recipientName ||
                  t("certificateBuilder.preview.recipientFallback")}
              </div>

              {(cert.courseTitle || !cert.description) && (
                <h2 className="cert-course" lang={khmerLang(cert.courseTitle)}>
                  {cert.courseTitle ||
                    t("certificateBuilder.preview.courseFallback")}
                </h2>
              )}

              {cert.description && (
                <p
                  className="cert-description"
                  lang={khmerLang(cert.description)}
                >
                  {cert.description}
                </p>
              )}

              {cert.distinction && (
                <div
                  className="cert-distinction-pill"
                  lang={khmerLang(cert.distinction)}
                >
                  <i className="bi bi-patch-check-fill"></i>
                  <span>{cert.distinction}</span>
                </div>
              )}
            </section>

            {/* SIGNATURES & METADATA */}
            <div>
              <footer className="cert-footer">
                <div className="cert-sign-block">
                  <div className="cert-sign-line"></div>
                  <div
                    className="cert-sign-name"
                    lang={khmerLang(cert.signatory1Name)}
                  >
                    {cert.signatory1Name ||
                      t("certificateBuilder.preview.signatoryFallback")}
                  </div>
                  <div
                    className="cert-sign-role"
                    lang={khmerLang(cert.signatory1Role)}
                  >
                    {cert.signatory1Role ||
                      t("certificateBuilder.preview.roleFallback")}
                  </div>
                </div>

                <div className="cert-center-seal">
                  <OfficialSeal
                    text={cert.sealText}
                    primary={accentTheme.primary}
                    accent={accentTheme.accent}
                  />
                </div>

                <div className="cert-sign-block">
                  {hasSecondSignatory ? (
                    <>
                      <div className="cert-sign-line"></div>
                      <div
                        className="cert-sign-name"
                        lang={khmerLang(cert.signatory2Name)}
                      >
                        {cert.signatory2Name}
                      </div>
                      <div
                        className="cert-sign-role"
                        lang={khmerLang(cert.signatory2Role)}
                      >
                        {cert.signatory2Role}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="cert-sign-line"></div>
                      <div
                        className="cert-sign-name"
                        lang={khmerLang(cert.issueDate)}
                      >
                        {cert.issueDate ||
                          t("certificateBuilder.preview.dateFallback")}
                      </div>
                      <div className="cert-sign-role">
                        {t("certificateBuilder.fields.issueDate")}
                      </div>
                    </>
                  )}
                </div>
              </footer>

              <div className="cert-meta-bar">
                <span lang={khmerLang(cert.issueDate)}>
                  <strong>{t("certificateBuilder.fields.issueDate")}:</strong>{" "}
                  {cert.issueDate ||
                    t("certificateBuilder.preview.dateFallback")}
                </span>

                {cert.location && (
                  <span lang={khmerLang(cert.location)}>
                    <i className="bi bi-geo-alt me-1"></i>
                    {cert.location}
                  </span>
                )}

                {cert.certificateId && (
                  <span>
                    <strong>ID:</strong> {cert.certificateId}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CertificatePreviewPaper;
