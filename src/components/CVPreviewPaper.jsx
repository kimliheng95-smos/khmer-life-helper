const KHMER_REGEX = /[\u1780-\u17FF\u19E0-\u19FF]/;

function khmerLang(value) {
  return KHMER_REGEX.test(String(value || "")) ? "km" : undefined;
}

function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function parseLevelItem(raw, index) {
  const text = String(raw || "").trim();
  const pctMatch = text.match(/(?:[-:|(\s]+)(\d{1,3})\s*%\)?$/);
  if (pctMatch) {
    const pct = Math.max(15, Math.min(100, Number(pctMatch[1])));
    const label = text.slice(0, pctMatch.index).trim() || text;
    return {
      label,
      percent: pct,
      dots: Math.max(1, Math.min(5, Math.round((pct / 100) * 5))),
    };
  }

  const dotMatch = text.match(/(?:[-:|(\s]+)([1-5])\s*\/\s*5\)?$/);
  if (dotMatch) {
    const dots = Number(dotMatch[1]);
    const label = text.slice(0, dotMatch.index).trim() || text;
    return { label, percent: dots * 20, dots };
  }

  const defaultsPct = [92, 86, 80, 88, 76, 84, 78, 82];
  const pct = defaultsPct[index % defaultsPct.length];
  return {
    label: text,
    percent: pct,
    dots: index % 4 === 2 ? 3 : index % 2 === 0 ? 5 : 4,
  };
}

function splitParagraphs(text) {
  return String(text || "")
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function splitBullets(text) {
  return String(text || "")
    .split(/\r?\n+/)
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

function filterValidEducation(education = []) {
  return education.filter((item) => item && (item.school || item.degree));
}

function filterValidExperience(experience = []) {
  return experience.filter((item) => item && (item.company || item.position));
}

function filterValidProjects(projects = []) {
  return projects.filter((item) => item && (item.name || item.description));
}

function filterValidReferences(references = []) {
  return references.filter(
    (item) => item && (item.name || item.role || item.phone || item.email),
  );
}

function filterNonEmptyStrings(arr = []) {
  return arr.filter((item) => String(item || "").trim() !== "");
}

function hasPersonalInfo(info) {
  if (!info || typeof info !== "object") return false;
  return Boolean(
    info.gender || info.dob || info.maritalStatus || info.nationality || info.pob,
  );
}

function CvAvatar({ photo, name, className = "" }) {
  const initials = getInitials(name);
  if (photo) {
    return (
      <div className={`cv-avatar-frame ${className}`}>
        <img src={photo} alt={name || "Profile"} className="cv-avatar-img" />
      </div>
    );
  }
  return (
    <div className={`cv-avatar-frame cv-avatar-empty ${className}`}>
      {initials ? (
        <span className="cv-avatar-initials">{initials}</span>
      ) : (
        <i className="bi bi-person-fill" aria-hidden="true"></i>
      )}
    </div>
  );
}

function ExperienceDescription({ text, className = "" }) {
  const lines = splitBullets(text);
  const lang = khmerLang(text);
  if (lines.length === 0) return null;
  if (lines.length === 1) {
    return (
      <p lang={lang} className={`cv-desc-single ${className}`}>
        {lines[0]}
      </p>
    );
  }
  return (
    <ul lang={lang} className={`cv-bullet-list ${className}`}>
      {lines.map((line, idx) => (
        <li key={idx}>{line}</li>
      ))}
    </ul>
  );
}

function CVPreviewPaper({ cv, template, accent, t }) {
  const displayName = cv.fullName || t("cvBuilder.preview.yourName");
  const displayTitle = cv.jobTitle || t("cvBuilder.preview.professionalTitle");
  const eduList = filterValidEducation(cv.education);
  const expList = filterValidExperience(cv.experience);
  const projList = filterValidProjects(cv.projects);
  const refList = filterValidReferences(cv.references);
  const skillList = filterNonEmptyStrings(cv.skills);
  const langList = filterNonEmptyStrings(cv.languages);
  const showPersonalInfo = hasPersonalInfo(cv.personalInfo);

  const contactEntries = [
    cv.phone ? { icon: "bi-telephone-fill", value: cv.phone, labelKey: "phone" } : null,
    cv.email ? { icon: "bi-envelope-fill", value: cv.email, labelKey: "email" } : null,
    cv.location ? { icon: "bi-geo-alt-fill", value: cv.location, labelKey: "location" } : null,
    cv.website ? { icon: "bi-globe2", value: cv.website, labelKey: "website" } : null,
  ].filter(Boolean);

  /* =====================================================
     TEMPLATE 1: NAVY & GOLD TIMELINE (Style 01)
  ===================================================== */
  if (template === "navy-gold") {
    return (
      <div className="cv-paper cv-tpl cv-tpl-navy-gold" data-template="navy-gold">
        <div className="cv-ng-deco-tr" aria-hidden="true">
          <span className="deco-navy"></span>
          <span className="deco-gold"></span>
        </div>
        <div className="cv-ng-deco-bl" aria-hidden="true">
          <span className="deco-navy"></span>
          <span className="deco-gold"></span>
        </div>

        <aside className="cv-ng-sidebar">
          <div className="cv-ng-photo-wrap">
            <span className="cv-ng-crescent" aria-hidden="true"></span>
            <CvAvatar photo={cv.photo} name={cv.fullName} className="cv-ng-avatar" />
          </div>

          {cv.summary && (
            <section className="cv-ng-side-sec">
              <div className="cv-ng-badge-title">
                <span className="cv-ng-icon">
                  <i className="bi bi-person-fill"></i>
                </span>
                <h3>{t("cvBuilder.preview.sections.aboutMe")}</h3>
              </div>
              <p lang={khmerLang(cv.summary)} className="cv-ng-side-text">{cv.summary}</p>
            </section>
          )}

          {contactEntries.length > 0 && (
            <section className="cv-ng-side-sec">
              <div className="cv-ng-badge-title">
                <span className="cv-ng-icon">
                  <i className="bi bi-person-lines-fill"></i>
                </span>
                <h3>{t("cvBuilder.preview.sections.contact")}</h3>
              </div>
              <ul className="cv-ng-contact-list">
                {contactEntries.map((c, idx) => (
                  <li key={idx}>
                    <i className={`bi ${c.icon}`}></i>
                    <span>{c.value}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {skillList.length > 0 && (
            <section className="cv-ng-side-sec">
              <div className="cv-ng-badge-title">
                <span className="cv-ng-icon">
                  <i className="bi bi-gear-fill"></i>
                </span>
                <h3>{t("cvBuilder.preview.sections.skills")}</h3>
              </div>
              <ul className="cv-ng-bullet-side">
                {skillList.map((skill, idx) => (
                  <li key={idx}>{parseLevelItem(skill, idx).label}</li>
                ))}
              </ul>
            </section>
          )}

          {langList.length > 0 && (
            <section className="cv-ng-side-sec">
              <div className="cv-ng-badge-title">
                <span className="cv-ng-icon">
                  <i className="bi bi-translate"></i>
                </span>
                <h3>{t("cvBuilder.preview.sections.languages")}</h3>
              </div>
              <ul className="cv-ng-bullet-side">
                {langList.map((lang, idx) => (
                  <li key={idx}>{lang}</li>
                ))}
              </ul>
            </section>
          )}

          {showPersonalInfo && (
            <section className="cv-ng-side-sec">
              <div className="cv-ng-badge-title">
                <span className="cv-ng-icon">
                  <i className="bi bi-card-text"></i>
                </span>
                <h3>{t("cvBuilder.preview.sections.personalInfo")}</h3>
              </div>
              <div className="cv-ng-info-pairs">
                {cv.personalInfo.gender && (
                  <div>
                    <strong>{t("cvBuilder.fields.gender")}:</strong> {cv.personalInfo.gender}
                  </div>
                )}
                {cv.personalInfo.dob && (
                  <div>
                    <strong>{t("cvBuilder.fields.dob")}:</strong> {cv.personalInfo.dob}
                  </div>
                )}
                {cv.personalInfo.nationality && (
                  <div>
                    <strong>{t("cvBuilder.fields.nationality")}:</strong>{" "}
                    {cv.personalInfo.nationality}
                  </div>
                )}
              </div>
            </section>
          )}
        </aside>

        <main className="cv-ng-main">
          <header className="cv-ng-header">
            <h1 lang={khmerLang(displayName)}>{displayName}</h1>
            <p lang={khmerLang(displayTitle)} className="cv-ng-subtitle">{displayTitle}</p>
          </header>

          {cv.objective && (
            <section className="cv-ng-main-sec">
              <div className="cv-ng-badge-title">
                <span className="cv-ng-icon">
                  <i className="bi bi-bullseye"></i>
                </span>
                <h3>{t("cvBuilder.preview.sections.objective")}</h3>
              </div>
              <p lang={khmerLang(cv.objective)} className="cv-ng-main-p">{cv.objective}</p>
            </section>
          )}

          {eduList.length > 0 && (
            <section className="cv-ng-main-sec">
              <div className="cv-ng-badge-title">
                <span className="cv-ng-icon">
                  <i className="bi bi-mortarboard-fill"></i>
                </span>
                <h3>{t("cvBuilder.preview.sections.education")}</h3>
              </div>
              <div className="cv-ng-timeline">
                {eduList.map((item, idx) => (
                  <div className="cv-ng-tl-item" key={idx}>
                    {item.year && <div className="cv-ng-tl-year">({item.year})</div>}
                    <div className="cv-ng-tl-head">
                      {item.school || t("cvBuilder.preview.placeholders.school")}
                    </div>
                    <div className="cv-ng-tl-sub">
                      {item.degree || t("cvBuilder.preview.placeholders.degree")}
                    </div>
                    {item.description && <p className="cv-ng-tl-desc">{item.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {expList.length > 0 && (
            <section className="cv-ng-main-sec">
              <div className="cv-ng-badge-title">
                <span className="cv-ng-icon">
                  <i className="bi bi-briefcase-fill"></i>
                </span>
                <h3>{t("cvBuilder.preview.sections.experience")}</h3>
              </div>
              <div className="cv-ng-timeline">
                {expList.map((item, idx) => (
                  <div className="cv-ng-tl-item" key={idx}>
                    {item.duration && <div className="cv-ng-tl-year">({item.duration})</div>}
                    <div className="cv-ng-tl-head">
                      {item.position || t("cvBuilder.preview.placeholders.position")}
                    </div>
                    <div className="cv-ng-tl-sub">
                      {item.company || t("cvBuilder.preview.placeholders.company")}
                    </div>
                    <ExperienceDescription text={item.description} className="cv-ng-tl-list" />
                  </div>
                ))}
              </div>
            </section>
          )}

          {projList.length > 0 && (
            <section className="cv-ng-main-sec">
              <div className="cv-ng-badge-title">
                <span className="cv-ng-icon">
                  <i className="bi bi-folder-fill"></i>
                </span>
                <h3>{t("cvBuilder.preview.sections.projects")}</h3>
              </div>
              <div className="cv-ng-timeline">
                {projList.map((project, idx) => (
                  <div className="cv-ng-tl-item" key={idx}>
                    <div className="cv-ng-tl-head">
                      {project.name || t("cvBuilder.preview.placeholders.project")}
                    </div>
                    {project.technologies && (
                      <div className="cv-ng-tl-sub">{project.technologies}</div>
                    )}
                    {project.description && (
                      <p className="cv-ng-tl-desc">{project.description}</p>
                    )}
                    {project.link && <div className="cv-ng-tl-link">{project.link}</div>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {refList.length > 0 && (
            <section className="cv-ng-main-sec">
              <div className="cv-ng-badge-title">
                <span className="cv-ng-icon">
                  <i className="bi bi-people-fill"></i>
                </span>
                <h3>{t("cvBuilder.preview.sections.references")}</h3>
              </div>
              <div className="cv-ref-grid-2">
                {refList.map((ref, idx) => (
                  <div className="cv-ref-card" key={idx}>
                    <strong>{ref.name}</strong>
                    {ref.role && <div>{ref.role}</div>}
                    {ref.phone && <div>{ref.phone}</div>}
                    {ref.email && <div>{ref.email}</div>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    );
  }

  /* =====================================================
     TEMPLATE 2: TEAL EXECUTIVE (Style 02)
  ===================================================== */
  if (template === "teal-executive") {
    return (
      <div className="cv-paper cv-tpl cv-tpl-teal" data-template="teal-executive">
        <aside className="cv-teal-sidebar">
          <div className="cv-teal-photo-clip">
            <CvAvatar photo={cv.photo} name={cv.fullName} className="cv-teal-avatar" />
          </div>

          <div className="cv-teal-side-body">
            {contactEntries.length > 0 && (
              <section className="cv-teal-side-sec">
                <h3 className="cv-teal-side-heading">
                  <i className="bi bi-person-lines-fill"></i>
                  <span>{t("cvBuilder.preview.sections.contact")}</span>
                </h3>
                <ul className="cv-teal-contact-list">
                  {contactEntries.map((c, idx) => (
                    <li key={idx}>
                      <i className={`bi ${c.icon}`}></i>
                      <span>{c.value}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {eduList.length > 0 && (
              <section className="cv-teal-side-sec">
                <h3 className="cv-teal-side-heading">
                  <i className="bi bi-mortarboard-fill"></i>
                  <span>{t("cvBuilder.preview.sections.education")}</span>
                </h3>
                <ul className="cv-teal-amber-list">
                  {eduList.map((item, idx) => (
                    <li key={idx}>
                      <strong>{item.school || t("cvBuilder.preview.placeholders.school")}</strong>
                      {item.degree && <em>{item.degree}</em>}
                      {item.year && <small>{item.year}</small>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {skillList.length > 0 && (
              <section className="cv-teal-side-sec">
                <h3 className="cv-teal-side-heading">
                  <i className="bi bi-stars"></i>
                  <span>{t("cvBuilder.preview.sections.skills")}</span>
                </h3>
                <ul className="cv-teal-plain-list">
                  {skillList.map((skill, idx) => (
                    <li key={idx}>{parseLevelItem(skill, idx).label}</li>
                  ))}
                </ul>
              </section>
            )}

            {langList.length > 0 && (
              <section className="cv-teal-side-sec">
                <h3 className="cv-teal-side-heading">
                  <i className="bi bi-translate"></i>
                  <span>{t("cvBuilder.preview.sections.languages")}</span>
                </h3>
                <ul className="cv-teal-plain-list">
                  {langList.map((lang, idx) => (
                    <li key={idx}>{lang}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </aside>

        <main className="cv-teal-main">
          <header className="cv-teal-header">
            <h1 lang={khmerLang(displayName)}>{displayName}</h1>
            <p lang={khmerLang(displayTitle)}>{displayTitle}</p>
          </header>

          {cv.summary && (
            <section className="cv-teal-main-sec">
              <h3 className="cv-teal-main-heading">{t("cvBuilder.preview.sections.profile")}</h3>
              <p lang={khmerLang(cv.summary)} className="cv-teal-summary">{cv.summary}</p>
            </section>
          )}

          {cv.objective && (
            <section className="cv-teal-main-sec">
              <h3 className="cv-teal-main-heading">{t("cvBuilder.preview.sections.objective")}</h3>
              <p lang={khmerLang(cv.objective)} className="cv-teal-summary">{cv.objective}</p>
            </section>
          )}

          {expList.length > 0 && (
            <section className="cv-teal-main-sec">
              <h3 className="cv-teal-main-heading">
                {t("cvBuilder.preview.sections.workExperience")}
              </h3>
              <div className="cv-teal-timeline">
                {expList.map((item, idx) => (
                  <div className="cv-teal-tl-item" key={idx}>
                    <span className="cv-teal-tl-dot" aria-hidden="true"></span>
                    {item.duration && <div className="cv-teal-tl-date">{item.duration}</div>}
                    <div className="cv-teal-tl-company">
                      {item.company || t("cvBuilder.preview.placeholders.company")}
                    </div>
                    <div className="cv-teal-tl-role">
                      {item.position || t("cvBuilder.preview.placeholders.position")}
                    </div>
                    <ExperienceDescription text={item.description} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {projList.length > 0 && (
            <section className="cv-teal-main-sec">
              <h3 className="cv-teal-main-heading">{t("cvBuilder.preview.sections.projects")}</h3>
              <div className="cv-teal-timeline">
                {projList.map((project, idx) => (
                  <div className="cv-teal-tl-item" key={idx}>
                    <span className="cv-teal-tl-dot" aria-hidden="true"></span>
                    <div className="cv-teal-tl-role">
                      {project.name || t("cvBuilder.preview.placeholders.project")}
                    </div>
                    {project.technologies && (
                      <div className="cv-teal-tl-company">{project.technologies}</div>
                    )}
                    {project.description && <p className="cv-teal-summary">{project.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {refList.length > 0 && (
            <section className="cv-teal-main-sec">
              <h3 className="cv-teal-main-heading">{t("cvBuilder.preview.sections.references")}</h3>
              <div className="cv-ref-grid-2">
                {refList.map((ref, idx) => (
                  <div className="cv-ref-card" key={idx}>
                    <strong>{ref.name}</strong>
                    {ref.role && <div className="cv-ref-role">{ref.role}</div>}
                    {ref.phone && (
                      <div className="cv-ref-meta">
                        <i className="bi bi-telephone-fill"></i> {ref.phone}
                      </div>
                    )}
                    {ref.email && (
                      <div className="cv-ref-meta">
                        <i className="bi bi-envelope-fill"></i> {ref.email}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    );
  }

  /* =====================================================
     TEMPLATE 3: WARM ESPRESSO (Style 03)
  ===================================================== */
  if (template === "espresso-classic") {
    return (
      <div className="cv-paper cv-tpl cv-tpl-espresso" data-template="espresso-classic">
        <aside className="cv-esp-sidebar">
          <div className="cv-esp-photo-box">
            <CvAvatar photo={cv.photo} name={cv.fullName} className="cv-esp-avatar" />
          </div>

          {contactEntries.length > 0 && (
            <section className="cv-esp-side-sec">
              <ul className="cv-esp-contact-list">
                {contactEntries.map((c, idx) => (
                  <li key={idx}>
                    <span className="cv-esp-ring-icon">
                      <i className={`bi ${c.icon}`}></i>
                    </span>
                    <span>{c.value}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {eduList.length > 0 && (
            <section className="cv-esp-side-sec">
              <h3 className="cv-esp-side-heading">
                {t("cvBuilder.preview.sections.education")}
              </h3>
              <div className="cv-esp-edu-list">
                {eduList.map((item, idx) => (
                  <div className="cv-esp-edu-item" key={idx}>
                    <strong>
                      {item.degree || t("cvBuilder.preview.placeholders.degree")}
                      {item.year ? ` | ${item.year}` : ""}
                    </strong>
                    <span>{item.school || t("cvBuilder.preview.placeholders.school")}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {langList.length > 0 && (
            <section className="cv-esp-side-sec">
              <h3 className="cv-esp-side-heading">
                {t("cvBuilder.preview.sections.languages")}
              </h3>
              <ul className="cv-esp-lang-list">
                {langList.map((lang, idx) => {
                  const parsed = parseLevelItem(lang, idx);
                  return (
                    <li key={idx}>
                      <span>{parsed.label}</span>
                      <span className="cv-esp-lang-dots" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((dotIdx) => (
                          <i
                            key={dotIdx}
                            className={dotIdx <= parsed.dots ? "is-on" : ""}
                          ></i>
                        ))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {skillList.length > 0 && (
            <section className="cv-esp-side-sec">
              <h3 className="cv-esp-side-heading">
                {t("cvBuilder.preview.sections.skills")}
              </h3>
              <ul className="cv-esp-skill-list">
                {skillList.map((skill, idx) => (
                  <li key={idx}>{parseLevelItem(skill, idx).label}</li>
                ))}
              </ul>
            </section>
          )}
        </aside>

        <main className="cv-esp-main">
          <header className="cv-esp-header">
            <h1 lang={khmerLang(displayName)}>{displayName}</h1>
            <p lang={khmerLang(displayTitle)}>{displayTitle}</p>
          </header>

          {cv.summary && (
            <section className="cv-esp-main-sec">
              <h3 className="cv-esp-main-heading">
                {t("cvBuilder.preview.sections.profileInfo")}
              </h3>
              <p lang={khmerLang(cv.summary)} className="cv-esp-summary">{cv.summary}</p>
            </section>
          )}

          {cv.objective && (
            <section className="cv-esp-main-sec">
              <h3 className="cv-esp-main-heading">
                {t("cvBuilder.preview.sections.objective")}
              </h3>
              <p lang={khmerLang(cv.objective)} className="cv-esp-summary">{cv.objective}</p>
            </section>
          )}

          {expList.length > 0 && (
            <section className="cv-esp-main-sec">
              <h3 className="cv-esp-main-heading">
                {t("cvBuilder.preview.sections.experiences")}
              </h3>
              <div className="cv-esp-exp-list">
                {expList.map((item, idx) => (
                  <div className="cv-esp-exp-item" key={idx}>
                    <div className="cv-esp-exp-top">
                      <strong>
                        {item.company || t("cvBuilder.preview.placeholders.company")}
                        {item.duration ? ` | ${item.duration}` : ""}
                      </strong>
                    </div>
                    <div className="cv-esp-exp-role">
                      {item.position || t("cvBuilder.preview.placeholders.position")}
                    </div>
                    <ExperienceDescription text={item.description} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {projList.length > 0 && (
            <section className="cv-esp-main-sec">
              <h3 className="cv-esp-main-heading">
                {t("cvBuilder.preview.sections.projects")}
              </h3>
              <div className="cv-esp-exp-list">
                {projList.map((project, idx) => (
                  <div className="cv-esp-exp-item" key={idx}>
                    <strong>
                      {project.name || t("cvBuilder.preview.placeholders.project")}
                    </strong>
                    {project.technologies && (
                      <div className="cv-esp-exp-role">{project.technologies}</div>
                    )}
                    {project.description && <p className="cv-esp-summary">{project.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {refList.length > 0 && (
            <section className="cv-esp-main-sec">
              <h3 className="cv-esp-main-heading">
                {t("cvBuilder.preview.sections.references")}
              </h3>
              <div className="cv-ref-grid-2">
                {refList.map((ref, idx) => (
                  <div className="cv-ref-card" key={idx}>
                    <strong>{ref.name}</strong>
                    {ref.role && <div className="cv-ref-role">{ref.role}</div>}
                    {ref.phone && <div>{ref.phone}</div>}
                    {ref.email && <div>{ref.email}</div>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    );
  }

  /* =====================================================
     TEMPLATE 4: CORPORATE SLATE SPLIT (Style 04)
  ===================================================== */
  if (template === "slate-split") {
    return (
      <div className="cv-paper cv-tpl cv-tpl-slate" data-template="slate-split">
        <aside className="cv-slate-sidebar">
          <div className="cv-slate-photo-wrap">
            <CvAvatar photo={cv.photo} name={cv.fullName} className="cv-slate-avatar" />
          </div>

          {contactEntries.length > 0 && (
            <section className="cv-slate-side-sec">
              <h3 className="cv-slate-side-heading">
                {t("cvBuilder.preview.sections.contact")}
              </h3>
              <ul className="cv-slate-contact-list">
                {contactEntries.map((c, idx) => (
                  <li key={idx}>
                    <span className="cv-slate-sq-icon">
                      <i className={`bi ${c.icon}`}></i>
                    </span>
                    <span>{c.value}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {eduList.length > 0 && (
            <section className="cv-slate-side-sec">
              <h3 className="cv-slate-side-heading">
                {t("cvBuilder.preview.sections.education")}
              </h3>
              <div className="cv-slate-edu-list">
                {eduList.map((item, idx) => (
                  <div className="cv-slate-edu-item" key={idx}>
                    <strong>{item.school || t("cvBuilder.preview.placeholders.school")}</strong>
                    <div>{item.degree || t("cvBuilder.preview.placeholders.degree")}</div>
                    {item.year && <small>{item.year}</small>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {skillList.length > 0 && (
            <section className="cv-slate-side-sec">
              <h3 className="cv-slate-side-heading">
                {t("cvBuilder.preview.sections.skills")}
              </h3>
              <ul className="cv-slate-bullet-list">
                {skillList.map((skill, idx) => (
                  <li key={idx}>{parseLevelItem(skill, idx).label}</li>
                ))}
              </ul>
            </section>
          )}

          {langList.length > 0 && (
            <section className="cv-slate-side-sec">
              <h3 className="cv-slate-side-heading">
                {t("cvBuilder.preview.sections.languages")}
              </h3>
              <ul className="cv-slate-lang-bars">
                {langList.map((lang, idx) => {
                  const parsed = parseLevelItem(lang, idx);
                  return (
                    <li key={idx}>
                      <span>{parsed.label}</span>
                      <div className="cv-slate-bar-track">
                        <span style={{ width: `${parsed.percent}%` }}></span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </aside>

        <div className="cv-slate-right">
          <header className="cv-slate-banner">
            <h1 lang={khmerLang(displayName)}>{displayName}</h1>
            <p lang={khmerLang(displayTitle)}>{displayTitle}</p>
          </header>

          <main className="cv-slate-main">
            {cv.summary && (
              <section className="cv-slate-main-sec">
                <h3 className="cv-slate-main-heading">
                  <i className="bi bi-person-fill"></i>
                  <span>{t("cvBuilder.preview.sections.profile")}</span>
                </h3>
                <p lang={khmerLang(cv.summary)} className="cv-slate-summary">{cv.summary}</p>
              </section>
            )}

            {cv.objective && (
              <section className="cv-slate-main-sec">
                <h3 className="cv-slate-main-heading">
                  <i className="bi bi-bullseye"></i>
                  <span>{t("cvBuilder.preview.sections.objective")}</span>
                </h3>
                <p lang={khmerLang(cv.objective)} className="cv-slate-summary">{cv.objective}</p>
              </section>
            )}

            {expList.length > 0 && (
              <section className="cv-slate-main-sec">
                <h3 className="cv-slate-main-heading">
                  <i className="bi bi-briefcase-fill"></i>
                  <span>{t("cvBuilder.preview.sections.experience")}</span>
                </h3>
                <div className="cv-slate-exp-rows">
                  {expList.map((item, idx) => (
                    <div className="cv-slate-exp-row" key={idx}>
                      <div className="cv-slate-exp-year">{item.duration || "-"}</div>
                      <div className="cv-slate-exp-body">
                        <strong>
                          {item.company || t("cvBuilder.preview.placeholders.company")}
                        </strong>
                        <div className="cv-slate-exp-role">
                          {item.position || t("cvBuilder.preview.placeholders.position")}
                        </div>
                        <ExperienceDescription text={item.description} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {projList.length > 0 && (
              <section className="cv-slate-main-sec">
                <h3 className="cv-slate-main-heading">
                  <i className="bi bi-kanban-fill"></i>
                  <span>{t("cvBuilder.preview.sections.projects")}</span>
                </h3>
                <div className="cv-slate-exp-rows">
                  {projList.map((project, idx) => (
                    <div className="cv-slate-exp-row" key={idx}>
                      <div className="cv-slate-exp-year">
                        {project.technologies ? "Tech" : "•"}
                      </div>
                      <div className="cv-slate-exp-body">
                        <strong>
                          {project.name || t("cvBuilder.preview.placeholders.project")}
                        </strong>
                        {project.technologies && (
                          <div className="cv-slate-exp-role">{project.technologies}</div>
                        )}
                        {project.description && (
                          <p className="cv-slate-summary">{project.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {refList.length > 0 && (
              <section className="cv-slate-main-sec">
                <h3 className="cv-slate-main-heading">
                  <i className="bi bi-book-half"></i>
                  <span>{t("cvBuilder.preview.sections.references")}</span>
                </h3>
                <div className="cv-ref-grid-2">
                  {refList.map((ref, idx) => (
                    <div className="cv-ref-card" key={idx}>
                      <strong>{ref.name}</strong>
                      {ref.role && <div className="cv-ref-role">{ref.role}</div>}
                      {(ref.phone || ref.email) && (
                        <div className="cv-ref-meta">
                          {ref.phone && <div>{ref.phone}</div>}
                          {ref.email && <div>{ref.email}</div>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    );
  }

  /* =====================================================
     TEMPLATE 5: COBALT WAVE (Style 05)
  ===================================================== */
  if (template === "cobalt-wave") {
    return (
      <div className="cv-paper cv-tpl cv-tpl-cobalt" data-template="cobalt-wave">
        <svg
          className="cv-cobalt-wave-tr"
          viewBox="0 0 260 90"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0,0 L260,0 L260,72 C195,90 120,24 0,0 Z" fill="#0b67b2" />
          <path d="M55,0 L260,0 L260,34 C190,46 130,10 55,0 Z" fill="#074f8a" opacity="0.55" />
        </svg>

        <svg
          className="cv-cobalt-wave-bl"
          viewBox="0 0 360 55"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0,55 L360,55 C270,22 140,8 0,34 Z" fill="#0b67b2" />
          <path d="M60,55 L360,55 C280,35 170,28 60,55 Z" fill="#074f8a" opacity="0.45" />
        </svg>

        <aside className="cv-cobalt-sidebar">
          <div className="cv-cobalt-photo-wrap">
            <CvAvatar photo={cv.photo} name={cv.fullName} className="cv-cobalt-avatar" />
          </div>

          {contactEntries.length > 0 && (
            <section className="cv-cobalt-side-sec">
              <h3 className="cv-cobalt-side-heading">
                {t("cvBuilder.preview.sections.contact")}:
              </h3>
              <ul className="cv-cobalt-contact-list">
                {contactEntries.map((c, idx) => (
                  <li key={idx}>
                    <span className="cv-cobalt-circle-icon">
                      <i className={`bi ${c.icon}`}></i>
                    </span>
                    <span>{c.value}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {eduList.length > 0 && (
            <section className="cv-cobalt-side-sec">
              <h3 className="cv-cobalt-side-heading">
                {t("cvBuilder.preview.sections.education")}:
              </h3>
              <div className="cv-cobalt-edu-list">
                {eduList.map((item, idx) => (
                  <div className="cv-cobalt-edu-item" key={idx}>
                    <strong>{item.school || t("cvBuilder.preview.placeholders.school")}</strong>
                    <em>{item.degree || t("cvBuilder.preview.placeholders.degree")}</em>
                    {item.year && <small>{item.year}</small>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {skillList.length > 0 && (
            <section className="cv-cobalt-side-sec">
              <h3 className="cv-cobalt-side-heading">
                {t("cvBuilder.preview.sections.skills")}:
              </h3>
              <ul className="cv-cobalt-skill-bars">
                {skillList.map((skill, idx) => {
                  const parsed = parseLevelItem(skill, idx);
                  return (
                    <li key={idx}>
                      <div className="cv-cobalt-skill-label">{parsed.label}</div>
                      <div className="cv-cobalt-bar-row">
                        <div className="cv-cobalt-bar-track">
                          <span style={{ width: `${parsed.percent}%` }}></span>
                        </div>
                        <small>{parsed.percent}%</small>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {langList.length > 0 && (
            <section className="cv-cobalt-side-sec">
              <h3 className="cv-cobalt-side-heading">
                {t("cvBuilder.preview.sections.languages")}:
              </h3>
              <ul className="cv-cobalt-lang-list">
                {langList.map((lang, idx) => (
                  <li key={idx}>{lang}</li>
                ))}
              </ul>
            </section>
          )}
        </aside>

        <main className="cv-cobalt-main">
          <header className="cv-cobalt-header">
            <h1 lang={khmerLang(displayName)}>{displayName}</h1>
            <p lang={khmerLang(displayTitle)}>{displayTitle}</p>
          </header>

          {cv.summary && (
            <section className="cv-cobalt-main-sec">
              <h3 className="cv-cobalt-main-heading">
                {t("cvBuilder.preview.sections.summary")}:
              </h3>
              <p lang={khmerLang(cv.summary)} className="cv-cobalt-summary">{cv.summary}</p>
            </section>
          )}

          {cv.objective && (
            <section className="cv-cobalt-main-sec">
              <h3 className="cv-cobalt-main-heading">
                {t("cvBuilder.preview.sections.objective")}:
              </h3>
              <p lang={khmerLang(cv.objective)} className="cv-cobalt-summary">{cv.objective}</p>
            </section>
          )}

          {expList.length > 0 && (
            <section className="cv-cobalt-main-sec">
              <h3 className="cv-cobalt-main-heading">
                {t("cvBuilder.preview.sections.experience")}:
              </h3>
              <div className="cv-cobalt-timeline">
                {expList.map((item, idx) => (
                  <div className="cv-cobalt-tl-item" key={idx}>
                    <span className="cv-cobalt-check-node" aria-hidden="true">
                      <i className="bi bi-check"></i>
                    </span>
                    <div className="cv-cobalt-tl-top">
                      <strong>
                        {item.position || t("cvBuilder.preview.placeholders.position")}
                      </strong>
                      {item.duration && <span className="cv-cobalt-tl-date">{item.duration}</span>}
                    </div>
                    <div className="cv-cobalt-tl-company">
                      {item.company || t("cvBuilder.preview.placeholders.company")}
                    </div>
                    <ExperienceDescription text={item.description} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {projList.length > 0 && (
            <section className="cv-cobalt-main-sec">
              <h3 className="cv-cobalt-main-heading">
                {t("cvBuilder.preview.sections.projects")}:
              </h3>
              <div className="cv-cobalt-timeline">
                {projList.map((project, idx) => (
                  <div className="cv-cobalt-tl-item" key={idx}>
                    <span className="cv-cobalt-check-node" aria-hidden="true">
                      <i className="bi bi-check"></i>
                    </span>
                    <div className="cv-cobalt-tl-top">
                      <strong>
                        {project.name || t("cvBuilder.preview.placeholders.project")}
                      </strong>
                    </div>
                    {project.technologies && (
                      <div className="cv-cobalt-tl-company">{project.technologies}</div>
                    )}
                    {project.description && (
                      <p className="cv-cobalt-summary">{project.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {refList.length > 0 && (
            <section className="cv-cobalt-main-sec">
              <h3 className="cv-cobalt-main-heading">
                {t("cvBuilder.preview.sections.references")}
              </h3>
              <div className="cv-ref-grid-2">
                {refList.map((ref, idx) => (
                  <div className="cv-ref-card" key={idx}>
                    <strong>{ref.name}</strong>
                    {ref.role && <div className="cv-ref-role">{ref.role}</div>}
                    {ref.phone && <div className="cv-ref-meta">{ref.phone}</div>}
                    {ref.email && <div className="cv-ref-meta">{ref.email}</div>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    );
  }

  /* =====================================================
     TEMPLATE 6: MINIMAL TAUPE EDITORIAL (Style 06)
  ===================================================== */
  if (template === "taupe-editorial") {
    return (
      <div className="cv-paper cv-tpl cv-tpl-taupe" data-template="taupe-editorial">
        <div className="cv-taupe-top-row">
          <div className="cv-taupe-photo-corner">
            <CvAvatar photo={cv.photo} name={cv.fullName} className="cv-taupe-avatar" />
          </div>

          <header className="cv-taupe-hero-card">
            <h1 lang={khmerLang(displayName)}>{displayName}</h1>
            <p lang={khmerLang(displayTitle)} className="cv-taupe-subtitle">{displayTitle}</p>
            {cv.summary && <p lang={khmerLang(cv.summary)} className="cv-taupe-summary">{cv.summary}</p>}
          </header>
        </div>

        <div className="cv-taupe-body-grid">
          <aside className="cv-taupe-sidebar">
            {contactEntries.length > 0 && (
              <section className="cv-taupe-side-sec">
                <h3 className="cv-taupe-heading">
                  {t("cvBuilder.preview.sections.contact")}
                </h3>
                <ul className="cv-taupe-contact-list">
                  {contactEntries.map((c, idx) => (
                    <li key={idx}>
                      <span className="cv-taupe-icon-col">
                        <i className={`bi ${c.icon}`}></i>
                      </span>
                      <span className="cv-taupe-val-col">{c.value}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {eduList.length > 0 && (
              <section className="cv-taupe-side-sec">
                <h3 className="cv-taupe-heading">
                  {t("cvBuilder.preview.sections.education")}
                </h3>
                <div className="cv-taupe-edu-list">
                  {eduList.map((item, idx) => (
                    <div className="cv-taupe-edu-item" key={idx}>
                      <span className="cv-taupe-dot" aria-hidden="true"></span>
                      <div>
                        <strong>
                          {item.degree || t("cvBuilder.preview.placeholders.degree")}
                        </strong>
                        <div>{item.school || t("cvBuilder.preview.placeholders.school")}</div>
                        {item.year && <small>{item.year}</small>}
                        {item.description && <small>{item.description}</small>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {skillList.length > 0 && (
              <section className="cv-taupe-side-sec">
                <h3 className="cv-taupe-heading">
                  {t("cvBuilder.preview.sections.skills")}
                </h3>
                <ul className="cv-taupe-skill-dots">
                  {skillList.map((skill, idx) => {
                    const parsed = parseLevelItem(skill, idx);
                    return (
                      <li key={idx}>
                        <span>{parsed.label}</span>
                        <span className="cv-taupe-dots" aria-hidden="true">
                          {[1, 2, 3, 4, 5].map((dotIdx) => (
                            <i
                              key={dotIdx}
                              className={dotIdx <= parsed.dots ? "is-filled" : ""}
                            ></i>
                          ))}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </aside>

          <main className="cv-taupe-main">
            {cv.objective && (
              <section className="cv-taupe-main-sec">
                <h3 className="cv-taupe-heading">
                  {t("cvBuilder.preview.sections.objective")}
                </h3>
                <p lang={khmerLang(cv.objective)} className="cv-taupe-objective">{cv.objective}</p>
              </section>
            )}

            {expList.length > 0 && (
              <section className="cv-taupe-main-sec">
                <h3 className="cv-taupe-heading">
                  {t("cvBuilder.preview.sections.experience")}
                </h3>
                <div className="cv-taupe-timeline">
                  {expList.map((item, idx) => (
                    <div className="cv-taupe-tl-item" key={idx}>
                      <span className="cv-taupe-tl-dot" aria-hidden="true"></span>
                      <div className="cv-taupe-tl-top">
                        <strong>
                          {item.position || t("cvBuilder.preview.placeholders.position")}
                        </strong>
                        {item.duration && <span>{item.duration}</span>}
                      </div>
                      <div className="cv-taupe-tl-company">
                        {item.company || t("cvBuilder.preview.placeholders.company")}
                      </div>
                      <ExperienceDescription text={item.description} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {projList.length > 0 && (
              <section className="cv-taupe-main-sec">
                <h3 className="cv-taupe-heading">
                  {t("cvBuilder.preview.sections.projects")}
                </h3>
                <div className="cv-taupe-timeline">
                  {projList.map((project, idx) => (
                    <div className="cv-taupe-tl-item" key={idx}>
                      <span className="cv-taupe-tl-dot" aria-hidden="true"></span>
                      <div className="cv-taupe-tl-top">
                        <strong>
                          {project.name || t("cvBuilder.preview.placeholders.project")}
                        </strong>
                      </div>
                      {project.technologies && (
                        <div className="cv-taupe-tl-company">{project.technologies}</div>
                      )}
                      {project.description && (
                        <p className="cv-taupe-objective">{project.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {langList.length > 0 && (
              <section className="cv-taupe-main-sec">
                <h3 className="cv-taupe-heading">
                  {t("cvBuilder.preview.sections.languages")}
                </h3>
                <div className="cv-taupe-lang-grid">
                  {langList.map((lang, idx) => {
                    const parsed = parseLevelItem(lang, idx);
                    return (
                      <div className="cv-taupe-lang-item" key={idx}>
                        <div className="cv-taupe-lang-name">{parsed.label}</div>
                        <div className="cv-taupe-lang-track">
                          <span style={{ width: `${parsed.percent}%` }}></span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {refList.length > 0 && (
              <section className="cv-taupe-main-sec">
                <h3 className="cv-taupe-heading">
                  {t("cvBuilder.preview.sections.references")}
                </h3>
                <div className="cv-ref-grid-2">
                  {refList.map((ref, idx) => (
                    <div className="cv-ref-card" key={idx}>
                      <strong>{ref.name}</strong>
                      {ref.role && <div className="cv-ref-role">{ref.role}</div>}
                      {ref.phone && <div>Tel: {ref.phone}</div>}
                      {ref.email && <div>Email: {ref.email}</div>}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    );
  }

  /* =====================================================
     TEMPLATE 7: BILINGUAL DARK HEADER (Style 07)
  ===================================================== */
  if (template === "bilingual-dark-header") {
    const info = cv.personalInfo || {};
    const summaryParas = splitParagraphs(cv.summary);
    const objectiveParas = splitParagraphs(cv.objective);

    return (
      <div
        className="cv-paper cv-tpl cv-tpl-bilingual"
        data-template="bilingual-dark-header"
      >
        <div className="cv-bi-top-band">
          <div className="cv-bi-photo-spacer"></div>
          <header className="cv-bi-header-text">
            <h1 lang={khmerLang(displayName)}>{displayName}</h1>
            <p lang={khmerLang(displayTitle)}>{displayTitle}</p>
          </header>
        </div>

        <div className="cv-bi-grid">
          <aside className="cv-bi-sidebar">
            <div className="cv-bi-photo-box">
              <CvAvatar photo={cv.photo} name={cv.fullName} className="cv-bi-avatar" />
            </div>

            {contactEntries.length > 0 && (
              <section className="cv-bi-side-sec">
                <div className="cv-bi-side-heading">
                  <strong>CONTACT</strong>
                  <span>ទំនាក់ទំនង</span>
                </div>
                <ul className="cv-bi-detail-list">
                  {cv.phone && (
                    <li>
                      <i className="bi bi-telephone-fill"></i>
                      <div>
                        <strong>ទូរស័ព្ទ / Phone:</strong> {cv.phone}
                      </div>
                    </li>
                  )}
                  {cv.email && (
                    <li>
                      <i className="bi bi-envelope-fill"></i>
                      <div>
                        <strong>អ៊ីមែល / Email:</strong> {cv.email}
                      </div>
                    </li>
                  )}
                  {cv.location && (
                    <li>
                      <i className="bi bi-geo-alt-fill"></i>
                      <div>
                        <strong>អាសយដ្ឋាន / Address:</strong> {cv.location}
                      </div>
                    </li>
                  )}
                  {cv.website && (
                    <li>
                      <i className="bi bi-globe2"></i>
                      <div>
                        <strong>គេហទំព័រ / Website:</strong> {cv.website}
                      </div>
                    </li>
                  )}
                </ul>
              </section>
            )}

            {(cv.fullName || showPersonalInfo) && (
              <section className="cv-bi-side-sec">
                <div className="cv-bi-side-heading">
                  <strong>PERSONAL INFO</strong>
                  <span>ព័ត៌មានផ្ទាល់ខ្លួន</span>
                </div>
                <ul className="cv-bi-detail-list">
                  {cv.fullName && (
                    <li>
                      <i className="bi bi-person-fill"></i>
                      <div>
                        <strong>ឈ្មោះពេញ / Full Name:</strong> {cv.fullName}
                      </div>
                    </li>
                  )}
                  {info.gender && (
                    <li>
                      <i className="bi bi-gender-ambiguous"></i>
                      <div>
                        <strong>ភេទ / Gender:</strong> {info.gender}
                      </div>
                    </li>
                  )}
                  {info.dob && (
                    <li>
                      <i className="bi bi-calendar-event-fill"></i>
                      <div>
                        <strong>ថ្ងៃខែឆ្នាំកំណើត / DOB:</strong> {info.dob}
                      </div>
                    </li>
                  )}
                  {info.maritalStatus && (
                    <li>
                      <i className="bi bi-heart-fill"></i>
                      <div>
                        <strong>ស្ថានភាពគ្រួសារ / Marital Status:</strong>{" "}
                        {info.maritalStatus}
                      </div>
                    </li>
                  )}
                  {info.nationality && (
                    <li>
                      <i className="bi bi-flag-fill"></i>
                      <div>
                        <strong>សញ្ជាតិ / Nationality:</strong> {info.nationality}
                      </div>
                    </li>
                  )}
                  {info.pob && (
                    <li>
                      <i className="bi bi-house-door-fill"></i>
                      <div>
                        <strong>ទីកន្លែងកំណើត / Place of Birth:</strong> {info.pob}
                      </div>
                    </li>
                  )}
                </ul>
              </section>
            )}

            {skillList.length > 0 && (
              <section className="cv-bi-side-sec">
                <div className="cv-bi-side-heading">
                  <strong>SKILLS</strong>
                  <span>ជំនាញ</span>
                </div>
                <ul className="cv-bi-simple-list">
                  {skillList.map((skill, idx) => (
                    <li key={idx}>{parseLevelItem(skill, idx).label}</li>
                  ))}
                </ul>
              </section>
            )}

            {langList.length > 0 && (
              <section className="cv-bi-side-sec">
                <div className="cv-bi-side-heading">
                  <strong>LANGUAGES</strong>
                  <span>ភាសា</span>
                </div>
                <ul className="cv-bi-simple-list">
                  {langList.map((lang, idx) => (
                    <li key={idx}>{lang}</li>
                  ))}
                </ul>
              </section>
            )}
          </aside>

          <main className="cv-bi-main">
            {summaryParas.length > 0 && (
              <section className="cv-bi-main-sec">
                <div className="cv-bi-main-heading">
                  <strong>ABOUT ME</strong>
                  <span>ប្រវត្តិរូបសង្ខេប</span>
                </div>
                {summaryParas.map((p, idx) => (
                  <p lang={khmerLang(p)} className="cv-bi-para" key={idx}>
                    {p}
                  </p>
                ))}
              </section>
            )}

            {objectiveParas.length > 0 && (
              <section className="cv-bi-main-sec">
                <div className="cv-bi-main-heading">
                  <strong>CAREER OBJECTIVE</strong>
                  <span>គោលបំណងការងារ</span>
                </div>
                {objectiveParas.map((p, idx) => (
                  <p lang={khmerLang(p)} className="cv-bi-para" key={idx}>
                    {p}
                  </p>
                ))}
              </section>
            )}

            {expList.length > 0 && (
              <section className="cv-bi-main-sec">
                <div className="cv-bi-main-heading">
                  <strong>WORK EXPERIENCE</strong>
                  <span>បទពិសោធន៍ការងារ</span>
                </div>
                {expList.map((item, idx) => (
                  <div className="cv-bi-entry" key={idx}>
                    <div className="cv-bi-entry-top">
                      <strong>
                        {item.position || t("cvBuilder.preview.placeholders.position")}
                      </strong>
                      {item.duration && <span>{item.duration}</span>}
                    </div>
                    <div className="cv-bi-entry-sub">
                      {item.company || t("cvBuilder.preview.placeholders.company")}
                    </div>
                    <ExperienceDescription text={item.description} />
                  </div>
                ))}
              </section>
            )}

            {eduList.length > 0 && (
              <section className="cv-bi-main-sec">
                <div className="cv-bi-main-heading">
                  <strong>EDUCATION</strong>
                  <span>ការអប់រំ</span>
                </div>
                {eduList.map((item, idx) => (
                  <div className="cv-bi-entry" key={idx}>
                    <div className="cv-bi-entry-top">
                      <strong>
                        {item.degree || t("cvBuilder.preview.placeholders.degree")}
                      </strong>
                      {item.year && <span>{item.year}</span>}
                    </div>
                    <div className="cv-bi-entry-sub">
                      {item.school || t("cvBuilder.preview.placeholders.school")}
                    </div>
                    {item.description && <p className="cv-bi-para">{item.description}</p>}
                  </div>
                ))}
              </section>
            )}

            {projList.length > 0 && (
              <section className="cv-bi-main-sec">
                <div className="cv-bi-main-heading">
                  <strong>PROJECTS</strong>
                  <span>គម្រោង</span>
                </div>
                {projList.map((project, idx) => (
                  <div className="cv-bi-entry" key={idx}>
                    <strong>
                      {project.name || t("cvBuilder.preview.placeholders.project")}
                    </strong>
                    {project.technologies && (
                      <div className="cv-bi-entry-sub">{project.technologies}</div>
                    )}
                    {project.description && (
                      <p className="cv-bi-para">{project.description}</p>
                    )}
                  </div>
                ))}
              </section>
            )}

            {refList.length > 0 && (
              <section className="cv-bi-main-sec">
                <div className="cv-bi-main-heading">
                  <strong>REFERENCES</strong>
                  <span>អ្នកធានា / យោង</span>
                </div>
                <div className="cv-ref-grid-2">
                  {refList.map((ref, idx) => (
                    <div className="cv-ref-card" key={idx}>
                      <strong>{ref.name}</strong>
                      {ref.role && <div className="cv-ref-role">{ref.role}</div>}
                      {ref.phone && <div>{ref.phone}</div>}
                      {ref.email && <div>{ref.email}</div>}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    );
  }

  /* =====================================================
     TEMPLATE 8: CLASSIC MINIMAL (Original single-column)
  ===================================================== */
  return (
    <div className="cv-paper" data-template="classic" data-accent={accent}>
      <div className="cv-header">
        {cv.photo && (
          <img
            src={cv.photo}
            alt={t("cvBuilder.fields.photo")}
            className="cv-profile-photo"
          />
        )}

        <h1 lang={khmerLang(displayName)}>{displayName}</h1>

        <h4 lang={khmerLang(displayTitle)}>{displayTitle}</h4>

        <div className="cv-contact">
          {cv.phone && (
            <span>
              <i className="bi bi-telephone me-1"></i>
              {cv.phone}
            </span>
          )}

          {cv.email && (
            <span>
              <i className="bi bi-envelope me-1"></i>
              {cv.email}
            </span>
          )}

          {cv.location && (
            <span>
              <i className="bi bi-geo-alt me-1"></i>
              {cv.location}
            </span>
          )}

          {cv.website && (
            <span>
              <i className="bi bi-link-45deg me-1"></i>
              {cv.website}
            </span>
          )}
        </div>
      </div>

      {cv.summary && (
        <section className="cv-section">
          <h3>{t("cvBuilder.preview.sections.profile")}</h3>
          <p>{cv.summary}</p>
        </section>
      )}

      {cv.objective && (
        <section className="cv-section">
          <h3>{t("cvBuilder.preview.sections.objective")}</h3>
          <p>{cv.objective}</p>
        </section>
      )}

      {eduList.length > 0 && (
        <section className="cv-section">
          <h3>{t("cvBuilder.preview.sections.education")}</h3>
          {eduList.map((item, index) => (
            <div className="cv-item" key={index}>
              <div className="cv-item-top">
                <div>
                  <h4>{item.degree || t("cvBuilder.preview.placeholders.degree")}</h4>
                  <strong>{item.school || t("cvBuilder.preview.placeholders.school")}</strong>
                </div>
                <span>{item.year}</span>
              </div>
              {item.description && <p>{item.description}</p>}
            </div>
          ))}
        </section>
      )}

      {skillList.length > 0 && (
        <section className="cv-section">
          <h3>{t("cvBuilder.preview.sections.skills")}</h3>
          <div className="cv-skills">
            {skillList.map((skill, index) => (
              <span key={index}>{skill}</span>
            ))}
          </div>
        </section>
      )}

      {projList.length > 0 && (
        <section className="cv-section">
          <h3>{t("cvBuilder.preview.sections.projects")}</h3>
          {projList.map((project, index) => (
            <div className="cv-item" key={index}>
              <h4>{project.name || t("cvBuilder.preview.placeholders.project")}</h4>
              {project.description && <p>{project.description}</p>}
              {project.technologies && (
                <p className="cv-tech">
                  <strong>{t("cvBuilder.preview.technologies")}:</strong>{" "}
                  {project.technologies}
                </p>
              )}
              {project.link && <p className="cv-link">{project.link}</p>}
            </div>
          ))}
        </section>
      )}

      {expList.length > 0 && (
        <section className="cv-section">
          <h3>{t("cvBuilder.preview.sections.experience")}</h3>
          {expList.map((item, index) => (
            <div className="cv-item" key={index}>
              <div className="cv-item-top">
                <div>
                  <h4>{item.position || t("cvBuilder.preview.placeholders.position")}</h4>
                  <strong>{item.company || t("cvBuilder.preview.placeholders.company")}</strong>
                </div>
                <span>{item.duration}</span>
              </div>
              {item.description && <ExperienceDescription text={item.description} />}
            </div>
          ))}
        </section>
      )}

      {langList.length > 0 && (
        <section className="cv-section">
          <h3>{t("cvBuilder.preview.sections.languages")}</h3>
          <div className="cv-languages">
            {langList.map((language, index) => (
              <span key={index}>{language}</span>
            ))}
          </div>
        </section>
      )}

      {refList.length > 0 && (
        <section className="cv-section">
          <h3>{t("cvBuilder.preview.sections.references")}</h3>
          <div className="cv-ref-grid-2">
            {refList.map((ref, index) => (
              <div className="cv-ref-card" key={index}>
                <strong>{ref.name}</strong>
                {ref.role && <div className="cv-ref-role">{ref.role}</div>}
                {ref.phone && <div>{ref.phone}</div>}
                {ref.email && <div>{ref.email}</div>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default CVPreviewPaper;
