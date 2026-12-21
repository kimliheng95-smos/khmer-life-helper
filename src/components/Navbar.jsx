import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";

function Navbar() {
  const { language, changeLanguage, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 14);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`navbar sticky-top klh-navbar ${
        scrolled ? "is-scrolled" : ""
      }`}
    >
      <div className="klh-container d-flex align-items-center justify-content-between gap-4 klh-navbar-inner">
        <Link
          className="navbar-brand fw-bold d-flex align-items-center gap-2 mb-0"
          to="/"
        >
          <img
            src={`${import.meta.env.BASE_URL}logo.svg`}
            alt="Khmer Life Helper"
            width="34"
            height="34"
            className="brand-logo"
          />
          <span className="brand-text">Khmer Life Helper</span>
        </Link>

        <div className="klh-section-tabs" role="navigation" aria-label="Main">
          <NavLink to="/" end className="klh-section-tab">
            <i className="bi bi-file-earmark-person"></i>
            <span>{t("navbar.cvBuilder")}</span>
          </NavLink>

          <NavLink to="/certificate" className="klh-section-tab">
            <i className="bi bi-award"></i>
            <span>{t("navbar.certificateBuilder")}</span>
          </NavLink>

          <NavLink to="/wedding" className="klh-section-tab">
            <i className="bi bi-envelope-heart"></i>
            <span>{t("navbar.weddingBuilder")}</span>
          </NavLink>
        </div>

        <div
          className="klh-lang-switch"
          role="group"
          aria-label={t("navbar.language")}
        >
          <span className="ps-2 pe-1 text-white-50 d-none d-sm-inline-flex align-items-center">
            <i className="bi bi-translate" aria-hidden="true"></i>
          </span>
          <button
            type="button"
            onClick={() => changeLanguage("en")}
            className={`klh-lang-pill ${language === "en" ? "is-active" : ""}`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => changeLanguage("kh")}
            className={`klh-lang-pill ${language === "kh" ? "is-active" : ""}`}
          >
            ខ្មែរ
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
