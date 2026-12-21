import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const siteUrl = "https://kimliheng95-smos.github.io/khmer-life-helper";

const seoData = {
  "/": {
    title: "CV Builder | Khmer Life Helper",
    description:
      "Create a clear and professional CV in Khmer and English with 12 modern templates, live A4 preview, and instant PDF export.",
  },
  "/certificate": {
    title: "Certificate Maker | Khmer Life Helper",
    description:
      "Design and print clean, professional certificates in Khmer and English with 6 templates, custom seals, and instant PDF export.",
  },
  "/wedding": {
    title: "Khmer Wedding Invitation Maker | Khmer Life Helper",
    description:
      "Design traditional Khmer & English wedding invitation cards (Front Cover, Bilingual Inner Spread, Venue Map) with instant A4 PDF and JPG export.",
  },
};

function setMeta(name, content) {
  let element = document.querySelector(`meta[name="${name}"]`);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("name", name);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function setProperty(property, content) {
  let element = document.querySelector(`meta[property="${property}"]`);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("property", property);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function setCanonical(url) {
  let element = document.querySelector('link[rel="canonical"]');

  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }

  element.setAttribute("href", url);
}

function SEO() {
  const location = useLocation();

  useEffect(() => {
    const pathname = location.pathname || "/";
    const data = seoData[pathname] || seoData["/"];
    const canonicalUrl =
      pathname === "/" ? `${siteUrl}/` : `${siteUrl}${pathname}`;

    document.title = data.title;

    setMeta("description", data.description);
    setMeta("robots", "index, follow");

    setCanonical(canonicalUrl);

    setProperty("og:title", data.title);
    setProperty("og:description", data.description);
    setProperty("og:url", canonicalUrl);
    setProperty("og:type", "website");
    setProperty("og:site_name", "Khmer Life Helper");

    setMeta("twitter:title", data.title);
    setMeta("twitter:description", data.description);

    if (!location.hash) {
      window.scrollTo({
        top: 0,
        behavior: "auto",
      });
    }
  }, [location.pathname, location.hash]);

  return null;
}

export default SEO;
