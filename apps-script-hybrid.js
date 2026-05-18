// Sourdough Companion - Future-Proof Google Sheets Backend
// Option C: Hybrid - Current fields + reasonable future expansion
// Deploy this ONCE and you're done for a while!

// =============================================================================
// MAIN HANDLERS
// =============================================================================

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet();
  const data = JSON.parse(e.postData.contents);
  Logger.log('doPost received: starterName=' + data.starterName + ' startDate=' + data.startDate);

  try {
    // Update Progress sheet
    updateProgressSheet(sheet, data);
    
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
      currentDay: getCurrentDay(sheet),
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

// =============================================================================
// PROGRESS SHEET - Expanded with future fields
// =============================================================================

function updateProgressSheet(sheet, data) {
  let progressSheet = sheet.getSheetByName('Progress');
  
  if (!progressSheet) {
    progressSheet = sheet.insertSheet('Progress');
    // Headers with future-proof columns
    progressSheet.appendRow([
      'Starter Name',
      'Start Date', 
      'Current Day',
      'Temperature (°F)',
      'Flour Type',
      'Location',
      'Last Updated'
    ]);
    
    // Format header row
    const headerRange = progressSheet.getRange(1, 1, 1, 7);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#E8D5B5');
  }
  
  // Calculate current day if start date exists
  let currentDay = '';
  if (data.startDate) {
    const start = new Date(data.startDate);
    const today = new Date();
    const diffTime = Math.abs(today - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    currentDay = diffDays;
  }
  
  // Update row 2 with all data (existing + future fields)
  progressSheet.getRange(2, 1, 1, 7).setValues([[
    data.starterName || 'Unnamed Starter',
    data.startDate || '',
    currentDay,
    data.temperature || '', // Future: room temperature
    data.flourType || '',   // Future: flour type being used
    data.location || '',    // Future: counter/fridge location
    new Date().toISOString()
  ]]);
}

function getStarterName(sheet) {
  const progressSheet = sheet.getSheetByName('Progress');
  if (!progressSheet || progressSheet.getLastRow() < 2) return null;
  return progressSheet.getRange(2, 1).getValue();
}

function getStartDate(sheet) {
  const progressSheet = sheet.getSheetByName('Progress');
  if (!progressSheet || progressSheet.getLastRow() < 2) return null;
  return progressSheet.getRange(2, 2).getValue();
}

function getCurrentDay(sheet) {
  const progressSheet = sheet.getSheetByName('Progress');
  if (!progressSheet || progressSheet.getLastRow() < 2) return null;
  return progressSheet.getRange(2, 3).getValue();
}

// =============================================================================
// FEEDINGS SHEET - Expanded with future fields
// =============================================================================

function updateFeedingsSheet(sheet, feedings) {
  let feedingSheet = sheet.getSheetByName('Feedings');
  
  if (!feedingSheet) {
    feedingSheet = sheet.insertSheet('Feedings');
    // Headers with future-proof columns
    feedingSheet.appendRow([
      'Timestamp',
      'Starter (g)',
      'Flour (g)',
      'Water (g)',
      'Ratio',
      'Observations',
      'Temperature (°F)',  // Future
      'Flour Type',        // Future
      'Rise Time (hrs)',   // Future
      'Photo URL'          // Future
    ]);
    
    // Format header row
    const headerRange = feedingSheet.getRange(1, 1, 1, 10);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#E8D5B5');
  }
  
  // Clear existing data (keep headers)
  if (feedingSheet.getLastRow() > 1) {
    feedingSheet.getRange(2, 1, feedingSheet.getLastRow() - 1, 10).clearContent();
  }

  // Write all rows at once
  if (feedings.length > 0) {
    const rows = feedings.map(feeding => {
      const ratio = `1:${Math.round(feeding.flour / feeding.starter)}:${Math.round(feeding.water / feeding.starter)}`;
      return [
        feeding.time,
        feeding.starter,
        feeding.flour,
        feeding.water,
        ratio,
        feeding.observations || '',
        feeding.temperature || '',
        feeding.flourType || '',
        feeding.riseTime || '',
        feeding.photoUrl || ''
      ];
    });
    feedingSheet.getRange(2, 1, rows.length, 10).setValues(rows);
  }
}

function getFeedings(sheet) {
  const feedingSheet = sheet.getSheetByName('Feedings');
  if (!feedingSheet || feedingSheet.getLastRow() < 2) return [];
  
  const data = feedingSheet.getRange(2, 1, feedingSheet.getLastRow() - 1, 10).getValues();
  return data.map(row => ({
    time: row[0],
    starter: row[1],
    flour: row[2],
    water: row[3],
    observations: row[5],
    temperature: row[6],    // Future field
    flourType: row[7],      // Future field
    riseTime: row[8],       // Future field
    photoUrl: row[9]        // Future field
  }));
}

// =============================================================================
// ACTIVITIES SHEET - Expanded with future fields
// =============================================================================

function updateActivitiesSheet(sheet, activities) {
  let activitySheet = sheet.getSheetByName('Activities');
  
  if (!activitySheet) {
    activitySheet = sheet.insertSheet('Activities');
    // Headers with future-proof columns
    activitySheet.appendRow([
      'Timestamp',
      'Type',
      'Note',
      'Temperature (°F)',  // Future
      'Photo URL'          // Future
    ]);
    
    // Format header row
    const headerRange = activitySheet.getRange(1, 1, 1, 5);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#E8D5B5');
  }
  
  // Clear existing data (keep headers)
  if (activitySheet.getLastRow() > 1) {
    activitySheet.getRange(2, 1, activitySheet.getLastRow() - 1, 5).clearContent();
  }

  // Write all rows at once
  if (activities.length > 0) {
    const rows = activities.map(activity => [
      activity.timestamp,
      activity.type,
      activity.note,
      activity.temperature || '',
      activity.photoUrl || ''
    ]);
    activitySheet.getRange(2, 1, rows.length, 5).setValues(rows);
  }
}

function getActivities(sheet) {
  const activitySheet = sheet.getSheetByName('Activities');
  if (!activitySheet || activitySheet.getLastRow() < 2) return [];
  
  const data = activitySheet.getRange(2, 1, activitySheet.getLastRow() - 1, 5).getValues();
  return data.map(row => ({
    timestamp: row[0],
    type: row[1],
    note: row[2],
    temperature: row[3],  // Future field
    photoUrl: row[4]      // Future field
  }));
}

// =============================================================================
// REMINDERS SHEET - Expanded with future fields
// =============================================================================

function updateRemindersSheet(sheet, reminders) {
  let reminderSheet = sheet.getSheetByName('Reminders');
  
  if (!reminderSheet) {
    reminderSheet = sheet.insertSheet('Reminders');
    // Headers with future-proof columns
    reminderSheet.appendRow([
      'Day',
      'Scheduled Time',
      'Message',
      'Completed',      // Future
      'Completed At'    // Future
    ]);
    
    // Format header row
    const headerRange = reminderSheet.getRange(1, 1, 1, 5);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#E8D5B5');
  }
  
  // Clear existing data (keep headers)
  if (reminderSheet.getLastRow() > 1) {
    reminderSheet.getRange(2, 1, reminderSheet.getLastRow() - 1, 5).clearContent();
  }

  // Write all rows at once
  if (reminders.length > 0) {
    const rows = reminders.map(reminder => [
      reminder.day,
      reminder.time,
      reminder.message,
      reminder.completed || false,
      reminder.completedAt || ''
    ]);
    reminderSheet.getRange(2, 1, rows.length, 5).setValues(rows);
  }
}

function getReminders(sheet) {
  const reminderSheet = sheet.getSheetByName('Reminders');
  if (!reminderSheet || reminderSheet.getLastRow() < 2) return [];
  
  const data = reminderSheet.getRange(2, 1, reminderSheet.getLastRow() - 1, 5).getValues();
  return data.map(row => ({
    day: row[0],
    time: row[1],
    message: row[2],
    completed: row[3],      // Future field
    completedAt: row[4]     // Future field
  }));
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

// Test function - run this to verify the script works
function testScript() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet();
  
  // Test data
  const testData = {
    starterName: "Test Starter",
    startDate: "2024-01-15",
    feedings: [{
      time: new Date().toISOString(),
      starter: 20,
      flour: 100,
      water: 100,
      observations: "Test feeding"
    }],
    activities: [{
      timestamp: new Date().toISOString(),
      type: "observation",
      note: "Test activity"
    }],
    reminders: [{
      day: 8,
      time: new Date().toISOString(),
      message: "Test reminder"
    }]
  };
  
  // Update all sheets
  updateProgressSheet(sheet, testData);
  updateFeedingsSheet(sheet, testData.feedings);
  updateActivitiesSheet(sheet, testData.activities);
  updateRemindersSheet(sheet, testData.reminders);
  
  Logger.log("Test completed! Check your sheets.");
}
