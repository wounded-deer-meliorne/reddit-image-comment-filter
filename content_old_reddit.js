// content_old_reddit.js
// Removes top-level image-only comments on old.reddit.com.
//
// Old Reddit DOM structure (top-level comment):
//   .commentarea
//     .sitetable.nestedlisting  (or .sitetable)
//       .thing.comment          ← top-level comment (no .child class on parent)
//         .entry
//           .usertext
//             .md               ← comment body we inspect

(function () {
  if (!window.location.pathname.includes('/comments/')) return;

  // ─── Process a single top-level comment ────────────────────────────────────
  function processComment(thing) {
    // Skip if already processed
    if (thing.dataset.rifProcessed) return;
    thing.dataset.rifProcessed = '1';

    // Guard: must be a comment, not a "more comments" loader
    if (!thing.classList.contains('comment')) return;

    // The comment body
    const md = thing.querySelector('.entry .usertext .md');
    if (!md) return;

    if (isImageOnlyContent(md)) {
      // Remove completely — as if it was never there
      thing.remove();
    }
  }

  // ─── Find and process all current top-level comments ──────────────────────
  // Top-level comments live directly inside .nestedlisting (or .sitetable)
  // under .commentarea. We only target depth-0 by selecting direct children.
  function processAll() {
    const nestedListing =
      document.querySelector('.commentarea > .sitetable') ||
      document.querySelector('.commentarea .nestedlisting');

    if (!nestedListing) return;

    // Direct children .thing.comment = top-level comments only
    const topLevelComments = nestedListing.querySelectorAll(
      ':scope > .thing.comment'
    );

    topLevelComments.forEach(processComment);
  }

  // ─── Run immediately ───────────────────────────────────────────────────────
  processAll();

  // ─── MutationObserver for "load more comments" ────────────────────────────
  // Old Reddit dynamically inserts more comments when you click "load more".
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== 1) continue;

        // Newly added top-level comment
        if (node.classList?.contains('comment') && node.classList?.contains('thing')) {
          processComment(node);
        }

        // Batch of comments inserted inside a listing
        if (node.classList?.contains('sitetable') || node.classList?.contains('listing')) {
          node.querySelectorAll(':scope > .thing.comment').forEach(processComment);
        }
      }
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
})();
