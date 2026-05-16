# BASE - Personal New Tab (Chrome Extension)

BASE is a clean Chrome New Tab replacement built with Manifest V3.

![BASE screenshot](./assets/base-preview.png)

## Features

- Large clock + greeting
- Weather block (location-based)
- App sections: `Personal`, `Work`, `Study`, `Random`
- Add / edit / delete apps
- Drag-and-drop app sorting
- Drag-and-drop section sorting
- Collapse/expand sections
- Theme presets
- "Today's focus"
- Search in your own app links

## Install locally (Load unpacked)

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select this extension folder (`base-new-tab` or your local folder name)
5. Open a new tab

## Make it yours

### Change default name

Open `app.js` and edit:

`DEFAULT_STATE.userName`

Example:

```js
userName: "Alex";
```

### Change starter apps

In `app.js`:

- `BOOKMARK_PRESET_APPS` controls starter links
- `DEFAULT_STATE.apps` controls the default local app list

You can also just edit apps directly in the UI after installation.

## Privacy

- Data is stored locally in `chrome.storage.local` (fallback: `localStorage`)
- No backend
- No account/login required

## Share with friends

Your friends can clone/download this repository and install it with **Load unpacked**.

## License

MIT (see `LICENSE`)
