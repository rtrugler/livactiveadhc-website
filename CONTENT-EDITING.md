# How the editable content works

Staff edit parts of the site at **app.pagescms.org** (Pages CMS). No code is involved on their side.

## The pieces

| What staff edit | Data file | Shows up on |
|---|---|---|
| Announcements | `content/announcements.json` | `index.html` (near the top) |
| Event Gallery slideshow | `content/gallery.json` | `events.html` |
| Featured Events | `content/featured-events.json` | `events.html` |
| Community Resources | `content/resources.json` | `social-services.html` |
| Google Calendar ID, newsletter and activity calendar links | `content/settings.json` | `events.html` |

- `.pages.yml` defines the editor's forms. Uploaded photos go into `images/`.
- `scripts/build-content.js` fills the pages from the data files. Netlify runs it on every deploy (`netlify.toml`). If it fails, Netlify keeps the current live site.
- Styles for these sections are in `assets/css/cms.css`.

## Rules for editing the HTML yourself

- **Don't edit anything between `<!-- CMS:name:start -->` and `<!-- CMS:name:end -->`.** It's rebuilt on every deploy. Change the JSON file, or the template in `scripts/build-content.js`, instead.
- Everything else in the HTML is yours to edit as usual.
- To see changes locally after editing a JSON file, run `node scripts/build-content.js`.
- Pull before you edit (`git pull`). Staff saves become commits on GitHub, so your local copy goes out of date.

## Empty sections hide themselves

If a list is empty (or the calendar ID or newsletter links are blank), that section doesn't appear on the site. Images that don't exist in the repo are skipped and listed as warnings in the Netlify deploy log.
