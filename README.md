# Sourdough Companion

A single-page web app for tracking a sourdough starter from day one through the first bake. Guides you through the 14-day process with feeding reminders, a progress tracker, feeding logs, and optional Google Sheets sync for cross-device access.

## Features

- **14-day guide** — step-by-step instructions with inline reminders tied to your start date
- **Progress tracker** — shows current day, today's action, and next milestone
- **Feeding log** — records starter/flour/water amounts, ratios, and observations
- **Activity log** — quick notes for observations, milestones, and issues
- **Reminders** — auto-scheduled at 9 AM on each feeding day; can be toggled, rescheduled, or marked complete
- **Google Sheets sync** — pushes data to your own sheet on every change; pulls on page load

## Project Structure

```
sourdough-companion.html   # Main HTML
css/styles.css             # All styles
js/app.js                  # All application logic
apps-script-hybrid.js      # Google Apps Script backend (deploy separately)
```

## Running the App

Open `sourdough-companion.html` in a browser. No build step, no dependencies.

## Google Sheets Setup

Sheets sync is optional. Without it, data lives in `localStorage` only.

### 1. Create a Google Sheet

Go to [sheets.new](https://sheets.new) and create a new spreadsheet. Copy the Sheet ID from the URL:

```
https://docs.google.com/spreadsheets/d/SHEET_ID_HERE/edit
```

### 2. Deploy the Apps Script

1. In your sheet, go to **Extensions → Apps Script**
2. Delete any existing code and paste the contents of `apps-script-hybrid.js`
3. Save (Ctrl+S), then **Deploy → New deployment**
4. Set type to **Web app**, execute as **Me**, access to **Anyone**
5. Click **Deploy**, authorize when prompted, and copy the Web App URL

### 3. Connect the App

1. Open the app and click **Settings** (top right)
2. Paste your Sheet ID and the Apps Script URL
3. Click **Connect Sheet**

The app will immediately sync. From that point, every change (feeding logged, reminder toggled, start date set) pushes to the sheet automatically.

### Redeploying After Script Changes

If you update `apps-script-hybrid.js`, you must redeploy for changes to take effect:

**Deploy → Manage deployments → Edit → set version to "New version" → Deploy**

Simply saving the script file is not enough.

## Sheet Structure

| Sheet | Columns |
|-------|---------|
| Progress | Starter Name, Start Date, Current Day, Temperature, Flour Type, Location, Last Updated |
| Feedings | Timestamp, Starter (g), Flour (g), Water (g), Ratio, Observations |
| Activities | Timestamp, Type, Note |
| Reminders | Day, Scheduled Time, Message, Completed, Completed At |

## Troubleshooting

**Name not appearing in sheet** — make sure you've deployed the latest version of `apps-script-hybrid.js`. The old script only had 2 columns in the Progress sheet (Start Date, Last Updated). Delete the Progress tab and re-sync to get the full 7-column structure.

**Duplicate rows in Reminders** — caused by concurrent sync requests with an old script version. Deploy the latest script (uses `setValues` instead of `appendRow`) and manually clear the duplicate rows.

**"Who has access" must be Anyone** — not "Anyone with a Google account". The app fetches the script URL from the browser without authentication.

**Check what's being sent** — open DevTools console. The app logs `[push] starterName = ... | startDate = ...` on every sync so you can verify the payload.
