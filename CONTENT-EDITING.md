# How the editable content works

Staff edit parts of the site at **app.pagescms.org** (Pages CMS). No code is involved on their side.

## The pieces

| What staff edit | Data file | Shows up on |
|---|---|---|
| Announcements | `content/announcements.json` | `index.html` (near the top) |
| Event Gallery slideshow | `content/gallery.json` | `events.html` |
| Featured Events | `content/featured-events.json` | `events.html` |
| Community Resources | `content/resources.json` | `social-services.html` |
| Upcoming events calendar (with repeating events) | `content/upcoming-events.json` | `events.html` (calendar drawn by `assets/js/events-calendar.js`) |
| Newsletter, activity calendar and application PDFs | `content/documents.json` (files in `documents/`) | `events.html`, `contact.html`, `careers.html` |
| Phone, email, address, hours, referral info | `content/contact.json` | Every page (header bar, footer, buttons, contact page, search-engine data) and the referral box on `contact.html` |
| Our Team | `content/team.json` | `about.html` |
| About Us text and Our Facility | `content/about.json` | `about.html` |
| Community Partners & Outreach | `content/partners.json` | `about.html` |
| Program Services | `content/services.json` | `services.html` |
| Insurance plans & contracted providers | `content/insurance.json` | `carebenactive.html` |

- `.pages.yml` defines the editor's forms. Uploaded photos go into `images/`, uploaded PDFs into `documents/`.
- `scripts/build-content.js` fills the pages from the data files. Netlify runs it on every deploy (`netlify.toml`). If it fails, Netlify keeps the current live site.
- Styles for these sections are in `assets/css/cms.css`.

## Contact details inside the page text

The phone number, email, hours and address also appear inside normal page text. Those spots are tagged, for example `<span data-cms="phone">(508) 567-1130</span>` or `<a href="tel:..." data-cms-href="tel">`. The build fills them from `content/contact.json`. If you add the phone number somewhere new, tag it the same way so it stays up to date. The opening hours in the search-engine data (`openingHoursSpecification`) are not updated automatically.

## Rules for editing the HTML yourself

- **Don't edit anything between `<!-- CMS:name:start -->` and `<!-- CMS:name:end -->`.** It's rebuilt on every deploy. Change the JSON file, or the template in `scripts/build-content.js`, instead.
- Everything else in the HTML is yours to edit as usual.
- To see changes locally after editing a JSON file, run `node scripts/build-content.js`.
- Pull before you edit (`git pull`). Staff saves become commits on GitHub, so your local copy goes out of date.

## Empty sections hide themselves

If a list is empty (or no PDF has been uploaded, or no events are coming up), that section doesn't appear on the site. Images that don't exist in the repo are skipped and listed as warnings in the Netlify deploy log.
