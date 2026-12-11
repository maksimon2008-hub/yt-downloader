# YT Downloader

A Manifest V3 browser extension prototype for managing downloads of media files you are authorized to download.

## Current scope

- Premium dark popup UI (Russian).
- Detects the active YouTube watch page and displays its title and URL.
- Adds a small helper button to YouTube watch pages to open the extension.
- Downloads direct media-file URLs supplied by the user through the browser Downloads API.
- Tracks download progress and recent downloads in the popup.

## Important limitation

This extension does **not** extract YouTube video/audio streams, bypass DRM, circumvent access controls, or automate downloads in violation of YouTube's terms. YouTube does not provide a general public API for downloading arbitrary videos. For videos you own, use YouTube Studio's official download feature. The extension's direct-file downloader is for media URLs you have permission to download.

## Install for development

1. Open `edge://extensions` or `chrome://extensions`.
2. Enable **Developer mode**.
3. Choose **Load unpacked**.
4. Select this repository folder.

After pulling changes, press the extension's **Reload** button on the extensions page.

## Project structure

- `manifest.json` — Manifest V3 configuration.
- `popup.html`, `popup.css`, `popup.js` — popup interface.
- `background.js` — download handling and progress events.
- `content.js` — YouTube page detection and helper button.

No external libraries or build step are required.
