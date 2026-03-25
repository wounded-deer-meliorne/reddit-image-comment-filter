// content_new_reddit.js
// Removes top-level image-only comments on www.reddit.com (new Reddit / shreddit).
//
// New Reddit uses web components. Top-level comments are:
//   shreddit-comment[depth="0"]
//
// The comment body text lives inside the light DOM (slotted content),
// accessible via normal querySelector on the element.
//
// Since new Reddit is a SPA, we rely entirely on MutationObserver —
// comments are injected dynamically after navigation.

(function () {

  // ─── Process a single shreddit-comment element ─────────────────────────────
  function processComment(el) {
    if (el.dataset.rifProcessed) return;
    el.dataset.rifProcessed = '1';

    // Only target top-level comments (depth 0)
    if (el.getAttribute('depth') !== '0') return;

    // The comment body — try a few selectors since Reddit updates their markup
    const body =
      el.querySelector('[slot="comment-content"]') ||
      el.querySelector('div[id*="post-rtjson-content"]') ||
      el.querySelector('p') && el;  // fallback: inspect the whole element

    // Use the whole element if no specific body found — isImageOnlyContent
    // is safe to call on the full shreddit-comment since we only look at
    // text and links, and depth-0 siblings/children won't interfere.
    const target = body || el;

    if (isImageOnlyContent(target)) {
      // Remove the entire comment thread (el is the top-level comment)
      el.remove();
    }
  }

  // ─── Scan all current top-level comments ───────────────────────────────────
  function processAll() {
    document.querySelectorAll('shreddit-comment[depth="0"]').forEach(processComment);
  }

  // ─── MutationObserver — handles SPA navigation + dynamic comment loading ──
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== 1) continue;

        // Direct shreddit-comment insertion
        if (node.tagName === 'SHREDDIT-COMMENT') {
          processComment(node);
          continue;
        }

        // Batch insertion inside a container
        node.querySelectorAll?.('shreddit-comment[depth="0"]').forEach(processComment);
      }
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });

  // ─── Also run immediately for any already-rendered comments ───────────────
  processAll();

})();
