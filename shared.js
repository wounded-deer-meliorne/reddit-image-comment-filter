// shared.js
// Shared image-detection logic used by both old and new Reddit content scripts.

// ─── Image host patterns ──────────────────────────────────────────────────────
const IMAGE_URL_REGEX = new RegExp(
  '^https?://' +
  '(' +
    'i\\.redd\\.it' +
    '|preview\\.redd\\.it' +
    '|external-preview\\.redd\\.it' +
    '|i\\.imgur\\.com' +
    '|(?:[a-z0-9-]+\\.)?imgur\\.com' +
    '|(?:media[0-9]*\\.)?giphy\\.com' +
    '|(?:[a-z0-9-]+\\.)?gfycat\\.com' +
    '|(?:[a-z0-9-]+\\.)?redgifs\\.com' +
    '|(?:[a-z0-9-]+\\.)?redd\\.it' +
    '|v\\.redd\\.it' +
  ')/',
  'i'
);

const IMAGE_EXT_REGEX = /\.(jpe?g|png|gif|webp|gifv|mp4|svg)(\?.*)?$/i;

function isImageUrl(url) {
  if (!url) return false;
  return IMAGE_URL_REGEX.test(url) || IMAGE_EXT_REGEX.test(url.split('?')[0]);
}

// ─── Core detection ───────────────────────────────────────────────────────────
// Returns true if the element contains only image content and no meaningful text.
function isImageOnlyContent(el) {
  if (!el) return false;

  // Clone the element so we can mutate it without affecting the page
  const clone = el.cloneNode(true);

  // Track whether we found any image content
  let hasImageContent = false;

  // Remove all <img> tags — they are image content
  clone.querySelectorAll('img').forEach(img => {
    hasImageContent = true;
    img.remove();
  });

  // Remove all <a> tags that link to image URLs.
  // Crucially: remove the entire <a> element (including its display text like
  // "<image>") — not just the URL string from textContent.
  clone.querySelectorAll('a').forEach(a => {
    if (isImageUrl(a.href)) {
      hasImageContent = true;
      a.remove();
    }
  });

  // If no image content was found at all, this is a regular text comment
  if (!hasImageContent) return false;

  // What's left after removing all image elements?
  // Strip whitespace and check if anything meaningful remains.
  const remaining = (clone.textContent || '').replace(/\s+/g, '').trim();

  return remaining === '';
}
