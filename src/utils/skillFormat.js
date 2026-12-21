const DEFAULT_SKILL_PERCENTS = [92, 86, 80, 88, 76, 84, 78, 82];

export function clampSkillPercent(value, fallback = 80) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

export function getDefaultSkillPercent(index = 0) {
  return DEFAULT_SKILL_PERCENTS[index % DEFAULT_SKILL_PERCENTS.length];
}

export function parseLevelItem(raw, index = 0) {
  if (raw && typeof raw === "object") {
    const label = String(raw.name ?? raw.label ?? "").trim();
    const pct = clampSkillPercent(
      raw.percent,
      getDefaultSkillPercent(index),
    );
    return {
      label,
      rawLabel: String(raw.name ?? raw.label ?? ""),
      percent: pct,
      dots: Math.max(1, Math.min(5, Math.round((pct / 100) * 5))),
    };
  }

  const text = String(raw || "").trim();
  const pctMatch = text.match(/(?:[-:|(\s]+)(\d{1,3})\s*%\)?$/);
  if (pctMatch) {
    const pct = clampSkillPercent(pctMatch[1]);
    const label = text.slice(0, pctMatch.index).trim() || text;
    return {
      label,
      rawLabel: label,
      percent: pct,
      dots: Math.max(1, Math.min(5, Math.round((pct / 100) * 5))),
    };
  }

  const dotMatch = text.match(/(?:[-:|(\s]+)([1-5])\s*\/\s*5\)?$/);
  if (dotMatch) {
    const dots = Number(dotMatch[1]);
    const label = text.slice(0, dotMatch.index).trim() || text;
    return {
      label,
      rawLabel: label,
      percent: dots * 20,
      dots,
    };
  }

  const pct = getDefaultSkillPercent(index);
  return {
    label: text,
    rawLabel: String(raw || ""),
    percent: pct,
    dots: index % 4 === 2 ? 3 : index % 2 === 0 ? 5 : 4,
  };
}

export function filterValidSkills(skills = []) {
  return (Array.isArray(skills) ? skills : []).filter(
    (item, idx) => parseLevelItem(item, idx).label.trim() !== "",
  );
}
