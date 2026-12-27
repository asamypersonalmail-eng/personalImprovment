# personalImprovment

**LifeOS**: a phone-friendly web app for habits, worship, tasks, goals and money, in English and Arabic. It installs to the home screen and works offline.

- **Private:** records are stored in your browser on your device and, if you connect it, in one file in your own Google Drive. They go nowhere else, and this repository holds only the app's code. Never commit a backup file here.
- **Backup:** Settings > Save backup file. Use the same file to move to another phone or computer, or connect Google Drive to keep devices the same.
- **Motivation:** streaks with a shield that forgives one missed day a week, points, levels, 17 badges, a weekly challenge and a daily calendar reminder. Worship counts for streaks and charts but earns no points unless you turn that on.

## Host it with GitHub Pages

Settings > Pages > Deploy from a branch > choose the branch and `/ (root)`. On a free GitHub plan the repository must be public first. The address will be `https://<user>.github.io/personalImprovment/`.

## Google Drive sync (optional)

One-time setup at <https://console.cloud.google.com>, about ten minutes. Google sometimes renames these pages.

1. Create a project, for example `LifeOS`.
2. **APIs & Services > Library**: search for **Google Drive API** and press **Enable**.
3. **Google Auth Platform** (OAuth consent screen): press **Get started**, enter an app name and your email, and choose **External**.
4. **Audience**: press **Publish app**. If you leave it in *Testing*, add your own address under **Test users**. The app requests only `drive.file`, which Google classes as non-sensitive.
5. **Clients > Create client > Web application**. Under **Authorized redirect URIs** add the exact address shown in the app under Settings > Google Drive sync, including the last `/`:
   `https://<user>.github.io/personalImprovment/`
6. Copy the **Client ID** (it ends with `.apps.googleusercontent.com`). Ignore the client secret: the app does not use it, and it must never be put here.
7. Put the ID in `GOOGLE_CLIENT_ID` at the top of `sync.js` (already done here), then on each device: Settings > Google Drive sync > **Connect Google Drive**. If it is left empty, the app asks for the ID instead.

How it behaves:

- The app saves on the device first, then merges with `LifeOS data.json` in your Drive a few seconds after a change, when you open the app, and when you come back online. It does not sync while closed.
- It can see only files it created, not the rest of your Drive.
- Google's access lasts about an hour. After that, tap the orange **!** at the top to reconnect.
- If both devices change the same detail before syncing, the device that syncs last wins. An edit beats a deletion, and two notes for one day are both kept.
- Do not edit the Drive file by hand. To undo a mistake, use **Manage versions** on it in Drive.
- Other sites published under the same `github.io` account share browser storage with this app, so publish only pages you trust there.
- To remove access: Disconnect in the app, then remove LifeOS at <https://myaccount.google.com/connections>.

## Changing the app

After changing any app file, raise the version (`lifeos-3`) in `sw.js`.

## Files

`index.html` (layout and styles), `core.js` (calculations), `app.js` (interface), `sync.js` (Google Drive), `sw.js` (offline), `manifest.webmanifest` (install). No dependencies and no build step.

## Tests

```bash
node tests/core.test.js
```

```bash
node tests/app.test.js
```

```bash
node tests/sync.test.js
```

The third uses a simulated Google. The second and third need Playwright with Chromium.
