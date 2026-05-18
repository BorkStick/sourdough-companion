# Deploying the Hybrid Apps Script - Step by Step

## What This Script Does

This is the **Option C: Hybrid** script that includes:

### ✅ **Current Features (Working Now)**
- Starter name (FIXED!)
- Start date
- Feedings (with amounts, ratios, observations)
- Activities (observations, milestones, issues)
- Reminders

### 🔮 **Future-Ready Fields (Empty columns for later)**
When you're ready to add these features to the app, they'll just work:

**Progress Sheet:**
- Temperature tracking
- Flour type (AP, whole wheat, rye)
- Location (counter/fridge)

**Feedings Sheet:**
- Temperature at feeding time
- Flour type used
- Rise time (hours to peak)
- Photo URL (link to pictures)

**Activities Sheet:**
- Temperature at observation
- Photo URL

**Reminders Sheet:**
- Completed status
- Completion timestamp

---

## Deployment Instructions

### Step 1: Open Your Google Sheet
1. Go to the Google Sheet you're using for sourdough tracking
2. Make sure you're logged into the correct account

### Step 2: Open Apps Script Editor
1. Click **Extensions** → **Apps Script**
2. You'll see the script editor

### Step 3: Replace the Code
1. **Delete everything** in the editor (select all with Ctrl+A / Cmd+A, then Delete)
2. Open the file `apps-script-hybrid.js` (the file I just created)
3. **Copy ALL the code** from that file
4. **Paste it** into the Apps Script editor
5. Click the **💾 Save** icon (or Ctrl+S / Cmd+S)
6. Name it "Sourdough API" if prompted

### Step 4: Test the Script (Optional but Recommended)
1. In the top toolbar, find the function dropdown (says "Select function")
2. Select **testScript** from the dropdown
3. Click the **▶️ Run** button
4. If prompted, click **Review permissions**
5. Choose your Google account
6. Click **Advanced** → **Go to Sourdough API (unsafe)**
7. Click **Allow**
8. Check your Google Sheet - you should see 4 new sheets with test data

### Step 5: Deploy as Web App
1. Click **Deploy** → **New deployment**
2. Click the gear icon ⚙️ next to "Select type"
3. Choose **Web app**
4. Configure these settings:
   - **Description**: "Sourdough Companion API - Hybrid v1"
   - **Execute as**: Me (your email)
   - **Who has access**: **Anyone** ⚠️ (This is critical!)
5. Click **Deploy**
6. Click **Authorize access** if prompted (same process as Step 4)
7. **Copy the Web App URL** - it should look like:
   ```
   https://script.google.com/macros/s/LONG_STRING_HERE/exec
   ```

### Step 6: Update Your Sourdough App
1. Open your Sourdough Companion app
2. Go to the **Get Started** tab
3. Find the **Cloud Sync with Google Sheets** section
4. Click **"✏️ Edit Connection"** button
5. Paste your Sheet ID (if not already there)
6. Open the **"Advanced: Add Apps Script URL"** dropdown
7. Paste the Web App URL you just copied
8. Click **"🔗 Connect Sheet"**

### Step 7: Test the Connection
1. Click **"Test Connection"** button
2. You should see: ✅ Apps Script URL is reachable
3. Set your start date and starter name in the app
4. Click **"🔄 Sync Now"**
5. Open your Google Sheet in another tab
6. You should see your data appear in the sheets!

---

## Verification Checklist

After deployment, verify these things work:

- [ ] Progress sheet shows starter name, start date, and current day
- [ ] Feedings sheet has your logged feedings
- [ ] Activities sheet has your observations
- [ ] Reminders sheet has your scheduled reminders
- [ ] Auto-sync status shows "✅ Enabled"
- [ ] Data syncs when you click "Sync Now"
- [ ] Opening app on another device shows your data (after connecting with same Sheet ID)

---

## What's Different from Before?

### Fixed Issues:
✅ Starter name now syncs properly  
✅ Better error handling  
✅ Formatted headers with colors  

### Added for Future:
🔮 Temperature fields (empty for now)  
🔮 Flour type fields (empty for now)  
🔮 Photo URL fields (empty for now)  
🔮 Rise time tracking (empty for now)  
🔮 Reminder completion tracking (empty for now)  

When you add these features to the app later, you won't need to touch the Apps Script again!

---

## Troubleshooting

### "Authorization required" error
- Redeploy: Deploy → Manage deployments → Edit → Deploy
- Make sure you authorize with the same account that owns the sheet

### "Failed to fetch" error
- Check "Who has access" is set to **Anyone** (not "Anyone with Google account")
- Make sure URL ends with `/exec` not `/dev`

### Starter name not showing
- Make sure you entered a name in the app
- Click "Sync Now" after entering the name
- Check the Progress sheet in Google Sheets - it should be in column A

### Data not syncing
- Verify the Apps Script URL is correct
- Try clicking "Test Connection" for specific error messages
- Check you're using the same Google account in both places

### Need to start over?
1. Delete the deployment: Deploy → Manage deployments → Delete
2. Delete all sheets in your Google Sheet (except Sheet1)
3. Follow steps 5-7 again with a fresh deployment

---

## Future Features You Can Now Add Easily

Because the Apps Script already supports these fields, you can add them to the app anytime:

### Temperature Tracking
Add a temperature input field when logging feedings/activities. It'll automatically sync!

### Flour Type Selection
Add a dropdown to select flour type (AP, whole wheat, rye). Already supported!

### Photo Upload
Add image upload that saves to Imgur/Google Drive, then saves the URL. Already supported!

### Rise Time Tracking
Add a timer or input for how long starter took to peak. Already supported!

Just add the fields to the HTML app, and they'll sync automatically. No more Apps Script changes needed!

---

## Support

If something isn't working:
1. Check the troubleshooting section above
2. Open your Google Sheet and verify the sheets were created
3. Check the Apps Script execution logs: View → Executions
4. Use the "Test Connection" button in the app for specific errors

---

**Ready to deploy? Follow the steps above and you'll be syncing across devices in 10 minutes!** 🥖✨