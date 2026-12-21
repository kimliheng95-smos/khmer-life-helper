import { Link } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";

function Footer() {
  const { language, changeLanguage, t } = useLanguage();

  return (
    <footer className="footer">
      <div className="klh-container py-5">
        <div className="row g-4 g-lg-5 justify-content-between align-items-start">
          <div className="col-lg-5">
            <h5 className="fw-bold d-flex align-items-center gap-2 text-white">
              <img
                src={`${import.meta.env.BASE_URL}logo.svg`}
                alt="Khmer Life Helper"
                width="32"
                height="32"
                className="brand-logo"
              />
              <span>Khmer Life Helper</span>
            </h5>

            <p className="text-white mt-3 mb-1 fw-semibold">
              {t("footer.tagline")}
            </p>

            <p className="text-secondary small mb-4">
              {t("footer.description")}
            </p>

            <div className="d-inline-flex align-items-center gap-3 p-2 pe-3 rounded-4 footer-author-card">
              <img
                src={`${import.meta.env.BASE_URL}author.jpg`}
                alt="Kim Liheng"
                width="42"
                height="42"
                className="rounded-circle"
                style={{ objectFit: "cover" }}
              />
              <div>
                <div className="fw-semibold small text-white">Kim Liheng</div>
                <div className="text-secondary" style={{ fontSize: "0.75rem" }}>
                  {t("ui.footer.creatorRole")}
                </div>
              </div>
            </div>
          </div>

          <div className="col-6 col-md-4 col-lg-3">
            <h6 className="fw-bold text-white">{t("footer.tools")}</h6>
            <ul className="footer-links">
              <li>
                <Link to="/">
                  <i className="bi bi-file-earmark-person text-info"></i>
                  <span>{t("navbar.cvBuilder")}</span>
                </Link>
              </li>
              <li>
                <Link to="/certificate">
                  <i className="bi bi-award text-warning"></i>
                  <span>{t("navbar.certificateBuilder")}</span>
                </Link>
              </li>
              <li>
                <Link to="/wedding">
                  <i className="bi bi-envelope-heart text-danger"></i>
                  <span>{t("navbar.weddingBuilder")}</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-6 col-md-4 col-lg-3 d-flex flex-column align-items-md-end">
            <h6 className="fw-bold text-white">{t("footer.followUs")}</h6>

            <div className="d-flex gap-2 mt-2 mb-4">
              <a
                href="https://www.facebook.com/KimLiheng.77/?_rdc=6&_rdr#"
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon"
                aria-label="Facebook"
              >
                <i className="bi bi-facebook"></i>
              </a>

              <a
                href="https://t.me/HENG77777"
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon"
                aria-label="Telegram"
              >
                <i className="bi bi-telegram"></i>
              </a>

              <a
                href="https://www.tiktok.com/@hengg899?_r=1&_t=ZS-9A1HcAsdsLh"
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon"
                aria-label="TikTok"
              >
                <i className="bi bi-tiktok"></i>
              </a>
            </div>

            <div className="klh-lang-switch">
              <button
                type="button"
                onClick={() => changeLanguage("en")}
                className={`klh-lang-pill ${
                  language === "en" ? "is-active" : ""
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => changeLanguage("kh")}
                className={`klh-lang-pill ${
                  language === "kh" ? "is-active" : ""
                }`}
              >
                ខ្មែរ
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="klh-container d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3">
          <small>{t("footer.copyright")}</small>
          <small className="text-secondary">
            🇰🇭 {t("ui.footer.madeWithPurpose")}
          </small>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
