# Sourdough Companion - Project Overview

## Project Description
A web-based sourdough starter companion app that helps users track their starter's progress through the 14-day creation process (Ben Starr's Ultimate Food Geek method), log feedings and activities, set reminders, and optionally sync data across devices using Google Sheets.

## File Structure
```
/mnt/user-data/outputs/
├── sourdough-companion.html          # Main app (self-contained HTML/CSS/JS)
└── google-sheets-setup-guide.md      # Setup instructions for cloud sync
```

## Key Features

### ✅ Completed Features
1. **Progress Tracker** - 14-day timeline with daily guidance
2. **Day Counter** - Shows current day and what action is needed today
3. **Feeding Logger** - Track amounts, ratios, and observations
4. **Activity Log** - Quick notes for observations, issues, milestones
5. **Reminders** - Browser push notifications for feeding times
6. **Schedule Calculator** - Work backwards from bake time
7. **Feeding Timer** - Countdown timer with visual display
8. **Troubleshooting Guide** - Common issues and solutions
9. **Data Persistence** - localStorage with backup/restore
10. **Google Sheets Integration** - Cloud sync (optional)

### 🎨 Design
- Warm, organic aesthetic with wheat/crust color palette
- Custom fonts: Crimson Pro (display), DM Sans (body)
- Smooth animations and transitions
- Mobile-responsive layout
- Toast notifications for sync status

### 💾 Data Management

#### Local Storage (Always Active)
- Start date and progress
- Feeding logs with ratios
- Activity entries
- Reminder schedules
- Stored in browser localStorage
- Download backup as JSON
- Restore from JSON backup

#### Cloud Sync (Optional - Requires Setup)
- Google Sheets as backend database
- Apps Script for API endpoint
- Auto-sync every 30 seconds (when Apps Script configured)
- Manual sync without Apps Script
- Cross-device synchronization
- Data stored in user's own Google Sheet

## Technical Stack
- **Frontend**: Pure HTML5, CSS3, JavaScript (no frameworks)
- **Storage**: localStorage API
- **Cloud**: Google Sheets + Apps Script (optional)
- **Notifications**: Web Notifications API
- **Design**: Custom CSS with CSS variables

## Recipe/Method Being Followed
**Ben Starr's "Easiest Way to Create Sourdough Starter"**
- Source: https://ultimatefoodgeek.com/2024/03/18/the-easiest-way-to-create-sourdough-starter/
- Day 1: Initial mix (113g flour + 113g water)
- Days 2-7: Wait for hooch (liquid on top)
- Day 8: First feeding (discard half, add 113g flour + 113g water)
- Day 10: Second feeding
- Day 12: Third feeding  
- Day 14: Test and bake
- Ratio: Always 1:1 (equal parts flour and water)
- Unique: Minimal intervention, longer intervals between feedings

## Data Schema

### Start Date & Name
```javascript
{
  starterStartDate: "YYYY-MM-DD",
  starterName: "string" (optional)
}
```

### Feedings
```javascript
{
  time: Date,
  starter: number (grams),
  flour: number (grams),
  water: number (grams),
  observations: string
}
```

### Activities
```javascript
{
  type: "observation" | "feeding" | "milestone" | "issue" | "success",
  note: string,
  timestamp: ISO8601 string
}
```

### Reminders
```javascript
{
  day: number (8, 10, 12, or 14),
  time: ISO8601 string,
  message: string
}
```

### Google Sheets Config
```javascript
{
  sheetId: string,
  scriptUrl: string | null,
  connected: boolean,
  lastSync: ISO8601 string | null
}
```

## Google Sheets Structure

When synced, creates 4 sheets:

### Progress Sheet
| Start Date | Last Updated |
|------------|--------------|
| 2024-01-15 | 2024-01-20... |

### Feedings Sheet
| Timestamp | Starter (g) | Flour (g) | Water (g) | Ratio | Observations |
|-----------|-------------|-----------|-----------|-------|--------------|
| ...       | 20          | 100       | 100       | 1:5:5 | Bubbly       |

### Activities Sheet
| Timestamp | Type | Note |
|-----------|------|------|
| ...       | observation | Lots of bubbles today! |

### Reminders Sheet
| Day | Scheduled Time | Message |
|-----|----------------|---------|
| 8   | ...            | Day 8: Time for your first feeding! |

## Known Issues & Limitations

### Current Limitations
1. Browser notifications require user permission
2. Reminders only work while browser is running
3. localStorage limited to ~5-10MB per domain
4. Apps Script has CORS limitations (uses no-cors mode)
5. No offline PWA support (yet)

### Browser Compatibility
- ✅ Chrome/Edge (full support)
- ✅ Firefox (full support)
- ✅ Safari (full support)
- ⚠️ Mobile browsers (works but notifications may be limited)

## Future Enhancement Ideas

### Priority Enhancements
- [ ] PWA support for offline use
- [ ] Photo upload for starter progress
- [ ] Recipe calculator (based on starter amount)
- [ ] Discard recipe suggestions
- [ ] Temperature tracking
- [ ] Export data as PDF report

### Nice to Have
- [ ] Dark mode
- [ ] Multiple starter profiles
- [ ] Community features (share progress)
- [ ] Integration with recipe apps
- [ ] Siri/Google Assistant shortcuts
- [ ] Apple Health integration (for reminders)

## Development Notes

### Adding New Features
1. Update relevant section in HTML
2. Add JavaScript functions at bottom of script tag
3. Update localStorage keys if needed
4. Test backup/restore with new data
5. Update Google Sheets schema if syncing new data

### Testing Checklist
- [ ] Start date tracking across day changes
- [ ] Feeding log with various ratios
- [ ] Activity log with all types
- [ ] Reminders set and trigger
- [ ] Backup download/restore
- [ ] Google Sheets connection (with/without Apps Script)
- [ ] Sync status messages
- [ ] Mobile responsive layout

### Code Organization
```javascript
// Main sections in <script> tag:
1. Google Sheets Integration (~200 lines)
2. Storage & Backup Functions (~150 lines)
3. Activity Logging (~100 lines)
4. Notifications & Reminders (~150 lines)
5. Day Tracker (~100 lines)
6. Feeding Logger (~80 lines)
7. Schedule Calculator (~50 lines)
8. Timer Functions (~50 lines)
9. Tab Switching (~20 lines)
10. Page Load Init (~50 lines)
```

## Deployment

### As Standalone File
1. Open `sourdough-companion.html` in any browser
2. Works immediately (no server needed)
3. Can be hosted on any web server
4. No build process required

### Hosting Options
- GitHub Pages (free)
- Netlify (free)
- Vercel (free)
- Any web host (upload single HTML file)
- Local file (works offline without sync)

## Support Documentation
- Main app: `sourdough-companion.html`
- Setup guide: `google-sheets-setup-guide.md`
- This file: `sourdough-project.md`

## Contact/Credits
- Recipe: Ben Starr (Ultimate Food Geek)
- App: Custom built for sourdough enthusiasts
- Design: Warm, organic aesthetic with artisanal feel

---

## Quick Start for Development

### Making Changes
```bash
# Edit the HTML file
nano /mnt/user-data/outputs/sourdough-companion.html

# Test in browser (just open the file)
# No build step needed!

# Download new version
# Files auto-save to /mnt/user-data/outputs/
```

### Common Modifications

**Change colors:**
```css
:root {
  --wheat: #E8D5B5;      /* Light tan background */
  --crust: #C4985F;       /* Medium brown */
  --dark-crust: #8B6F47;  /* Dark brown */
  --cream: #FAF6F0;       /* Off-white */
  /* etc... */
}
```

**Adjust feeding ratios:**
```javascript
// In the "Feed & Maintain" tab section
// Update the tip section with new ratios
```

**Add new activity types:**
```javascript
const typeEmoji = {
  observation: '👀',
  feeding: '🍽️',
  milestone: '🎉',
  issue: '⚠️',
  success: '✅',
  // Add new type here
};
```

**Modify auto-sync interval:**
```javascript
// In startAutoSync() function
// Change 30000 to desired milliseconds
autoSyncInterval = setInterval(async () => {
  // ...
}, 30000); // 30 seconds
```

---

Last Updated: Current session
Status: ✅ Fully functional with optional cloud sync