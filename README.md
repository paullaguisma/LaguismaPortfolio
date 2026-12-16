# Paul Laguisma | Creative Portfolio

A minimalist one-page portfolio hosted entirely on GitHub Pages. A bento grid sizes every tile to its image's aspect ratio. Clicking a project expands it in place. Your contact links live in the footer, and a built-in admin mode saves changes straight to this repo. Plain HTML, CSS and JS, no build step, no server.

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

- **+ block** (first tile): add a project with a title, description, images and attached files. Images are resized to 1800px WebP before upload.
- **✎** (top right of each project): edit. **🗑**: delete (asks to confirm, then removes its files from the repo).
- **Edit contacts** (footer): change your name, tagline and contact links.
- **Exit admin** leaves admin mode and offers to forget the token on this device.
- Every save is a commit. The public site updates about a minute later.
- Later logins ask for the password only. On a new device you also paste the token once.
- Clients can open a project directly with a link such as `https://.../#p1`. Opening a project updates the address so you can copy it.
- Made a mistake? Open the repo's commit history on GitHub and revert the commit.

## About me section

The site opens on a full-screen green About me section with grey text, centered. Move the mouse over it: a soft glow trails the cursor and the faint gridlines are pulled toward it like gravity. The ↓ button scrolls to the projects. With reduced-motion turned on in the visitor's system, the grid stays still.

- In admin mode, the header, subheader and body each get their own **✎** icon. Each edit saves to `data/about.json` as its own commit.
- **Empty header or subheader:** the original name and tagline from **Edit contacts** are shown instead.
- **Empty body:** it is hidden from visitors. In admin mode you see "Add your story…" so you can still edit it.
- Line breaks in the body are kept, so you can write paragraphs.

## Test checklist

Public site
- [ ] Page loads with your name, the bento grid and the footer contacts.
- [ ] The site opens on the green About me section. Moving the mouse over it shows the glow and warping grid. Scrolling down reaches the projects.
- [ ] Tiles take different shapes to match wide, tall and square images.
- [ ] Clicking a tile expands it in place with image(s) and description. The green × or Esc closes it.
- [ ] More than 10 projects: Previous/Next appear under the grid. Clicking repeatedly stops at the first and last page.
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
