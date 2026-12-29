# Paul Laguisma | Creative Portfolio

A minimalist one-page portfolio hosted entirely on GitHub Pages. A bento grid sizes every tile to its image's aspect ratio. Hovering a project tilts the card toward your mouse and slides up its title and description. Your contact links live in the footer, and a built-in admin mode saves changes straight to this repo. Plain HTML, CSS and JS, no build step, no server.

## What's in the box

```
index.html          page
css/style.css       green and dark grey theme
js/app.js           public site: grid, expand, paging, footer
js/admin.js         admin mode: login, add / edit / delete, contacts
js/about.js         About me hero: hover effect and editing
data/projects.json  projects (written by admin mode)
data/site.json      name, tagline, contact links (written by admin mode)
data/about.json     About me header, subheader, body (written by admin mode)
data/admin.json     created on first setup: password hash + repo name (never the token)
uploads/            project images and files
assets/             logo-white.png (footer, opens admin) and logo-dark.png (hero)
```

## Setup guide (about 10 minutes)

**1. Create the repo**
1. Sign in at github.com and click **New repository**.
2. Name it (for example `portfolio`), set it to **Public**, and create it.
   Tip: a repo named `<your-username>.github.io` gives the shortest address.

**2. Upload the site**
1. In the new repo click **Add file > Upload files**.
2. Unzip this package and drag **everything inside the `portfolio` folder** (not the folder itself) into the page. Keep `css`, `js`, `data`, `uploads`, `index.html` and `README.md` at the repo root.
3. Click **Commit changes**.

**3. Turn on GitHub Pages**
1. Repo **Settings > Pages**.
2. Source: **Deploy from a branch**. Branch: `main`, folder `/ (root)`. Save.
3. After about a minute your site is live at `https://<username>.github.io/<repo>/`.

**4. Create the token (this is what lets admin mode save)**
1. GitHub profile photo > **Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token**.
2. Repository access: **Only select repositories**, then pick this repo.
3. Repository permissions: **Contents: Read and write**.
4. Choose an expiry, generate, and copy the token (you only see it once).

**5. First login**
1. Open your live site and click **Edit** in the footer.
2. The setup form appears (no admin exists yet). Choose a password, check the username, repo and branch, paste the token, and continue. You are now in admin mode.
3. Click **Edit contacts** and enter your real Email, Phone, Upwork, Facebook, Instagram and LinkedIn.
4. Delete the 12 sample projects with 🗑 and add your own with the **+** block.

## Using admin mode

- **+ tiles**: every empty tile on the board shows a **+**. Click one to add a project there (title, description, images, attached files). Images are resized to 1800px WebP before upload. If the project doesn't fit at that tile, it goes to the first free spot, or to a new page when the board is full.
- **✎** (top right of each project): edit. **🗑**: delete (asks to confirm, then removes its files from the repo).
- **Edit contacts** (footer): change your name, tagline and contact links.
- **Exit admin** leaves admin mode and offers to forget the token on this device.
- Every save is a commit. The public site updates about a minute later.
- Later logins ask for the password only. On a new device you also paste the token once.
- Made a mistake? Open the repo's commit history on GitHub and revert the commit.

## Project cards

Visitors don't open projects. They hover over them: the card tilts toward the mouse like a trading card, and a dark translucent panel slides up showing the title (green) and description (white), plus download links for any attached files. If a project has more than one image, ‹ › buttons appear to flip through them. Tile shape always follows the first image. On touch screens, tap a card to show or hide its panel.

## The 4 x 5 board and moving projects

Each page of the projects section is a board 4 tiles wide and 5 tall. A project's shape comes from its first image: square (about 1:1) = 1 x 1, vertical (4:5, 9:16, anything taller than wide) = 2 wide x 3 tall, horizontal (16:9, 4:3, anything wider than tall) = 3 wide x 2 tall. When a page is full, a new page is created automatically.

In admin mode every project has **▲ ▼ ◀ ▶** buttons on its sides. One click moves it one tile.
- Moving into empty space just moves it.
- Moving onto another project swaps their places, but only if both fit in each other's spots. Otherwise you see "Not enough room there". Move the neighbor out of the way first.
- Arrows stop at the edge of the board and never cross to another page.
- Moves show instantly and are saved to GitHub about 1.5 seconds after your last click, as one commit. Don't close the tab while it says "saving".
- While you edit a project, the board temporarily reflows so the editor can take the full width.
- Projects added before this update are placed automatically in their old order the first time. Positions are saved after your first move or edit.

## About me section

The site opens on a full-screen green About me section with grey text, centered. Move the mouse over it: the faint white gridlines are pulled toward the cursor like gravity and become brighter near it. The text is never affected by the effect. The ↓ button scrolls to the projects. With reduced-motion turned on in the visitor's system, the grid stays still.

- In admin mode, the header, subheader and body each get their own **✎** icon. Each edit saves to `data/about.json` as its own commit.
- **Empty header or subheader:** the original name and tagline from **Edit contacts** are shown instead.
- **Empty body:** it is hidden from visitors. In admin mode you see "Add your story…" so you can still edit it.
- Line breaks in the body are kept, so you can write paragraphs.

## Test checklist

Public site
- [ ] Page loads with your name, the bento grid and the footer contacts.
- [ ] The site opens on the green About me section. Moving the mouse over it shows the glow and warping grid. Scrolling down reaches the projects.
- [ ] Tiles take three shapes on a 4 x 5 board: square 1x1, vertical 2x3, horizontal 3x2.
- [ ] Hovering a project tilts the card toward the mouse and slides up its title and description. A project with more than one image shows ‹ › buttons that switch images. On a phone, tap a project to show or hide its panel.
- [ ] When a page fills up, a new page is created and Previous/Next appear. Clicking repeatedly stops at the first and last page.
- [ ] Zero projects: shows "Still working on some stuff".
- [ ] Resize or open on a phone: the grid drops to 2 columns and stays readable.
- [ ] A visitor sees no edit, delete or add controls.

Admin
- [ ] First **Edit** click shows setup. The next one shows the login.
- [ ] A wrong password is refused. A token without write access is refused.
- [ ] Add a project with 2 images and 1 file: it appears, and a commit shows in GitHub.
- [ ] Edit it: change the title, remove an image, add one.
- [ ] Delete it: confirmation appears, the project disappears, its files leave `uploads/`.
- [ ] Edit contacts: the footer updates.
- [ ] Arrows move a project one tile. Moving onto a same-size neighbor swaps them. Moving onto a different-size neighbor that doesn't fit shows "Not enough room there".
- [ ] Empty tiles show a **+**. Add a project from one: it lands there if it fits.
- [ ] After moving, wait for "Layout saved", refresh, and confirm the layout stayed.
- [ ] About me: each of the three ✎ icons opens its own editor, and the change shows after saving.
- [ ] Clear the header and subheader: your original name and tagline appear. Clear the body: it disappears for visitors.
- [ ] Open the live site in another browser: the changes show after a refresh (deleted projects are gone).

## Troubleshooting

- **"Could not load projects":** you opened `index.html` by double-clicking. Use GitHub Pages or `python -m http.server 8000`.
- **Setup says the token cannot write:** check the username and repo spelling, and that the token has **Contents: Read and write** on this repo.
- **Setup says admin already exists:** log in instead. To reset, delete `data/admin.json` in the repo.
- **Changes not showing:** wait a minute for Pages, then hard refresh (Ctrl+Shift+R).
- **A save failed halfway:** retry. Uploaded images are already in the repo and the retry overwrites safely.

## Security notes and limits

- The password only gates the admin screen. The real lock is your GitHub token, which is saved in this browser's local storage after login. Do not use admin mode on a shared computer, or choose "forget" on exit.
- `data/admin.json` is public (salted hash only). Use a long password, since the lockout delay on wrong guesses only runs in the browser.
- If a token leaks, delete it on GitHub and create a new one.
- Keep single files under about 25 MB. The repo is public, so anything you upload is public.
- Saving needs GitHub, so test the public view locally and admin mode on the live site.
