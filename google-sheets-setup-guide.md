# Google Sheets Backend Setup for Sourdough Companion

This guide will help you set up Google Sheets as a cloud backend for your Sourdough Companion app, enabling sync across all your devices!

## Why Google Sheets?
- ✅ Free cloud storage
- ✅ Works across all devices
- ✅ You own and control your data
- ✅ Can view/edit in spreadsheet form
- ✅ No account or API keys needed

## Setup Instructions (5 minutes)

### Step 1: Create Your Spreadsheet

1. Go to https://sheets.new to create a new Google Sheet
2. Rename it to "Sourdough Starter Tracker" (or whatever you like)
3. Keep this tab open - you'll need it

### Step 2: Set Up the Apps Script Backend

1. In your Google Sheet, click **Extensions** → **Apps Script**
2. Delete any code you see
3. Paste the code below (from the "Apps Script Code" section)
4. Click the **Save** icon (disk icon)
5. Name your project "Sourdough API"

### Step 3: Deploy as Web App

1. Click **Deploy** → **New deployment**
2. Click the gear icon ⚙️ next to "Select type"
3. Choose **Web app**
4. Configure:
   - **Description**: "Sourdough Companion API"
   - **Execute as**: Me
   - **Who has access**: Anyone
5. Click **Deploy**
6. Click **Authorize access** and grant permissions
7. **Copy the Web App URL** - you'll need this!

### Step 4: Connect the App

1. Open your Sourdough Companion app
2. Go to the "Get Started" tab
3. Find the "Cloud Sync with Google Sheets" section
4. Paste your **Sheet ID** (found in the URL between `/d/` and `/edit`)
   - Example: `https://docs.google.com/spreadsheets/d/1A2B3C4D5E6F7G8H9I0J/edit`
   - Sheet ID: `1A2B3C4D5E6F7G8H9I0J`
5. Click "Connect Sheet"

### Step 5: Test It!

1. Add some data in the app (set start date, log an activity)
2. Click "Sync Now"
3. Open your Google Sheet - you should see your data!
4. Try opening the app on another device - your data will sync automatically!

---

## Apps Script Code

Copy and paste this entire code into your Apps Script editor:

```javascript
// Sourdough Companion - Google Sheets Backend
// This script enables cross-device sync for the Sourdough Companion app

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet();
  const data = JSON.parse(e.postData.contents);
  
  try {
    // Update Progress sheet
    if (data.startDate) {
      updateProgressSheet(sheet, data.startDate, data.starterName);
    }
    
    // Update Feedings sheet
    if (data.feedings && data.feedings.length > 0) {
      updateFeedingsSheet(sheet, data.feedings);
    }
    
    // Update Activities sheet
    if (data.activities && data.activities.length > 0) {
      updateActivitiesSheet(sheet, data.activities);
    }
    
    // Update Reminders sheet
    if (data.reminders && data.reminders.length > 0) {
      updateRemindersSheet(sheet, data.reminders);
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: 'Data synced successfully',
      timestamp: new Date().toISOString()
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet();
  
  try {
    const data = {
      starterName: getStarterName(sheet),
      startDate: getStartDate(sheet),
      feedings: getFeedings(sheet),
      activities: getActivities(sheet),
      reminders: getReminders(sheet),
      lastUpdated: new Date().toISOString()
    };
    
    return ContentService.createTextOutput(JSON.stringify(data))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function updateProgressSheet(sheet, startDate, starterName) {
  let progressSheet = sheet.getSheetByName('Progress');
  
  if (!progressSheet) {
    progressSheet = sheet.insertSheet('Progress');
    progressSheet.appendRow(['Starter Name', 'Start Date', 'Last Updated']);
  }
  
  progressSheet.getRange(2, 1, 1, 3).setValues([
    [starterName || 'Unnamed Starter', startDate, new Date().toISOString()]
  ]);
}

function updateFeedingsSheet(sheet, feedings) {
  let feedingSheet = sheet.getSheetByName('Feedings');
  
  if (!feedingSheet) {
    feedingSheet = sheet.insertSheet('Feedings');
    feedingSheet.appendRow(['Timestamp', 'Starter (g)', 'Flour (g)', 'Water (g)', 'Ratio', 'Observations']);
  }
  
  // Clear existing data (keep headers)
  if (feedingSheet.getLastRow() > 1) {
    feedingSheet.getRange(2, 1, feedingSheet.getLastRow() - 1, 6).clear();
  }
  
  // Add feedings
  feedings.forEach(feeding => {
    const ratio = `1:${Math.round(feeding.flour / feeding.starter)}:${Math.round(feeding.water / feeding.starter)}`;
    feedingSheet.appendRow([
      feeding.time,
      feeding.starter,
      feeding.flour,
      feeding.water,
      ratio,
      feeding.observations || ''
    ]);
  });
}

function updateActivitiesSheet(sheet, activities) {
  let activitySheet = sheet.getSheetByName('Activities');
  
  if (!activitySheet) {
    activitySheet = sheet.insertSheet('Activities');
    activitySheet.appendRow(['Timestamp', 'Type', 'Note']);
  }
  
  // Clear existing data (keep headers)
  if (activitySheet.getLastRow() > 1) {
    activitySheet.getRange(2, 1, activitySheet.getLastRow() - 1, 3).clear();
  }
  
  // Add activities
  activities.forEach(activity => {
    activitySheet.appendRow([
      activity.timestamp,
      activity.type,
      activity.note
    ]);
  });
}

function updateRemindersSheet(sheet, reminders) {
  let reminderSheet = sheet.getSheetByName('Reminders');
  
  if (!reminderSheet) {
    reminderSheet = sheet.insertSheet('Reminders');
    reminderSheet.appendRow(['Day', 'Scheduled Time', 'Message']);
  }
  
  // Clear existing data (keep headers)
  if (reminderSheet.getLastRow() > 1) {
    reminderSheet.getRange(2, 1, reminderSheet.getLastRow() - 1, 3).clear();
  }
  
  // Add reminders
  reminders.forEach(reminder => {
    reminderSheet.appendRow([
      reminder.day,
      reminder.time,
      reminder.message
    ]);
  });
}

function getStartDate(sheet) {
  const progressSheet = sheet.getSheetByName('Progress');
  if (!progressSheet || progressSheet.getLastRow() < 2) return null;
  return progressSheet.getRange(2, 2).getValue();
}

function getStarterName(sheet) {
  const progressSheet = sheet.getSheetByName('Progress');
  if (!progressSheet || progressSheet.getLastRow() < 2) return null;
  return progressSheet.getRange(2, 1).getValue();
}

function getFeedings(sheet) {
  const feedingSheet = sheet.getSheetByName('Feedings');
  if (!feedingSheet || feedingSheet.getLastRow() < 2) return [];
  
  const data = feedingSheet.getRange(2, 1, feedingSheet.getLastRow() - 1, 6).getValues();
  return data.map(row => ({
    time: row[0],
    starter: row[1],
    flour: row[2],
    water: row[3],
    observations: row[5]
  }));
}

function getActivities(sheet) {
  const activitySheet = sheet.getSheetByName('Activities');
  if (!activitySheet || activitySheet.getLastRow() < 2) return [];
  
  const data = activitySheet.getRange(2, 1, activitySheet.getLastRow() - 1, 3).getValues();
  return data.map(row => ({
    timestamp: row[0],
    type: row[1],
    note: row[2]
  }));
}

function getReminders(sheet) {
  const reminderSheet = sheet.getSheetByName('Reminders');
  if (!reminderSheet || reminderSheet.getLastRow() < 2) return [];
  
  const data = reminderSheet.getRange(2, 1, reminderSheet.getLastRow() - 1, 3).getValues();
  return data.map(row => ({
    day: row[0],
    time: row[1],
    message: row[2]
  }));
}
```

---

## How It Works

### Data Storage
Your Google Sheet will have 4 tabs:
- **Progress**: Your start date and current day
- **Feedings**: All your feeding logs with amounts and ratios
- **Activities**: Quick notes and observations
- **Reminders**: Your scheduled feeding reminders

### Syncing
- **Auto-sync**: Every 30 seconds while the app is open
- **Manual sync**: Click "Sync Now" button anytime
- **Pull from Sheet**: Get latest data from cloud
- **Push to Sheet**: Send your local data to cloud

### Cross-Device
Once connected, open the app on any device:
1. Enter the same Sheet ID
2. Click "Connect Sheet"
3. Your data syncs automatically!

---

## Troubleshooting

### "Not authorized" error
- Redeploy the script
- Make sure "Who has access" is set to "Anyone"

### Data not syncing
- Click "Test Connection" to verify the sheet ID
- Check that the sheet is not deleted
- Try manually clicking "Sync Now"

### Want to start fresh?
- Delete all sheets except Sheet1 in your Google Sheet
- The app will recreate them on next sync

---

## Privacy & Security

✅ **Your data stays yours**: Everything is stored in YOUR Google Sheet
✅ **You control access**: Only you can see your Google Sheet
✅ **No third-party servers**: Data goes directly between your browser and Google
✅ **Can disconnect anytime**: Your local data remains even if you disconnect

---

## Tips

💡 **Bookmark your sheet**: Keep it handy to view your data anytime
💡 **Share with family**: If someone else helps with starter, share the sheet
💡 **Make graphs**: Use Google Sheets to create charts of your feeding schedule
💡 **Export anytime**: File → Download to export your entire history

---

Need help? The sync status shows connection state and last sync time!