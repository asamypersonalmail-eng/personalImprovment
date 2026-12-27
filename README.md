# personalImprovment

**LifeOS**: a phone-friendly web app for habits, worship, tasks, goals and money, in English and Arabic. It installs to the home screen and works offline.

- **Private:** records are stored only in your browser on your device. Nothing is uploaded, and this repository holds only the app's code. Never commit a backup file here.
- **Backup:** Settings > Save backup file. Use the same file to move to another phone or computer. There is no automatic sync.
- **Motivation:** streaks with a shield that forgives one missed day a week, points, levels, 17 badges, a weekly challenge and a daily calendar reminder. Worship counts for streaks and charts but earns no points unless you turn that on.

## Host it with GitHub Pages

Settings > Pages > Deploy from a branch > choose the branch and `/ (root)`. On a free GitHub plan the repository must be public first. The address will be `https://<user>.github.io/personalImprovment/`.

After changing any app file, raise the version (`lifeos-1`) in `sw.js`.

## Files

`index.html` (layout and styles), `core.js` (calculations), `app.js` (interface), `sw.js` (offline), `manifest.webmanifest` (install). No dependencies and no build step.

## Tests

```bash
node tests/core.test.js
```

```bash
node tests/app.test.js
```

The second needs Playwright with Chromium.
