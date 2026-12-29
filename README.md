# Paul Laguisma | Creative Portfolio

A minimalist one-page portfolio hosted entirely on GitHub Pages. Plain HTML, CSS and JS, no build step, no server. A built-in admin mode saves changes straight to this repo through the GitHub API.

## Files

```
index.html          page
css/style.css       theme (green #61FF7D and dark grey)
js/app.js           board layout, project cards, footer
js/about.js         About me hero: animated grid and editing
js/admin.js         admin mode: login, add / edit / move / delete, contacts
data/projects.json  projects and their board positions (written by admin mode)
data/site.json      name, tagline, contact links (written by admin mode)
data/about.json     About me header, subheader, body (written by admin mode)
data/admin.json     created on first setup: password hash + repo name (never the token)
assets/             logo-white.png (hero, footer, favicon)
uploads/            project images and files
```

**Updating an existing live site:** upload only the code files (`index.html`, `css/`, `js/`, `assets/`, `README.md`). Do NOT upload the `data/` folder or `uploads/`: they hold your real projects, contacts and admin login, and the copies in this package are empty starters.

## Setup guide (about 10 minutes)

1. **Repo:** on github.com click **New repository**, name it (for example `portfolio`), make it **Public**. A repo named `<username>.github.io` gives the shortest address.
2. **Upload:** **Add file > Upload files**, drag in everything inside the `portfolio` folder (not the folder itself), commit.
3. **Pages:** **Settings > Pages**, Source **Deploy from a branch**, branch `main`, folder `/ (root)`. The site is live at `https://<username>.github.io/<repo>/` after about a minute.
4. **Token:** GitHub profile > **Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token**. Repository access: only this repo. Permissions: **Contents: Read and write**. Set an expiry and copy the token.
5. **First login:** open your live site and click the logo in the footer. The setup form appears: choose a password, check the username, repo and branch, paste the token.
6. Click **Edit contacts**, add your real details, then add your first project.

## Using admin mode

- Click the footer logo to log in. Click it again ("Exit admin") to leave; you can choose to forget the token on this device.
- **About me:** each of the header, subheader and body has its own ✎. An empty header or subheader falls back to the name and tagline from **Edit contacts**; an empty body is hidden from visitors.
- **Adding:** every empty tile on the board shows a **+**. A project goes there if it fits, otherwise to the first free spot, or to a new page when the board is full. Images are resized to 1800px WebP before upload.
- **Editing / deleting:** ✎ and 🗑 on each project (delete asks to confirm and removes its files).
- **Moving:** ▲ ▼ ◀ ▶ on each project's sides move it one tile. Moving onto a project swaps them if both fit each other's spots, otherwise you see "Not enough room there". Arrows stop at the board edge. Moves save automatically about 1.5 seconds after your last click; wait for "Layout saved".
- Each save is a commit; the live site updates about a minute later.

## How the board works

Each page is 4 tiles wide and 5 tall. Shape follows the first image: square (about 1:1) = 1x1, vertical = 2 wide x 3 tall, horizontal = 3 wide x 2 tall. Visitors hover over a card to see a tilt effect and a panel with the title and description; projects with several images show ‹ › buttons. On touch screens, tap a card to show or hide its panel.

## Test checklist

- [ ] The page opens on the green About me section with the logo top-left and text bottom-left; the grid reacts to the mouse.
- [ ] Hovering a project tilts it and slides up its title and description.
- [ ] First footer-logo click shows setup; later clicks show login. Wrong password and a token without write access are refused.
- [ ] Add, edit and delete a project; check the commits on GitHub.
- [ ] Arrows move and swap projects; after "Layout saved" a refresh keeps the layout.
- [ ] About me ✎ icons save; clearing header/subheader falls back to the originals.
- [ ] A phone shows a 4-column board and tap-to-show panels.

## Troubleshooting

- **"Could not load projects":** serve the site (GitHub Pages or `python -m http.server 8000`), don't double-click `index.html`.
- **Token cannot write:** check the repo spelling and that the token has **Contents: Read and write** on this repo.
- **Admin already exists:** log in instead, or delete `data/admin.json` in the repo to reset.
- **Changes not showing:** wait a minute, then hard refresh (Ctrl+Shift+R).

## Security notes

The password only gates the admin screen; the real lock is your GitHub token, saved in this browser after login. Avoid shared computers, or choose "forget" on exit. `data/admin.json` is public (salted hash only), so use a long password. The repo is public, so anything you upload is public.
