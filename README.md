# Reddit Image Comment Filter

**A Chrome extension for old.reddit.com and reddit.com.**

Automatically removes top-level comments that contain only images, GIFs, or image links with no text commentary — on both old Reddit and new Reddit.

---

## What it does

Scans parent-level comments on any Reddit post and silently removes any that contain only:
- Embedded images (`<img>` tags)
- Image links (i.redd.it, imgur, giphy, gfycat, redgifs, etc.)
- GIF links with no accompanying text

Comments with any meaningful text alongside an image are left untouched.

---

## How it works

- Runs automatically on page load — no button, no delay
- Works on all subreddits
- Only removes **top-level (parent) comments** — nested replies are untouched
- Handles dynamically loaded comments ("load more comments", infinite scroll)
- Supports both `old.reddit.com` and `www.reddit.com`

---

## Installation

### From the Chrome Web Store
*Coming soon.*

### Manual (Developer Mode)
1. Download or clone this repo
2. Go to `chrome://extensions` in Chrome
3. Enable **Developer mode** (top-right toggle)
4. Click **Load unpacked** and select this folder

---

## Files

| File | Purpose |
|------|---------|
| `manifest.json` | Extension config and content script rules |
| `shared.js` | Image detection logic shared by both content scripts |
| `content_old_reddit.js` | Targets top-level comments on old.reddit.com |
| `content_new_reddit.js` | Targets top-level shreddit-comment elements on reddit.com |
| `icon128.png` | Extension icon |

---

## Troubleshooting

### Comments not being removed
Open DevTools (F12) and check the Console for errors. The confirmed selectors are:
- **Old Reddit**: `.commentarea > .sitetable > .thing.comment` → body at `.entry .usertext .md`
- **New Reddit**: `shreddit-comment[depth="0"]`

If Reddit updates their markup, update the selectors in the relevant content script.

### A comment with text was removed
The detection logic strips image URLs and whitespace, then checks if anything meaningful remains. If a false positive occurs, open an issue with the comment structure and I'll tighten the regex.

---

## Contributing

PRs welcome. Reddit updates their frontend regularly — if selectors break, open an issue with the new DOM structure.

---

## Disclaimer

Not affiliated with Reddit. Reddit is a trademark of Reddit, Inc.

---

## License

[MIT](LICENSE)
