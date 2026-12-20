import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";
import { TOOLS_CATALOG } from "../data/toolsCatalog";

function Navbar({ onOpenSearch }) {
  const { language, changeLanguage, t } = useLanguage();
  const location = useLocation();
  const navRef = useRef(null);

  const [scrolled, setScrolled] = useState(false);
  const [navMenu, setNavMenu] = useState({
    mobile: false,
    dropdown: null,
    pathname: location.pathname,
  });

  const isCurrentPath = navMenu.pathname === location.pathname;
  const mobileOpen = isCurrentPath ? navMenu.mobile : false;
  const activeDropdown = isCurrentPath ? navMenu.dropdown : null;
  const toolsOpen = activeDropdown === "tools";
  const langOpen = activeDropdown === "lang";

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 14);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setNavMenu((prev) => ({
          ...prev,
          mobile: false,
          dropdown: null,
        }));
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setNavMenu((prev) => ({
          ...prev,
          mobile: false,
          dropdown: null,
        }));
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside, { passive: true });
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function closeAllMenus() {
    setNavMenu({
      mobile: false,
      dropdown: null,
      pathname: location.pathname,
    });
  }

  function handleSelectLanguage(nextLang) {
    changeLanguage(nextLang);
    closeAllMenus();
  }

  return (
    <nav
      ref={navRef}
      className={`navbar navbar-expand-xl sticky-top klh-navbar ${
        scrolled ? "is-scrolled" : ""
      }`}
    >
      <div
        className="container-fluid px-3 px-xxl-5"
        style={{ maxWidth: "1360px" }}
      >
        <Link
          className="navbar-brand fw-bold d-flex align-items-center gap-2"
          to="/"
          onClick={closeAllMenus}
        >
          <img
            src={`${import.meta.env.BASE_URL}logo.svg`}
            alt="Khmer Life Helper"
            width="36"
            height="36"
            className="brand-logo"
          />
          <span className="brand-text">Khmer Life Helper</span>
        </Link>

        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          aria-controls="navbarMenu"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation"
          onClick={() => {
            setNavMenu({
              mobile: !mobileOpen,
              dropdown: null,
              pathname: location.pathname,
            });
          }}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div
          className={`collapse navbar-collapse ${mobileOpen ? "show" : ""}`}
          id="navbarMenu"
        >
          <ul className="navbar-nav ms-auto align-items-xl-center gap-xl-1">
            <li className="nav-item">
              <NavLink
                className="nav-link"
                to="/"
                end
                onClick={closeAllMenus}
              >
                <i className="bi bi-house"></i>
                <span>{t("navbar.home")}</span>
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                className="nav-link"
                to="/student"
                onClick={closeAllMenus}
              >
                <i className="bi bi-mortarboard"></i>
                <span>{t("navbar.student")}</span>
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                className="nav-link"
                to="/career"
                onClick={closeAllMenus}
              >
                <i className="bi bi-briefcase"></i>
                <span>{t("navbar.career")}</span>
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                className="nav-link"
                to="/life"
                onClick={closeAllMenus}
              >
                <i className="bi bi-heart"></i>
                <span>{t("navbar.life")}</span>
              </NavLink>
            </li>

            <li className="nav-item dropdown">
              <button
                className={`nav-link dropdown-toggle border-0 bg-transparent ${
                  toolsOpen ? "show" : ""
                }`}
                type="button"
                aria-expanded={toolsOpen}
                aria-haspopup="true"
                onClick={() => {
                  setNavMenu((prev) => ({
                    mobile:
                      prev.pathname === location.pathname ? prev.mobile : false,
                    dropdown: toolsOpen ? null : "tools",
                    pathname: location.pathname,
                  }));
                }}
              >
                <i className="bi bi-grid"></i>
                <span>{t("ui.nav.tools")}</span>
              </button>

              <ul
                className={`dropdown-menu dropdown-menu-end klh-tools-dropdown ${
                  toolsOpen ? "show" : ""
                }`}
              >
                {TOOLS_CATALOG.map((tool) => (
                  <li key={tool.id}>
                    <Link
                      className={`dropdown-item ${
                        location.pathname === tool.to ? "active" : ""
                      }`}
                      to={tool.to}
                      onClick={closeAllMenus}
                    >
                      <span
                        className={`d-inline-flex align-items-center justify-content-center rounded-2 bg-${tool.color}-subtle text-${tool.color}`}
                        style={{ width: "30px", height: "30px", flexShrink: 0 }}
                      >
                        <i className={`bi ${tool.icon}`}></i>
                      </span>
                      <span className="small">{t(tool.titleKey)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>

            <li className="nav-item">
              <NavLink
                className="nav-link"
                to="/next-step"
                onClick={closeAllMenus}
              >
                <i className="bi bi-compass"></i>
                <span>{t("navbar.nextStep")}</span>
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                className="nav-link"
                to="/dashboard"
                onClick={closeAllMenus}
              >
                <i className="bi bi-speedometer2"></i>
                <span>{t("navbar.dashboard")}</span>
              </NavLink>
            </li>

            {onOpenSearch && (
              <li className="nav-item ms-xl-1">
                <button
                  type="button"
                  className="klh-search-trigger"
                  onClick={() => {
                    closeAllMenus();
                    onOpenSearch();
                  }}
                  aria-label={t("ui.search.title")}
                >
                  <i className="bi bi-search"></i>
                  <span className="d-xl-none">{t("ui.nav.search")}</span>
                  <kbd className="d-none d-xxl-inline">Ctrl K</kbd>
                </button>
              </li>
            )}

            {/* Language Switcher */}
            <li className="nav-item dropdown ms-xl-1">
              <button
                className={`btn klh-lang-btn dropdown-toggle ${
                  langOpen ? "show" : ""
                }`}
                type="button"
                aria-expanded={langOpen}
                aria-haspopup="true"
                onClick={() => {
                  setNavMenu((prev) => ({
                    mobile:
                      prev.pathname === location.pathname ? prev.mobile : false,
                    dropdown: langOpen ? null : "lang",
                    pathname: location.pathname,
                  }));
                }}
              >
                <i className="bi bi-translate me-1 text-primary"></i>
                {language === "en" ? "EN" : "ខ្មែរ"}
              </button>

              <ul
                className={`dropdown-menu dropdown-menu-end ${
                  langOpen ? "show" : ""
                }`}
              >
                <li>
                  <button
                    type="button"
                    className={`dropdown-item ${
                      language === "en" ? "active" : ""
                    }`}
                    onClick={() => handleSelectLanguage("en")}
                  >
                    🇬🇧 English
                  </button>
                </li>

                <li>
                  <button
                    type="button"
                    className={`dropdown-item ${
                      language === "kh" ? "active" : ""
                    }`}
                    onClick={() => handleSelectLanguage("kh")}
                  >
                    🇰🇭 ខ្មែរ
                  </button>
                </li>
              </ul>
            </li>

            <li className="nav-item ms-xl-1">
              <Link
                to="/next-step"
                className="btn klh-nav-cta"
                onClick={closeAllMenus}
              >
                {t("navbar.getStarted")}
                <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
