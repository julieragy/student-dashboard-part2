# CryptoVault Dashboard — JavaScript BOM & GitHub Assignment

A responsive crypto portfolio dashboard extended with browser features from the Student Dashboard Part 2 assignment. Built with HTML, CSS and vanilla JavaScript (no frameworks or libraries).

## Features
- Light/dark theme saved in `localStorage`, with first-visit preference from `matchMedia`.
- Saved, trimmed user name with confirmation before forgetting it.
- Task list with add, complete, delete, JSON persistence and All/Pending/Done filters.
- Task filter stored in the URL with `URLSearchParams` and updated with `history.replaceState`.
- Live clock and online/offline status banner.
- Safe task rendering with `textContent` and `replaceChildren()`.

## Run locally
1. Open this folder in VS Code.
2. Use the Live Server extension.
3. Right-click `index.html` and choose **Open with Live Server**.
4. Try `?filter=done`, `?filter=pending`, and `?filter=all` in the address bar.

## Test checklist
- Change theme, refresh, and confirm it stays selected.
- Save a name, refresh, and confirm the greeting is restored.
- Add a task, refresh, and confirm it remains.
- Add the task `<b>hello</b>` and confirm it appears as literal text.
- Switch filters and confirm the URL changes without a page reload.
- In Chrome DevTools → Network, enable/disable Offline and confirm the banner responds.

## GitHub Pages
After pushing to `main`, enable Pages from **Settings → Pages → Deploy from a branch → main → /(root)**.

**Live site:** Add your GitHub Pages URL here.

**Screenshot:** Add a screenshot of the finished dashboard here.
