# PainMap

PainMap is a pain diary that patients bring to their physiotherapist. This repository is the pilot website, served by Cloudflare Pages at https://painmapcanada.pages.dev. The old GitHub Pages address forwards there.

- Pilot version: free, no accounts, adults 18 and over. In the first phase only clinicians use it, with made-up entries.
- Everything a person enters stays in their own browser. The only data sent anywhere is the waitlist form.
- It works on phones and computers. The 3D body is about 10 MB, so the first load takes a few seconds.
- PainMap gives general information, not medical advice.

## Editing the app

The app's source is `source/Main.dc.html`. After changing it, run `python3 source/build.py` to rebuild `app.js`, then push: Cloudflare publishes the site within a minute or two. `index.html`, `privacy.html`, `terms.html`, `runtime.js` and `pm3d-viewer.js` are edited directly. The `source` folder is not served on the website.

3D anatomy: BodyParts3D © The Database Center for Life Science (CC BY 4.0); HuBMAP Human Reference Atlas (CC BY 4.0); MakeHuman (CC0). Modified by open-anatomy-3d and PainMap (CC BY 4.0).
