// This is a module that is intended to be loaded directly by the
// preview frame. It exports `takeScreenshot` by adding it as an
// attribute on window, which can be accessed from the main frame.

/* in ES 6 */
import domtoimage from "dom-to-image-more";

/** JPEG quality for flattened exports. High enough to be visually lossless
 *  on a print, far smaller than the PNG of the same canvas. */
const JPEG_QUALITY = 0.95;

/**
 * Give every repeated image in the export clone its own URL.
 *
 * dom-to-image-more inlines all images as data URLs, so art used in several
 * places (one banner as name banner and track banners, "Use for All") becomes
 * the same URL several times over. Desktop Firefox then shares one decoded
 * image between uses drawn at different sizes and gets the later ones wrong:
 * the track banner's last visible column is smeared across the transparent
 * strip at its right end. Only the export is affected, the preview is fine.
 *
 * A media-type parameter changes the URL without changing the image, so each
 * use is decoded on its own. The first use keeps its URL.
 *
 * @param {HTMLElement} clone  The clone dom-to-image-more is about to render.
 */
const separateRepeatedImages = (clone) => {
  const uses = new Map();
  const distinct = (url) => {
    const count = uses.get(url) || 0;
    uses.set(url, count + 1);
    return count === 0 ? url : url.replace(";base64,", `;use=${count};base64,`);
  };
  [clone, ...clone.querySelectorAll("*")].forEach((element) => {
    if (element.tagName === "IMG") {
      const src = element.getAttribute("src") || "";
      if (src.startsWith("data:")) {
        element.setAttribute("src", distinct(src));
      }
    }
    const background = element.style ? element.style.backgroundImage : "";
    if (background && background.includes("data:")) {
      element.style.backgroundImage = background.replace(
        /url\("(data:[^"]+)"\)/g,
        (match, url) => `url("${distinct(url)}")`
      );
    }
  });
};

/**
 * Render one element of the preview to a data URL.
 *
 * @param {string} selector  CSS selector for the element to capture.
 * @param {number} scale  Canvas pixels per CSS pixel.
 * @param {"png"|"jpeg"} format  "jpeg" flattens transparency onto white.
 * @returns {Promise<string>} data URL of the rendered image.
 */
window.takeScreenshot = async (selector, scale = 1, format = "png") => {
  const element = document.querySelector(selector);
  if (!element) {
    throw new Error(`nothing in the preview matches "${selector}"`);
  }
  const canvas = await domtoimage.toCanvas(element, {
    height: element.offsetHeight,
    width: element.offsetWidth,
    scale: scale,
    onclone: separateRepeatedImages,
  });
  if (format !== "jpeg") {
    return canvas.toDataURL();
  }
  // JPEG has no alpha channel, so flatten onto white first; otherwise
  // transparent regions (rounded card corners) come out black.
  const flat = document.createElement("canvas");
  flat.width = canvas.width;
  flat.height = canvas.height;
  const ctx = flat.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, flat.width, flat.height);
  ctx.drawImage(canvas, 0, 0);
  return flat.toDataURL("image/jpeg", JPEG_QUALITY);
};
