# Tendo's Tech Tickets (GitHub Pages + Firebase)

Two pages:

- `index.html` is the public link. Anyone can make a ticket while you have issuing switched ON.
- `admin.html` is yours. Sign in with Google to see the ticket count, the names, switch issuing ON or OFF, remove tickets, and handle entry at the gate.

Only the admin Google account can read tickets or change anything. Visitors can only create a new ticket, and only while issuing is ON. Switching OFF takes effect straight away, even for people who already have the link open.

## Setup (about 15 minutes, free)

### 1. Create the database
1. Go to https://console.firebase.google.com and click **Create a project** (name it anything, turn Google Analytics off).
2. Left menu, **Build > Firestore Database > Create database**. Pick a location near you, choose **Production mode**.

### 2. Turn on admin sign in
1. **Build > Authentication > Get started > Sign-in method > Google > Enable** (pick your support email, Save).
2. Later, after step 5, come back to **Authentication > Settings > Authorized domains > Add domain** and add `YOURNAME.github.io`.

### 3. Connect the site to your project
1. **Project settings (gear icon) > General > Your apps > Web (`</>`)**, register an app (no hosting).
2. Copy the `firebaseConfig` values into `firebase-config.js` (apiKey, authDomain, projectId, appId).

### 4. Lock it down (important)
1. **Firestore Database > Rules**.
2. Paste the contents of `firestore.rules`.
3. Replace `REPLACE_WITH_YOUR_ADMIN_EMAIL` with the Google email you will sign in with on `admin.html`.
4. Click **Publish**.

### 5. Put it on GitHub
1. Create a repository on GitHub and upload all these files to the main branch.
2. **Settings > Pages > Build and deployment > Deploy from a branch > main > / (root) > Save**.
3. After a minute your site is at `https://YOURNAME.github.io/REPOSITORY/`.
   - Send people: `https://YOURNAME.github.io/REPOSITORY/`
   - Your admin page: `https://YOURNAME.github.io/REPOSITORY/admin.html`

### 6. First use
1. Open `admin.html`, sign in with Google.
2. **Details** tab: set the title, date, your contact number, location, quote and an optional background image. Save.
3. **Overview** tab: tap the red OFF button so it turns green ON. Issuing starts only when you do this.
4. Open the public link on another phone and make a test ticket. Remove it afterwards from the **Tickets** tab.

## Notes
- Removed tickets stay as a hidden record so a number is never issued twice.
- The `firebaseConfig` values are not secrets. The rules in `firestore.rules` are what protect your data.
- Anyone with the link can make tickets with any name while issuing is ON. If you see abuse, tap OFF.
- Free Firebase plan limits are far above what an event needs (tens of thousands of reads and thousands of writes per day).
