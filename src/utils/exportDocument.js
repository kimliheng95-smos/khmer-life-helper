function sanitizeFileName(name, fallback) {
  const cleaned = String(name || "")
    .trim()
    .replace(/[<>:"/\\|?*]+/g, "")
    .replace(/\s+/g, "-");
  return cleaned || fallback;
}

function triggerBlobDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

const DECORATIVE_CLASS_RE =
  /(icon|dot|node|track|bar|deco|crescent|spacer|line|divider|corner|badge|pill|tag|ribbon|stripe|band|wave|avatar|photo|logo|seal)/i;

const KEEP_SIZE_CONTAINER_CLASS_RE =
  /(cv-paper|cert-paper|cert-frame-outer|wed-paper|wed-panel|wed-frame-outer|wed-map-diagram|avatar|photo|logo|seal|track|dots|wave|deco|band|stripe|corner|ribbon|divider|spacer|line|circle-icon|sq-icon|check-node|ring-icon|crescent)/i;

/**
 * Remove computed fixed width/height that modern-screenshot freezes onto text
 * nodes and text rows, preventing subpixel line wrapping from colliding with
 * the line below.
 */
function sanitizeClonedNodeForExport(cloned) {
  if (!cloned || cloned.nodeType !== 1 || !cloned.style) return;

  const tag = cloned.tagName;
  const cls = typeof cloned.className === "string" ? cloned.className : "";
  const parentCls =
    typeof cloned.parentElement?.className === "string"
      ? cloned.parentElement.className
      : "";

  if (tag === "SVG" || cloned.closest?.("svg")) {
    return;
  }

  if (
    tag === "P" ||
    tag === "H1" ||
    tag === "H2" ||
    tag === "H3" ||
    tag === "H4" ||
    tag === "H5" ||
    tag === "H6" ||
    tag === "STRONG" ||
    tag === "EM" ||
    tag === "SMALL" ||
    tag === "LI" ||
    tag === "A" ||
    tag === "B" ||
    tag === "U"
  ) {
    cloned.style.removeProperty("width");
    cloned.style.removeProperty("height");
    return;
  }

  if (tag === "SPAN") {
    if (
      !DECORATIVE_CLASS_RE.test(cls) &&
      !parentCls.includes("track") &&
      !parentCls.includes("dots") &&
      !parentCls.includes("divider")
    ) {
      cloned.style.removeProperty("width");
      cloned.style.removeProperty("height");
    }
    return;
  }

  if (
    (tag === "DIV" ||
      tag === "SECTION" ||
      tag === "HEADER" ||
      tag === "FOOTER" ||
      tag === "ASIDE" ||
      tag === "UL" ||
      tag === "OL") &&
    !KEEP_SIZE_CONTAINER_CLASS_RE.test(cls)
  ) {
    cloned.style.removeProperty("height");
  }
}

/**
 * Capture a CV or Certificate DOM node at canonical A4 dimensions and download as PDF or JPG.
 */
export async function exportDocument({
  element,
  width,
  height,
  contentScale = 1,
  orientation = "portrait",
  format = "pdf",
  fileName = "document",
  isCV = false,
}) {
  if (!element) {
    throw new Error("Preview element not ready");
  }

  const safeName = sanitizeFileName(
    fileName,
    isCV ? "my-cv" : "my-certificate",
  );
  const safeScale = Math.max(0.4, Math.min(1, Number(contentScale) || 1));
  const scaledWidth = Math.round(width / safeScale);
  const scaledHeight = Math.round(height / safeScale);

  const stage = document.createElement("div");
  if (isCV) {
    stage.setAttribute("data-cv-export", "true");
    stage.style.setProperty("--cv-content-scale", String(safeScale));
  }
  stage.style.cssText = [
    "position:fixed",
    "left:-12000px",
    "top:0",
    `width:${width}px`,
    `height:${height}px`,
    "overflow:hidden",
    "background:#ffffff",
    "z-index:-1",
    "pointer-events:none",
  ].join(";");
  if (isCV) {
    stage.style.setProperty("--cv-content-scale", String(safeScale));
  }

  const scaler = document.createElement("div");
  scaler.style.cssText = [
    `width:${scaledWidth}px`,
    `height:${scaledHeight}px`,
    "display:flex",
    "flex-direction:column",
    `transform:scale(${safeScale})`,
    "transform-origin:top left",
  ].join(";");

  const clone = element.cloneNode(true);
  clone.style.setProperty("width", "100%", "important");
  clone.style.setProperty("margin", "0", "important");
  clone.style.setProperty("box-shadow", "none", "important");
  clone.style.setProperty("border-radius", "0", "important");
  if (isCV) {
    clone.style.setProperty("min-height", `${scaledHeight}px`, "important");
    clone.style.setProperty("height", "auto", "important");
  } else {
    clone.style.setProperty("height", `${height}px`, "important");
    clone.style.setProperty("min-height", `${height}px`, "important");
  }

  scaler.appendChild(clone);
  stage.appendChild(scaler);
  document.body.appendChild(stage);

  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    const { domToJpeg } = await import("modern-screenshot");
    const jpegDataUrl = await domToJpeg(stage, {
      width,
      height,
      scale: 2,
      quality: 0.95,
      backgroundColor: "#ffffff",
      onCloneEachNode: sanitizeClonedNodeForExport,
    });

    if (format === "jpg") {
      const response = await fetch(jpegDataUrl);
      const blob = await response.blob();
      triggerBlobDownload(blob, `${safeName}.jpg`);
      return;
    }

    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF({
      orientation: orientation === "landscape" ? "landscape" : "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    pdf.addImage(
      jpegDataUrl,
      "JPEG",
      0,
      0,
      pageWidth,
      pageHeight,
      undefined,
      "FAST",
    );
    pdf.save(`${safeName}.pdf`);
  } finally {
    if (stage.parentNode) {
      stage.parentNode.removeChild(stage);
    }
  }
}
