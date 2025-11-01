# Margin Control Chrome Extension

A Chrome extension that lets you control page margins/padding using vim-style keyboard shortcuts for a better reading experience.

## Features

- Trigger with `Ctrl+M`
- Use vim-style keys to adjust margins (padding):
  - `h` / `Shift+h` - Increase/decrease left margin
  - `j` / `Shift+j` - Increase/decrease bottom margin
  - `k` / `Shift+k` - Increase/decrease top margin
  - `l` / `Shift+l` - Increase/decrease right margin
- Press `m` to cycle through modes (html → body → container)
  - **html mode**: Applies to document root (works for most sites)
  - **body mode**: Applies to body element (alternative for some sites)
  - **container mode**: Applies to app containers like #app (for SPAs like WhatsApp Web)
- Press `s` to save current settings for this domain (margins + mode)
  - Settings are automatically restored when you revisit the site
  - Saved per domain (e.g., web.whatsapp.com, mail.google.com)
- Press `0` to reset all margins to 0
- Central hover panel shows current margin values and active mode
- Auto-dismisses after 3 seconds of inactivity
- Press `ESC` to manually dismiss

## Installation

### 1. Generate Icon Files (Required)

You need to create PNG icons from the provided SVG file. You can use one of these methods:

#### Option A: Using ImageMagick (command line)
```bash
convert icon.svg -resize 16x16 icon16.png
convert icon.svg -resize 48x48 icon48.png
convert icon.svg -resize 128x128 icon128.png
```

#### Option B: Using an online converter
1. Go to https://cloudconvert.com/svg-to-png
2. Upload `icon.svg`
3. Convert to PNG at sizes: 16x16, 48x48, and 128x128
4. Save as `icon16.png`, `icon48.png`, and `icon128.png`

#### Option C: Use any square PNG images
If you don't want to convert the SVG, you can use any square PNG images and rename them to `icon16.png`, `icon48.png`, and `icon128.png`.

### 2. Load the Extension in Chrome

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in the top right)
3. Click "Load unpacked"
4. Select the `chrome-read-mode` directory
5. The extension is now installed!

## Usage

1. Navigate to any webpage
2. Press `Ctrl+M` to activate
3. The margin control panel will appear in the center of the screen
4. Use the following keys:
   - `h` - increase left margin by 5%
   - `Shift+h` - decrease left margin by 5%
   - `j` - increase bottom margin by 5%
   - `Shift+j` - decrease bottom margin by 5%
   - `k` - increase top margin by 5%
   - `Shift+k` - decrease top margin by 5%
   - `l` - increase right margin by 5%
   - `Shift+l` - decrease right margin by 5%
   - `m` - cycle through modes (html → body → container)
   - `s` - save current settings for this domain
   - `0` - reset all margins to 0%
   - `ESC` - dismiss the panel
5. The panel will auto-dismiss after 3 seconds of inactivity

**Tips**:
- If margins don't seem to work on a specific site (like WhatsApp Web or Gmail), press `m` to cycle to a different mode!
- Once you find the right settings for a site, press `s` to save them. They'll be automatically applied next time you visit!
- Saved settings are per-domain, so web.whatsapp.com and mail.google.com have separate settings

## Files

- `manifest.json` - Extension configuration with keyboard shortcut definition
- `background.js` - Handles Chrome commands API for keyboard shortcuts
- `content.js` - Main logic for margin control and keyboard handling
- `styles.css` - Panel styling
- `icon.svg` - Source icon file
- `icon16.png`, `icon48.png`, `icon128.png` - Extension icons

## Customization

You can customize the following in `content.js`:

- `TIMEOUT_MS` - Auto-dismiss timeout (default: 3000ms)
- `MARGIN_STEP` - Increment/decrement percentage (default: 5%)
- Margin limits - Currently clamped between 0-50%

## Notes

- Padding is applied as percentages of the viewport (more stable than margins)
- Uses `box-sizing: border-box` to prevent layout shifts
- Three modes available for maximum compatibility:
  - **html mode** (default): Best for traditional websites
  - **body mode**: Alternative for sites with specific styling
  - **container mode**: Targets app containers (#app, .app, [role="main"]) for SPAs
- Settings persistence:
  - Saved settings are stored locally using Chrome's storage API
  - Settings are per-domain (hostname), not per-page
  - Unsaved changes reset when you refresh the page
  - Press `s` to save your preferred settings for each site
- The extension works on all websites
- Better for read mode than traditional margins - no scrollbar issues!
