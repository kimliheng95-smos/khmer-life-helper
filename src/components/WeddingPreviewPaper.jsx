import { useEffect, useId, useRef, useState } from "react";
import { WEDDING_THEMES } from "../data/weddingTemplates";
import "../styles/weddingTemplates.css";

function TwinDovesSvg({ color, accent, className = "wed-env-medallion-doves" }) {
  return (
    <svg className={className} viewBox="0 0 64 40" fill="none" aria-hidden="true">
      <path
        d="M27 24C21 24 14 21 10 14C15 16 19 16 22 14C18 11 17 6 20 4C22 8 25 11 29 14C30 16 30 21 27 24Z"
        fill={color}
      />
      <path
        d="M37 24C43 24 50 21 54 14C49 16 45 16 42 14C46 11 47 6 44 4C42 8 39 11 35 14C34 16 34 21 37 24Z"
        fill={color}
      />
      <path
        d="M32 30C29.5 27.8 27.5 26 27.5 23.8C27.5 22 29 20.6 30.8 20.6C31.5 20.6 31.8 21 32 21.4C32.2 21 32.5 20.6 33.2 20.6C35 20.6 36.5 22 36.5 23.8C36.5 26 34.5 27.8 32 30Z"
        fill={accent}
      />
    </svg>
  );
}

function VNeckOverlaySvg({ monochrome, theme }) {
  const strokeMain = monochrome ? "#ffffff" : theme.goldBright;
  const strokeEdge = monochrome ? theme.primaryDark : theme.goldDeep;
  const fillApex = monochrome ? "#e6f4fd" : "#eef7fe";
  return (
    <svg
      className="wed-env-vcut-svg"
      viewBox="0 0 200 120"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Inner V-neck cutout */}
      <polygon
        points="42,0 158,0 100,96"
        fill={fillApex}
        stroke={strokeEdge}
        strokeWidth="2"
      />
      {/* Left V gold/silver collar trim */}
      <polygon
        points="24,0 44,0 100,95 100,114"
        fill={strokeMain}
        stroke={strokeEdge}
        strokeWidth="1.5"
      />
      {/* Right V gold/silver collar trim */}
      <polygon
        points="156,0 176,0 100,114 100,95"
        fill={strokeMain}
        stroke={strokeEdge}
        strokeWidth="1.5"
      />
      {/* Top center medallion crest inside V-neck */}
      <circle
        cx="100"
        cy="34"
        r="24"
        fill="#fffdf8"
        stroke={strokeEdge}
        strokeWidth="2.5"
      />
      <circle
        cx="100"
        cy="34"
        r="19"
        fill="none"
        stroke={strokeMain}
        strokeWidth="1.5"
        strokeDasharray="3 2"
      />
      <path
        d="M91 35C87 30 90 24 95 27C97 29 98 31 100 33C102 31 103 29 105 27C110 24 113 30 109 35C105 39 102 41 100 43C98 41 95 39 91 35Z"
        fill={monochrome ? theme.primary : theme.gold}
      />
    </svg>
  );
}

function ScallopedEnvelopeMedallion({ monochrome, theme }) {
  const outer = monochrome ? theme.primary : theme.gold;
  const bright = monochrome ? "#ffffff" : theme.goldBright;
  const deep = monochrome ? theme.primaryDark : theme.goldDeep;
  const petals = Array.from({ length: 12 }, (_, idx) => idx * 30);

  return (
    <svg className="wed-env-medallion-svg" viewBox="0 0 220 220" aria-hidden="true">
      {petals.map((deg) => (
        <path
          key={deg}
          d="M110 8 C122 8, 128 24, 118 32 L102 32 C92 24, 98 8, 110 8 Z"
          fill={bright}
          stroke={deep}
          strokeWidth="2"
          transform={`rotate(${deg} 110 110)`}
        />
      ))}
      <circle cx="110" cy="110" r="82" fill="#fffdf8" stroke={outer} strokeWidth="5" />
      <circle cx="110" cy="110" r="73" fill="none" stroke={bright} strokeWidth="2" strokeDasharray="5 3" />
      <circle cx="110" cy="110" r="65" fill="#ffffff" stroke={deep} strokeWidth="1.5" />
    </svg>
  );
}

function CornerKbachSwirl({ className, color, bright }) {
  return (
    <svg
      className={`wed-env-corner-flourish ${className}`}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 59V20C5 13 9 11 13 15C16 18 14 24 9 24"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M5 59H44C51 59 53 55 49 51C46 48 40 50 40 55"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M12 52C12 39 20 33 27 37C31 39 30 45 25 46C21 47 18 43 20 39"
        stroke={bright}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="52" r="3.5" fill={color} />
    </svg>
  );
}

function SmallCrestCircle({ gold, bright }) {
  const petals = Array.from({ length: 12 }, (_, idx) => idx * 30);
  return (
    <svg
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      {petals.map((deg) => (
        <circle
          key={deg}
          cx="50"
          cy="9"
          r="6"
          fill={bright}
          stroke={gold}
          strokeWidth="1"
          transform={`rotate(${deg} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="38" fill="#fffdf8" stroke={gold} strokeWidth="2.5" />
      <circle cx="50" cy="50" r="32" fill="none" stroke={bright} strokeWidth="1.2" />
    </svg>
  );
}

function GoldenKbachTapestryFrame({ theme }) {
  const rawUid = useId().replace(/:/g, "");
  const patId = `wed-gold-kbach-${rawUid}`;
  const corners = [
    { pos: { top: 0, left: 0 } },
    { pos: { top: 0, right: 0 } },
    { pos: { bottom: 0, left: 0 } },
    { pos: { bottom: 0, right: 0 } },
  ];

  return (
    <>
      <svg className="wed-pattern-frame-svg" aria-hidden="true">
        <defs>
          <pattern id={patId} width="18" height="18" patternUnits="userSpaceOnUse">
            <rect width="18" height="18" fill="#fbf3dc" />
            <path
              d="M9 1.5 L16.5 9 L9 16.5 L1.5 9 Z"
              fill="none"
              stroke={theme.gold}
              strokeWidth="1.4"
            />
            <circle
              cx="9"
              cy="9"
              r="2.6"
              fill={theme.goldBright}
              stroke={theme.goldDeep}
              strokeWidth="0.8"
            />
            <circle cx="1.5" cy="1.5" r="1.2" fill={theme.gold} />
            <circle cx="16.5" cy="1.5" r="1.2" fill={theme.gold} />
            <circle cx="1.5" cy="16.5" r="1.2" fill={theme.gold} />
            <circle cx="16.5" cy="16.5" r="1.2" fill={theme.gold} />
          </pattern>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill={`url(#${patId})`}
          stroke={theme.goldDeep}
          strokeWidth="2"
        />
      </svg>

      {corners.map((c, idx) => (
        <svg
          key={idx}
          width="18"
          height="18"
          viewBox="0 0 24 24"
          aria-hidden="true"
          style={{
            position: "absolute",
            zIndex: 3,
            pointerEvents: "none",
            ...c.pos,
          }}
        >
          <rect
            width="24"
            height="24"
            fill={theme.goldBright}
            stroke={theme.goldDeep}
            strokeWidth="1.6"
          />
          <path
            d="M12 4 L20 12 L12 20 L4 12 Z"
            fill="#fffdf8"
            stroke={theme.goldDeep}
            strokeWidth="1.2"
          />
          <circle cx="12" cy="12" r="3" fill={theme.gold} />
        </svg>
      ))}
    </>
  );
}

function BlueTilePatternFrame({ theme }) {
  const rawUid = useId().replace(/:/g, "");
  const patId = `wed-blue-tile-${rawUid}`;

  return (
    <svg className="wed-pattern-frame-svg" aria-hidden="true">
      <defs>
        <pattern id={patId} width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="16" height="16" fill={theme.latticeLight} />
          <rect
            x="1.5"
            y="1.5"
            width="13"
            height="13"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.2"
          />
          <path
            d="M8 1.5 V14.5 M1.5 8 H14.5"
            stroke="#ffffff"
            strokeWidth="0.9"
            strokeOpacity="0.65"
          />
          <circle cx="8" cy="8" r="2" fill="#ffffff" />
        </pattern>
      </defs>

      <rect
        width="100%"
        height="100%"
        fill={`url(#${patId})`}
        stroke={theme.primary}
        strokeWidth="2"
      />
    </svg>
  );
}

function OrnateCartoucheFrame({ theme }) {
  return (
    <svg
      className="wed-cartouche-svg"
      viewBox="0 0 420 150"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M36 18 C85 4, 155 4, 210 14 C265 4, 335 4, 384 18 C402 24, 412 46, 404 75 C412 104, 402 126, 384 132 C335 146, 265 146, 210 136 C155 146, 85 146, 36 132 C18 126, 8 104, 16 75 C8 46, 18 24, 36 18 Z"
        fill="#fffef9"
        stroke={theme.gold}
        strokeWidth="3.5"
      />
      <path
        d="M44 26 C90 14, 155 14, 210 22 C265 14, 330 14, 376 26 C391 31, 398 50, 392 75 C398 100, 391 119, 376 124 C330 136, 265 136, 210 128 C155 136, 90 136, 44 124 C29 119, 22 100, 28 75 C22 50, 29 31, 44 26 Z"
        fill="none"
        stroke={theme.goldBright}
        strokeWidth="1.6"
      />
    </svg>
  );
}

function WeddingVenueMapDiagram({ wedding, theme }) {
  if (wedding.mapImage) {
    return (
      <img
        src={wedding.mapImage}
        alt={wedding.mapTitleKh || "Wedding Venue Map"}
        className="wed-map-uploaded-img"
      />
    );
  }

  return (
    <svg
      className="wed-map-diagram"
      viewBox="0 0 420 275"
      fill="none"
      aria-label="Wedding Route Diagram"
    >
      {/* Top main highway */}
      <line x1="16" y1="62" x2="404" y2="62" stroke={theme.gold} strokeWidth="2.8" />
      <line x1="16" y1="80" x2="404" y2="80" stroke={theme.gold} strokeWidth="2.8" />
      <line
        x1="24"
        y1="71"
        x2="396"
        y2="71"
        stroke={theme.goldBright}
        strokeWidth="1.2"
        strokeDasharray="6 4"
      />

      {/* Vertical branch road */}
      <line x1="201" y1="80" x2="201" y2="196" stroke={theme.gold} strokeWidth="2.8" />
      <line x1="219" y1="80" x2="219" y2="196" stroke={theme.gold} strokeWidth="2.8" />
      <rect x="203" y="76" width="14" height="8" fill="#ffffff" />

      {/* Bottom local road cross */}
      <line x1="42" y1="196" x2="378" y2="196" stroke={theme.gold} strokeWidth="2.4" />
      <line x1="42" y1="210" x2="378" y2="210" stroke={theme.gold} strokeWidth="2.4" />
      <rect x="203" y="193" width="14" height="8" fill="#ffffff" />

      {/* Road title */}
      <text
        x="210"
        y="22"
        textAnchor="middle"
        fill={theme.goldDeep}
        fontSize="12"
        fontWeight="700"
      >
        {wedding.mapMainRoad || "ផ្លូវជាតិលេខ ៥"}
      </text>

      {/* Left landmark box */}
      <rect
        x="18"
        y="30"
        width="130"
        height="26"
        rx="4"
        fill="#fff8e8"
        stroke={theme.gold}
        strokeWidth="1.5"
      />
      <text
        x="83"
        y="47"
        textAnchor="middle"
        fill={theme.goldDeep}
        fontSize="10"
        fontWeight="700"
      >
        {(wedding.mapLandmarkLeft || "ទីរួមខេត្ត").slice(0, 22)}
      </text>

      {/* Right landmark oval badge */}
      <ellipse
        cx="336"
        cy="43"
        rx="64"
        ry="15"
        fill="#fff8e8"
        stroke={theme.gold}
        strokeWidth="1.5"
      />
      <text
        x="336"
        y="47"
        textAnchor="middle"
        fill={theme.goldDeep}
        fontSize="10"
        fontWeight="700"
      >
        {(wedding.mapLandmarkRight || "ទីរួមស្រុក").slice(0, 22)}
      </text>

      {/* Distance badge next to vertical road */}
      <text
        x="232"
        y="142"
        fill={theme.goldDeep}
        fontSize="11.5"
        fontWeight="700"
      >
        {wedding.mapDistance || "6 Km"}
      </text>

      {/* Turn direction cue bottom-right of junction */}
      <text x="228" y="189" fill={theme.ink} fontSize="9.8" fontWeight="700">
        {(wedding.mapTurnLabel || "បត់ចូលក្លោងទ្វារវត្ត").slice(0, 24)}
      </text>

      {/* Illustrated Wedding House left of junction */}
      <rect
        x="50"
        y="140"
        width="138"
        height="48"
        rx="7"
        fill="#fff4d6"
        stroke={theme.gold}
        strokeWidth="2"
      />
      <path d="M64 162L76 151L88 162V176H64V162Z" fill={theme.gold} />
      <rect x="72" y="166" width="8" height="10" fill="#fffdf8" />
      <text
        x="95"
        y="162"
        fill={theme.goldDeep}
        fontSize="9.5"
        fontWeight="700"
      >
        ទីតាំងពិធី
      </text>
      <text
        x="95"
        y="176"
        fill={theme.inkDark}
        fontSize="9"
        fontWeight="700"
      >
        {(wedding.mapVenueBadge || "គេហដ្ឋានខាងស្រី").slice(0, 22)}
      </text>

      {/* Bottom River Waves */}
      <path
        d="M28 232C68 223 108 241 148 232C188 223 228 241 268 232C308 223 348 241 392 232"
        stroke={theme.gold}
        strokeWidth="1.8"
      />
      <path
        d="M28 244C68 235 108 253 148 244C188 235 228 253 268 244C308 235 348 253 392 244"
        stroke={theme.goldBright}
        strokeWidth="1.4"
      />
      <text
        x="210"
        y="262"
        textAnchor="middle"
        fill={theme.goldDeep}
        fontSize="10"
        fontWeight="700"
      >
        {wedding.mapRiverLabel || "ទន្លេសាប"}
      </text>
    </svg>
  );
}

function EnvelopeCard({ wedding, theme, monochrome = false, isBackPanel = false }) {
  return (
    <div className={`wed-env-card ${monochrome ? "is-monochrome" : ""}`}>
      <div className="wed-env-lattice-zone">
        <VNeckOverlaySvg monochrome={monochrome} theme={theme} />
        <h2 className="wed-font-moul wed-env-title">
          {wedding.coverTitleKh || "សិរីសួស្តីអាពាហ៍ពិពាហ៍"}
        </h2>
      </div>

      {/* Horizontal ribbon bisecting right BEHIND circular medallion */}
      <div className="wed-env-ribbon-wrap">
        <div className="wed-env-gold-ribbon" aria-hidden="true"></div>
        <div className="wed-env-medallion">
          <ScallopedEnvelopeMedallion monochrome={monochrome} theme={theme} />
          <div className="wed-env-medallion-inner">
            <span className="wed-env-medallion-name">
              {wedding.groomShortKh || "កូនប្រុស"}
            </span>
            <TwinDovesSvg
              color={monochrome ? theme.primary : theme.gold}
              accent={theme.goldBright}
            />
            <span className="wed-env-medallion-name">
              {wedding.brideShortKh || "កូនស្រី"}
            </span>
          </div>
        </div>
      </div>

      <div className="wed-env-lower">
        <CornerKbachSwirl
          className="is-bl"
          color={monochrome ? theme.primary : theme.gold}
          bright={monochrome ? theme.latticeLight : theme.goldBright}
        />
        <CornerKbachSwirl
          className="is-br"
          color={monochrome ? theme.primary : theme.gold}
          bright={monochrome ? theme.latticeLight : theme.goldBright}
        />

        {isBackPanel ? (
          <>
            <div
          className="wed-back-couple-row"
          style={{ gap: "6px" }}
        >
          <div>
            <div className="wed-couple-label">កូនប្រុសនាម</div>
            <div className="wed-font-moul" style={{ fontSize: "15px", color: theme.goldDeep }}>
              {wedding.groomNameKh}
            </div>
          </div>
          <TwinDovesSvg
            color={theme.primary}
            accent={theme.goldBright}
          />
          <div>
            <div className="wed-couple-label">កូនស្រីនាម</div>
            <div className="wed-font-moul" style={{ fontSize: "15px", color: theme.goldDeep }}>
              {wedding.brideNameKh}
            </div>
          </div>
        </div>

            <div className="wed-env-honor mb-2">{wedding.dateKh}</div>
            <div className="wed-back-blessing">
              {wedding.backBlessingKh ||
                "វត្តមានឯកឧត្តម លោកឧកញ៉ា លោកជំទាវ លោក លោកស្រី អ្នកនាងកញ្ញា និង ប្រិយមិត្តជាកិត្តិយស ដ៏ឧត្តុង្គឧត្តមចំពោះក្រុមគ្រួសារយើងខ្ញុំ"}
            </div>
          </>
        ) : (
          <>
            <div>
              <div className="wed-font-moul wed-env-invite-title">
                {wedding.inviteTitleKh || "សូមគោរពអញ្ជើញ"}
              </div>
            </div>

            <div className="wed-env-guest-box">
              {wedding.guestName?.trim() ? (
                <span className="wed-font-khmer wed-env-guest-text">
                  {wedding.guestName}
                </span>
              ) : (
                <span className="wed-env-guest-blank" aria-hidden="true"></span>
              )}
            </div>

            <div className="wed-env-bottom-box">
              <div className="wed-env-honor">
                {wedding.guestHonorLineKh || "ចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស"}
              </div>
              <div className="wed-env-meta">
                <div>{wedding.dateKh}</div>
                <div>{wedding.timeKh}</div>
                <div>{wedding.venueKh}</div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function InnerKhmerCard({ wedding, theme }) {
  return (
    <div className="wed-kbach-tapestry-card">
      <GoldenKbachTapestryFrame theme={theme} />

      <div className="wed-kbach-inner-body">
        <h3 className="wed-font-moul wed-inner-kh-title">
          {wedding.innerTitleKh || "សិរីមង្គលអាពាហ៍ពិពាហ៍"}
        </h3>

        <div className="wed-parents-grid">
          <div className="wed-parents-col">
            <div>{wedding.groomFatherKh}</div>
            <div>{wedding.groomMotherKh}</div>
          </div>
          <div className="wed-parents-col">
            <div>{wedding.brideFatherKh}</div>
            <div>{wedding.brideMotherKh}</div>
          </div>
        </div>

        <div className="wed-font-moul wed-invite-kh-subtitle">
          {wedding.inviteTitleKh || "សូមគោរពអញ្ជើញ"}
        </div>

        <p className="wed-invite-kh-body">{wedding.inviteBodyKh}</p>

        <div className="wed-couple-trio">
          <div>
            <div className="wed-couple-label">កូនប្រុសនាម</div>
            <div className="wed-font-moul wed-couple-kh-name">
              {wedding.groomNameKh}
            </div>
          </div>

          <div className="wed-monogram-badge">
            <SmallCrestCircle gold={theme.gold} bright={theme.goldBright} />
            <span className="wed-font-moul wed-monogram-text">
              {wedding.monogramKh || "វ ល"}
            </span>
          </div>

          <div>
            <div className="wed-couple-label">កូនស្រីនាម</div>
            <div className="wed-font-moul wed-couple-kh-name">
              {wedding.brideNameKh}
            </div>
          </div>
        </div>

        <div className="wed-details-kh">
          <div>ដែលនឹងប្រព្រឹត្តទៅនៅ</div>
          <div className="wed-details-kh-highlight">{wedding.dateKh}</div>
          {wedding.lunarDateKh && <div>{wedding.lunarDateKh}</div>}
          <div>{wedding.timeKh}</div>
          <div>{wedding.venueKh}</div>
          <div className="fw-bold">ដោយមេត្រីភាព ។</div>
          {wedding.closingNoteKh && (
            <div className="wed-closing-note">{wedding.closingNoteKh}</div>
          )}
        </div>
      </div>
    </div>
  );
}

function InnerEnglishCard({ wedding, theme }) {
  return (
    <div className="wed-kbach-tapestry-card">
      <GoldenKbachTapestryFrame theme={theme} />

      <div className="wed-kbach-inner-body">
        <h3 className="wed-font-serif wed-en-title">
          {wedding.innerTitleEn || "The Wedding day"}
        </h3>

        <div className="wed-en-parents">
          <div>
            <div>{wedding.groomFatherEn}</div>
            <div>{wedding.groomMotherEn}</div>
          </div>
          <div>
            <div>{wedding.brideFatherEn}</div>
            <div>{wedding.brideMotherEn}</div>
          </div>
        </div>

        <div className="wed-font-script wed-en-script-heading">
          {wedding.inviteHeadingEn || "Wedding Invitation"}
        </div>

        <p className="wed-font-serif wed-en-request">{wedding.inviteBodyEn}</p>

        <div className="wed-font-script wed-en-couple-name">
          {wedding.groomNameEn}
        </div>

        <div className="text-center">
          <div className="wed-monogram-badge">
            <SmallCrestCircle gold={theme.gold} bright={theme.goldBright} />
            <span className="wed-font-serif wed-monogram-text">
              {wedding.monogramEn || "V&L"}
            </span>
          </div>
        </div>

        <div className="wed-font-script wed-en-couple-name">
          {wedding.brideNameEn}
        </div>

        <div className="wed-font-serif wed-en-details">
          <div>Which will be held</div>
          <div>
            on <strong>{wedding.dateEn}</strong>
          </div>
          <div>{wedding.venueEn}</div>
          <div>(Please see the Map!) Thanks!</div>
        </div>
      </div>
    </div>
  );
}

function MapPanelCard({ wedding, theme }) {
  return (
    <div className="wed-map-shell">
      <BlueTilePatternFrame theme={theme} />

      <div className="wed-map-inner">
        <h3 className="wed-font-moul wed-map-heading">
          {wedding.mapTitleKh || "ប្លង់ផ្ទះពិធី"}
        </h3>

        <div className="wed-map-diagram-box">
          <WeddingVenueMapDiagram wedding={wedding} theme={theme} />
        </div>

        <div className="wed-cartouche-wrap">
          <OrnateCartoucheFrame theme={theme} />
          <div className="wed-cartouche-text">
            {wedding.thankNoteKh ||
              "វត្តមានដ៏ឧត្តុង្គឧត្តមរបស់លោក លោកស្រី អ្នកនាង កញ្ញា គឺជាកិត្តិយសដ៏ធំធេងសម្រាប់ក្រុមគ្រួសារយើងខ្ញុំទាំងពីរ។"}
          </div>
        </div>
      </div>
    </div>
  );
}

function WeddingPreviewPaper({
  wedding,
  themeId = "sapphire-gold",
  cardView = "suite",
}) {
  const frameRef = useRef(null);
  const isPortrait = cardView === "cover" || cardView === "suite";
  const baseWidth = isPortrait ? 794 : 1122;
  const baseHeight = isPortrait ? 1122 : 794;
  const [frameWidth, setFrameWidth] = useState(baseWidth);

  useEffect(() => {
    const updateWidth = () => {
      if (!frameRef.current) return;
      const w = frameRef.current.clientWidth;
      if (w > 0) setFrameWidth(w);
    };

    const rafId = window.requestAnimationFrame(updateWidth);
    window.addEventListener("resize", updateWidth);

    let observer = null;
    if (typeof ResizeObserver !== "undefined" && frameRef.current) {
      observer = new ResizeObserver(updateWidth);
      observer.observe(frameRef.current);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateWidth);
      observer?.disconnect();
    };
  }, [cardView]);

  const theme =
    WEDDING_THEMES.find((item) => item.id === themeId) || WEDDING_THEMES[0];

  const fitScale = Number(Math.min(1, frameWidth / baseWidth).toFixed(4));
  const scaledFrameHeight = Math.round(baseHeight * fitScale);
  const printScale = Number(Math.min(1, 1080 / baseWidth).toFixed(4));

  const themeVars = {
    "--wed-primary": theme.primary,
    "--wed-primary-dark": theme.primaryDark,
    "--wed-lattice-light": theme.latticeLight,
    "--wed-gold": theme.gold,
    "--wed-gold-bright": theme.goldBright,
    "--wed-gold-deep": theme.goldDeep,
    "--wed-paper-tint": theme.paperTint,
    "--wed-ink": theme.ink,
    "--wed-ink-dark": theme.inkDark,
  };

  return (
    <div
      ref={frameRef}
      className="wed-paper-frame"
      style={{
        maxWidth: `${baseWidth}px`,
        height: `${scaledFrameHeight}px`,
        "--wed-print-scale": printScale,
      }}
    >
      <div
        className="wed-paper-scaler"
        style={{
          width: `${baseWidth}px`,
          height: `${baseHeight}px`,
          transform: `scale(${fitScale})`,
        }}
      >
        <div
          className="wed-paper"
          data-view={cardView}
          data-theme={theme.id}
          style={{
            ...themeVars,
            width: `${baseWidth}px`,
            height: `${baseHeight}px`,
          }}
        >
          {cardView === "cover" && (
            <div style={{ padding: "18px", height: "100%", background: "#f5efe0" }}>
              <EnvelopeCard wedding={wedding} theme={theme} />
            </div>
          )}

          {cardView === "inner" && (
            <div className="wed-spread-sheet">
              <InnerKhmerCard wedding={wedding} theme={theme} />
              <InnerEnglishCard wedding={wedding} theme={theme} />
            </div>
          )}

          {cardView === "map-back" && (
            <div className="wed-map-back-sheet">
              <MapPanelCard wedding={wedding} theme={theme} />
              <EnvelopeCard wedding={wedding} theme={theme} monochrome isBackPanel />
            </div>
          )}

          {cardView === "suite" && (
            <div className="wed-suite-canvas">
              <div className="wed-suite-left">
                <div className="wed-suite-env-slot">
                  <EnvelopeCard wedding={wedding} theme={theme} />
                </div>

                <div className="wed-suite-insert-slot">
                  <EnvelopeCard wedding={wedding} theme={theme} monochrome />
                </div>
              </div>

              <div className="wed-suite-right">
                <div className="wed-suite-top-pair">
                  <div className="wed-map-back-sheet">
                    <MapPanelCard wedding={wedding} theme={theme} />
                    <EnvelopeCard wedding={wedding} theme={theme} monochrome isBackPanel />
                  </div>
                </div>

                <div className="wed-suite-bottom-pair">
                  <div className="wed-spread-sheet">
                    <InnerKhmerCard wedding={wedding} theme={theme} />
                    <InnerEnglishCard wedding={wedding} theme={theme} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default WeddingPreviewPaper;
