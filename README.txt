Nova Digital Media Website
==========================

Static, multi-page website. No build step or package installation is required.

Files to publish
----------------
Keep these files and folders together at the repository root:

- index.html, services.html, packages.html, portfolio.html
- how-it-works.html, contact.html, sitemap.html
- style.css and script.js
- images/ (site logo, portfolio artwork, and full Meta Ads screenshot)
- video/ (portfolio video)
- robots.txt

GitHub Pages deployment
-----------------------
1. Upload the complete contents of this folder to the root of the repository's
   publishing branch. Do not upload only the HTML files.
2. In GitHub, open Settings > Pages and select Deploy from a branch.
3. Select the publishing branch and the /(root) folder, then save.
4. Wait for the Pages deployment to complete. Confirm that these URLs load:
   - https://<account>.github.io/<repository>/
   - https://<account>.github.io/<repository>/style.css
   - https://<account>.github.io/<repository>/script.js
5. If an old page remains in the browser, use Ctrl+F5 after deployment finishes.

All local page and asset links are relative so the site works at a repository
subpath on GitHub Pages.

Contact details and WhatsApp destination are configured in contact.html and
script.js. Update those values before publishing if they need to change.
