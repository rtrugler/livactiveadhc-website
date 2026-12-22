#!/usr/bin/env node
/**
 * Liv Active content build
 * ------------------------
 * Fills the editable sections of the site from the JSON files in /content.
 * Those JSON files are edited through Pages CMS (see .pages.yml).
 *
 * Each editable section in the HTML sits between two markers:
 *   <!-- CMS:name:start -->  ...generated HTML...  <!-- CMS:name:end -->
 * Everything between the markers is replaced on every build, so DON'T
 * hand-edit inside them. Change the JSON (or the templates below) instead.
 *
 * Netlify runs this automatically on every deploy (see netlify.toml).
 * To run it yourself: node scripts/build-content.js
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const warnings = [];

// ---------------------------------------------------------------- helpers

function readJSON(name) {
    const file = path.join(ROOT, 'content', name);
    try {
        return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (err) {
        throw new Error(`Could not read content/${name}: ${err.message}`);
    }
}

function esc(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// Turn "/images/x.jpg" into "images/x.jpg" (the site uses relative paths)
// and drop images that don't exist in the repo, so the page never shows a
// broken picture.
function img(src, where) {
    if (!src) return null;
    let s = String(src).trim();
    if (/^https?:\/\//i.test(s)) return s;
    s = s.replace(/^\/+/, '');
    if (!fs.existsSync(path.join(ROOT, decodeURI(s)))) {
        warnings.push(`Missing image skipped (${where}): ${src}`);
        return null;
    }
    return s;
}

function list(value) {
    return Array.isArray(value) ? value : [];
}

// Keep only http(s) and mailto/tel links
function safeUrl(url) {
    const u = String(url || '').trim();
    if (/^(https?:\/\/|mailto:|tel:)/i.test(u)) return u;
    if (u && !u.includes(':')) return 'https://' + u.replace(/^\/+/, '');
    return '';
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];

function ordinal(n) {
    const v = n % 100;
    if (v >= 11 && v <= 13) return n + 'th';
    return n + ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
}

// "2025-05-05" -> "May 5th, 2025" (no time-zone surprises)
function prettyDate(value) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ''));
    if (!m) return String(value || '');
    return `${MONTHS[+m[2] - 1]} ${ordinal(+m[3])}, ${m[1]}`;
}

function isoDay(value) {
    const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(value || ''));
    return m ? m[1] : '';
}

function todayInBoston() {
    // en-CA formats as YYYY-MM-DD
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
}

function slug(text, i) {
    const s = String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return (s || 'event') + '-' + (i + 1);
}

// Indent a block of generated lines to sit nicely in the page
function indent(html, spaces) {
    const pad = ' '.repeat(spaces);
    return html.split('\n').map(l => (l.trim() ? pad + l : '')).join('\n');
}

// ---------------------------------------------------------------- sections

function renderGallery() {
    const slides = list(readJSON('gallery.json').slides)
        .map((s, i) => ({ ...s, src: img(s.image, `gallery slide ${i + 1}`) }))
        .filter(s => s.src);

    if (slides.length === 0) return '';

    const slideHtml = slides.map((s, i) => `
    <div class="gallery-slide${i === 0 ? ' active' : ''}">
        <img src="${esc(s.src)}" alt="${esc(s.alt || s.title)}" class="gallery-img">
        <div class="gallery-caption">
            <h3>${esc(s.title)}</h3>
            ${s.caption ? `<p>${esc(s.caption)}</p>` : ''}
        </div>
    </div>`).join('');

    const dots = slides.map((_, i) =>
        `\n    <button class="indicator${i === 0 ? ' active' : ''}" data-slide="${i}" aria-label="Go to slide ${i + 1}"></button>`
    ).join('');

    const inner = `
<div class="gallery-slider-container">
    <button class="gallery-nav gallery-prev" aria-label="Previous image">
        <i class="fas fa-chevron-left"></i>
    </button>

    <div class="gallery-slider">${indent(slideHtml, 4)}
    </div>

    <button class="gallery-nav gallery-next" aria-label="Next image">
        <i class="fas fa-chevron-right"></i>
    </button>
</div>

<div class="gallery-indicators">${dots}
</div>`;

    return `
<section class="event-gallery-section" id="event-gallery">
    <div class="container">
        <div class="section-header">
            <h2>Event Gallery</h2>
            <p>Browse through our collection of memorable moments and activities at Liv Active</p>
        </div>
${indent(inner, 8)}
    </div>
</section>`;
}

function renderFeaturedEvents() {
    const events = list(readJSON('featured-events.json').events)
        .slice()
        .sort((a, b) => isoDay(b.date).localeCompare(isoDay(a.date))); // newest first

    if (events.length === 0) return '';

    const cards = events.map((e, i) => {
        const key = slug(e.title, i);
        const photos = list(e.photos)
            .map(p => img(p, `"${e.title}" photos`))
            .filter(Boolean);
        const cover = img(e.cover_image, `"${e.title}" cover`) || photos[0];

        const highlights = list(e.highlights).filter(h => h && h.text).slice(0, 3);
        const highlightHtml = highlights.length ? `
        <div class="event-highlights">${highlights.map(h => `
            <div class="highlight-item">
                <i class="fas fa-${esc(h.icon || 'star')}"></i>
                <span>${esc(h.text)}</span>
            </div>`).join('')}
        </div>` : '';

        const galleryButton = photos.length ? `
        <div class="event-overlay">
            <button class="expand-gallery-btn" data-gallery="${key}" aria-label="View ${esc(e.title)} gallery">
                <i class="fas fa-images"></i>
                <span>View Gallery</span>
            </button>
        </div>` : '';

        const hiddenGallery = photos.length ? `

        <!-- Hidden gallery images for lightbox -->
        <div class="hidden-gallery" data-gallery="${key}">${photos.map((p, n) => `
            <img src="${esc(p)}" alt="${esc(e.title)} photo ${n + 1}">`).join('')}
        </div>` : '';

        return `
<div class="event-card">
    <div class="event-image-container">
        ${cover ? `<img src="${esc(cover)}" alt="${esc(e.cover_alt || e.title)}" loading="lazy" class="main-event-image">` : ''}${indent(galleryButton, 4)}
        ${e.badge ? `<div class="event-badge">
            <span>${esc(e.badge)}</span>
        </div>` : ''}
    </div>
    <div class="event-content">
        ${e.date ? `<div class="event-meta">
            <div class="event-date">
                <i class="fas fa-calendar-alt"></i>
                <span>${esc(prettyDate(e.date))}</span>
            </div>
        </div>` : ''}
        <h3>${esc(e.title)}</h3>
        <p>${esc(e.description)}</p>${indent(highlightHtml, 4)}${indent(hiddenGallery, 4)}
    </div>
</div>`;
    }).join('\n');

    return `
<section class="featured-events-section" id="featured-events">
    <div class="container">
        <div class="section-header">
            <h2>Our Featured Events</h2>
            <p>Discover the special celebrations and memorable experiences we create for our community</p>
        </div>

        <div class="events-grid">
${indent(cards, 12)}
        </div>
    </div>
</section>`;
}

// Uploaded PDFs: "/documents/x.pdf" -> "documents/x.pdf"; skip missing files
function doc(src, where) {
    if (!src) return null;
    let s = String(src).trim();
    if (/^https?:\/\//i.test(s)) return s;
    s = s.replace(/^\/+/, '');
    if (!fs.existsSync(path.join(ROOT, decodeURI(s)))) {
        warnings.push(`Missing document skipped (${where}): ${src}`);
        return null;
    }
    return s;
}

const EVENT_CATEGORIES = {
    special: 'Special Event',
    holiday: 'Holiday',
    arts: 'Arts & Crafts',
    music: 'Music & Entertainment',
    health: 'Health & Wellness',
    outing: 'Outing / Trip',
    family: 'Family & Community',
    other: 'Other'
};

function timeToMinutes(t) {
    const m = /^(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m?\.?$/i.exec(String(t || '').trim());
    if (!m) return 0;
    let h = +m[1] % 12;
    if (/p/i.test(m[3])) h += 12;
    return h * 60 + (+m[2] || 0);
}

function addDays(isoDate, n) {
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + n));
    return dt.toISOString().slice(0, 10);
}

function addMonths(isoDate, n) {
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1 + n, d));
    // Skip months without that day (e.g. the 31st)
    return dt.getUTCDate() === d ? dt.toISOString().slice(0, 10) : null;
}

// Expand repeating events into single dates, from the start of last month
// to 12 months ahead.
function eventOccurrences() {
    const today = todayInBoston();
    const from = addMonths(today.slice(0, 8) + '01', -1);
    const until = addMonths(today.slice(0, 8) + '01', 12);
    const out = [];

    list(readJSON('upcoming-events.json').events).forEach((ev, i) => {
        if (!ev || !ev.title || !isoDay(ev.date)) return;
        const base = {
            t: String(ev.title),
            s: String(ev.start_time || '').trim(),
            e: String(ev.end_time || '').trim(),
            c: EVENT_CATEGORIES[ev.category] ? ev.category : 'other',
            l: String(ev.location || '').trim(),
            desc: String(ev.description || '').trim(),
            img: img(ev.image, `upcoming event "${ev.title}" flyer`) || ''
        };
        const repeat = ev.repeat || 'none';
        const stop = isoDay(ev.repeat_until) || until;
        const start = isoDay(ev.date);
        for (let k = 0; k < 400; k++) {
            let d;
            if (repeat === 'weekly') d = addDays(start, 7 * k);
            else if (repeat === 'biweekly') d = addDays(start, 14 * k);
            else if (repeat === 'monthly') {
                d = addMonths(start, k);
                if (!d) continue; // e.g. no 31st this month
            } else {
                if (k > 0) break;
                d = start;
            }
            if (d > stop || d > until) break;
            if (d >= from) out.push({ d, ...base });
        }
    });

    return out.sort((a, b) => a.d.localeCompare(b.d) || timeToMinutes(a.s) - timeToMinutes(b.s));
}

function renderUpcomingCalendar() {
    const occ = eventOccurrences();
    const today = todayInBoston();
    if (!occ.some(o => o.d >= today)) return ''; // nothing coming up -> hide

    const used = [...new Set(occ.map(o => o.c))];
    const legend = Object.keys(EVENT_CATEGORIES).filter(k => used.includes(k)).map(k => `
        <div class="legend-item"><span class="legend-dot cms-cat-${k}"></span><span>${esc(EVENT_CATEGORIES[k])}</span></div>`).join('');

    // Static "Coming Up" list for visitors without JavaScript and for search
    // engines; the calendar script refreshes it with the visitor's own date.
    const upcoming = occ.filter(o => o.d >= today).slice(0, 6).map(o => `
        <div class="cms-event-item">
            <span class="cms-event-bar cms-cat-${o.c}" aria-hidden="true"></span>
            <div class="cms-event-info">
                <span class="cms-event-date">${esc(prettyDate(o.d))}</span>
                <h4>${esc(o.t)}</h4>
                ${o.s ? `<p class="cms-event-meta"><span>${esc(o.s)}${o.e ? ' – ' + esc(o.e) : ''}</span></p>` : ''}
                ${o.desc ? `<p>${esc(o.desc)}</p>` : ''}
            </div>
        </div>`).join('');

    // Keep the embedded JSON safe inside a <script> tag
    const json = JSON.stringify(occ).replace(/</g, '\\u003c');

    return `
<section class="upcoming-events-section" id="upcoming-events">
    <div class="container">
        <div class="section-header">
            <h2>Calendar of Upcoming Events</h2>
            <p>Stay updated on all our scheduled activities and special events</p>
        </div>

        <div class="calendar-container cms-calendar" id="cms-calendar">
            <div class="calendar-nav">
                <h3 class="cms-cal-title" aria-live="polite"></h3>
                <div class="calendar-controls">
                    <button type="button" class="calendar-nav-btn cms-cal-prev" aria-label="Previous month">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <button type="button" class="calendar-nav-btn cms-cal-next" aria-label="Next month">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>

            <table class="calendar-table cms-cal-table">
                <thead>
                    <tr>
                        <th scope="col"><abbr title="Sunday">Sun</abbr></th>
                        <th scope="col"><abbr title="Monday">Mon</abbr></th>
                        <th scope="col"><abbr title="Tuesday">Tue</abbr></th>
                        <th scope="col"><abbr title="Wednesday">Wed</abbr></th>
                        <th scope="col"><abbr title="Thursday">Thu</abbr></th>
                        <th scope="col"><abbr title="Friday">Fri</abbr></th>
                        <th scope="col"><abbr title="Saturday">Sat</abbr></th>
                    </tr>
                </thead>
                <tbody class="cms-cal-body"></tbody>
            </table>

            <div class="cms-cal-detail" tabindex="-1" hidden></div>

            <div class="calendar-legend">${legend}
            </div>
        </div>

        <div class="cms-upcoming">
            <h3 class="cms-subheading">Coming Up</h3>
            <div class="cms-upcoming-list" id="cms-upcoming-list">${upcoming}
            </div>
        </div>
    </div>
    <script type="application/json" id="cms-events-data">${json}</script>
    <script src="assets/js/events-calendar.js" defer></script>
</section>`;
}

function renderNewsletter() {
    const d = readJSON('documents.json');
    const cards = [];
    const news = doc(d.newsletter_pdf, 'newsletter');
    const cal = doc(d.activity_calendar_pdf, 'activity calendar');

    if (news) cards.push(`
    <a class="newsletter-card" href="${esc(news)}" target="_blank" rel="noopener">
        <span class="newsletter-icon"><i class="fas fa-newspaper" aria-hidden="true"></i></span>
        <h3>${esc(d.newsletter_label || 'Monthly Newsletter')}</h3>
        <p>News, highlights and announcements from our center.</p>
        <span class="btn btn-primary">View Newsletter (PDF)</span>
    </a>`);

    if (cal) cards.push(`
    <a class="newsletter-card" href="${esc(cal)}" target="_blank" rel="noopener">
        <span class="newsletter-icon"><i class="fas fa-calendar-check" aria-hidden="true"></i></span>
        <h3>${esc(d.activity_calendar_label || 'Activity Calendar')}</h3>
        <p>Our full schedule of daily activities for the month.</p>
        <span class="btn btn-secondary">View Activity Calendar (PDF)</span>
    </a>`);

    if (cards.length === 0) return '';

    return `
<section class="newsletter-section" id="newsletter">
    <div class="container">
        <div class="section-header">
            <h2>Monthly Newsletter &amp; Activity Calendar</h2>
            <p>See what's happening at Liv Active this month</p>
        </div>

        <div class="newsletter-grid${cards.length === 1 ? ' newsletter-grid-single' : ''}">${indent(cards.join('\n'), 4)}
        </div>
    </div>
</section>`;
}

const APPLICATIONS = [
    { key: 'participant_application', title: 'Participant Application', icon: 'user-plus', text: 'For adults interested in joining our day program.' },
    { key: 'employment_application', title: 'Employment Application', icon: 'briefcase', text: 'Join our caring team of professionals.' },
    { key: 'volunteer_application', title: 'Volunteer Application', icon: 'hands-helping', text: 'Share your time and talents with our participants.' }
];

function renderApplications(keys, heading, intro) {
    const d = readJSON('documents.json');
    const forms = APPLICATIONS.filter(a => keys.includes(a.key))
        .map(a => ({ ...a, href: doc(d[a.key], a.title) }))
        .filter(a => a.href);
    if (forms.length === 0) return '';

    const cards = forms.map(a => `
    <a class="application-card" href="${esc(a.href)}" target="_blank" rel="noopener" download>
        <span class="newsletter-icon"><i class="fas fa-${a.icon}" aria-hidden="true"></i></span>
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.text)}</p>
        <span class="btn btn-primary"><i class="fas fa-download" aria-hidden="true"></i> Download (PDF)</span>
    </a>`).join('\n');

    return `
<section class="applications-section" id="applications" aria-labelledby="applications-heading">
    <div class="container">
        <div class="section-header">
            <h2 id="applications-heading">${esc(heading)}</h2>
            <p>${esc(intro)}</p>
        </div>
        <div class="applications-grid">${indent(cards, 4)}
        </div>
        ${d.return_instructions ? `<p class="applications-note"><i class="fas fa-lock" aria-hidden="true"></i> ${esc(d.return_instructions)}</p>` : ''}
    </div>
</section>`;
}

function renderAnnouncements() {
    const today = todayInBoston();
    const items = list(readJSON('announcements.json').announcements).filter(a => {
        if (!a || !a.title) return false;
        if (a.show === false) return false;
        const end = isoDay(a.end_date);
        return !end || end >= today; // already expired -> leave out
    });

    if (items.length === 0) return '';

    const cards = items.map(a => {
        const url = safeUrl(a.link_url);
        const end = isoDay(a.end_date);
        return `
    <div class="announcement-card"${end ? ` data-expires="${end}"` : ''}>
        <span class="announcement-icon"><i class="fas fa-bullhorn" aria-hidden="true"></i></span>
        <div class="announcement-body">
            <h3>${esc(a.title)}</h3>
            ${a.message ? `<p>${esc(a.message).replace(/\r?\n/g, '<br>')}</p>` : ''}
            ${url ? `<a href="${esc(url)}" class="announcement-link"${/^https?:/i.test(url) ? ' target="_blank" rel="noopener"' : ''}>${esc(a.link_text || 'Learn more')} <i class="fas fa-arrow-right" aria-hidden="true"></i></a>` : ''}
        </div>
    </div>`;
    }).join('\n');

    return `
<section class="announcements-section" id="announcements" aria-labelledby="announcements-heading">
    <div class="container">
        <div class="section-header">
            <h2 id="announcements-heading">Announcements</h2>
            <p>The latest news from Liv Active</p>
        </div>
        <div class="announcements-grid">${indent(cards, 4)}
        </div>
    </div>
</section>
<script>
    // Hide announcements whose end date has passed since the last site update
    (function () {
        var t = new Date(), d = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
        var cards = document.querySelectorAll('.announcement-card[data-expires]');
        cards.forEach(function (c) { if (c.getAttribute('data-expires') < d) c.remove(); });
        if (!document.querySelector('.announcement-card')) {
            var s = document.getElementById('announcements'); if (s) s.remove();
        }
    })();
</script>`;
}

function renderResources() {
    const items = list(readJSON('resources.json').resources).filter(r => r && r.name);
    if (items.length === 0) return '';

    // Group by category, keeping the order categories first appear in
    const groups = new Map();
    items.forEach(r => {
        const cat = (r.category || 'Other Resources').trim();
        if (!groups.has(cat)) groups.set(cat, []);
        groups.get(cat).push(r);
    });

    const groupHtml = [...groups.entries()].map(([cat, rs]) => `
<div class="cr-group">
    <h3>${esc(cat)}</h3>
    <div class="cr-grid">${rs.map(r => {
        const site = safeUrl(r.website);
        const phone = String(r.phone || '').trim();
        return `
        <div class="cr-card">
            <h4>${esc(r.name)}</h4>
            ${r.description ? `<p>${esc(r.description)}</p>` : ''}
            ${phone ? `<a class="cr-detail" href="tel:${esc(phone.replace(/[^0-9+]/g, ''))}"><i class="fas fa-phone" aria-hidden="true"></i> ${esc(phone)}</a>` : ''}
            ${site ? `<a class="cr-detail" href="${esc(site)}" target="_blank" rel="noopener"><i class="fas fa-globe" aria-hidden="true"></i> Visit website</a>` : ''}
        </div>`;
    }).join('')}
    </div>
</div>`).join('\n');

    return `
<section class="resources-section" id="community-resources" aria-labelledby="resources-heading">
    <div class="container">
        <div class="section-header">
            <h2 id="resources-heading">Community Resources</h2>
            <p>Helpful organizations and services for participants and families</p>
        </div>${indent(groupHtml, 8)}
    </div>
</section>`;
}

// ---------------------------------------------------------------- phase 2

// Plain text -> paragraphs. A blank line starts a new paragraph,
// **text** becomes bold.
function paragraphs(text, cls) {
    return String(text || '').split(/\r?\n\s*\r?\n/).map(p => p.trim()).filter(Boolean)
        .map(p => `<p${cls ? ` class="${cls}"` : ''}>${esc(p).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\r?\n/g, '<br>')}</p>`);
}

function renderAboutIntro(about) {
    const image = img(about.about_image, 'About Us photo');
    const link = String(about.about_button_link || '').trim();
    return `
<section class="about-section" id="about-content">
    <div class="container">
        <div class="about-grid">
            ${image ? `<div class="about-image" style="max-width: 650px; height: auto;">
                <img src="${esc(image)}" alt="${esc(about.about_image_alt)}" width="650" height="450" loading="lazy">
            </div>` : ''}
            <div class="about-content">
                <div class="section-header">
                    <h2>${esc(about.about_heading || 'About Us')}</h2>
                </div>
                ${paragraphs(about.about_text).join('\n                ')}
                ${about.about_button_text && link ? `<a href="${esc(link)}" class="btn btn-secondary">${esc(about.about_button_text)}</a>` : ''}
            </div>
        </div>
    </div>
</section>`;
}

function renderAboutFacility(about) {
    const image = img(about.facility_image, 'Facility photo');
    const feats = list(about.facility_features).filter(f => f && (f.label || f.text));
    return `
<section class="facility-section" id="facility">
    <div class="container">
        <div class="facility-grid">
            ${image ? `<div class="facility-image">
                <img src="${esc(image)}" alt="${esc(about.facility_image_alt)}" class="rounded-image" width="600" height="400" loading="lazy">
            </div>` : ''}
            <div class="facility-content">
                <h2>${esc(about.facility_heading || 'Our Facility')}</h2>
                ${paragraphs(about.facility_intro, 'facility-intro').join('\n                ')}
                ${feats.length ? `<ul class="facility-features">${feats.map(f => `
                    <li>
                        <i class="fas fa-check-circle" aria-hidden="true"></i>
                        <div class="feature-text">
                            ${f.label ? `<strong>${esc(f.label)}:</strong> ` : ''}${esc(f.text)}
                        </div>
                    </li>`).join('')}
                </ul>` : ''}
            </div>
        </div>
    </div>
</section>`;
}

function renderTeam() {
    const data = readJSON('team.json');
    const members = list(data.members).filter(m => m && m.name);
    if (members.length === 0) return '';

    const cards = members.map((m, i) => {
        const photo = img(m.photo, `team photo for ${m.name}`);
        const initials = String(m.name).split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase();
        return `
    <div class="team-card">
        <div class="team-photo">
            ${photo ? `<img src="${esc(photo)}" alt="${esc(m.name)}${m.title ? ', ' + esc(m.title) : ''}" loading="lazy">`
                    : `<span class="team-initials" aria-hidden="true">${esc(initials)}</span>`}
        </div>
        <h3>${esc(m.name)}</h3>
        ${m.title ? `<p class="team-title">${esc(m.title)}</p>` : ''}
        ${m.bio ? `<p class="team-bio">${esc(m.bio)}</p>` : ''}
    </div>`;
    }).join('\n');

    return `
<section class="team-section" id="team" aria-labelledby="team-heading">
    <div class="container">
        <div class="section-header">
            <h2 id="team-heading">Meet Our Team</h2>
            ${data.intro ? `<p>${esc(data.intro)}</p>` : '<p>The caring professionals behind Liv Active</p>'}
        </div>
        <div class="team-grid">${indent(cards, 4)}
        </div>
    </div>
</section>`;
}

function renderPartners() {
    const data = readJSON('partners.json');
    const partners = list(data.partners).filter(p => p && p.name);
    const initiatives = list(data.initiatives).filter(x => x && x.title)
        .slice().sort((a, b) => isoDay(b.date).localeCompare(isoDay(a.date)));
    if (partners.length === 0 && initiatives.length === 0) return '';

    const partnerHtml = partners.length ? `
<h3 class="cms-subheading">Our Community Partners</h3>
<div class="partner-grid">${partners.map(p => {
        const logo = img(p.logo, `logo for ${p.name}`);
        const site = safeUrl(p.website);
        const inner = `
        ${logo ? `<img src="${esc(logo)}" alt="${esc(p.name)} logo" class="partner-logo" loading="lazy">` : ''}
        <h4>${esc(p.name)}</h4>
        ${p.description ? `<p>${esc(p.description)}</p>` : ''}`;
        return site
            ? `
    <a class="partner-card" href="${esc(site)}" target="_blank" rel="noopener">${inner}
    </a>`
            : `
    <div class="partner-card">${inner}
    </div>`;
    }).join('')}
</div>` : '';

    const initHtml = initiatives.length ? `
<h3 class="cms-subheading">Outreach Initiatives</h3>
<div class="outreach-grid">${initiatives.map(x => {
        const photo = img(x.photo, `photo for "${x.title}"`);
        return `
    <div class="outreach-card">
        ${photo ? `<img src="${esc(photo)}" alt="${esc(x.photo_alt || x.title)}" class="outreach-photo" loading="lazy">` : ''}
        <div class="outreach-body">
            ${x.date ? `<span class="outreach-date"><i class="fas fa-calendar-alt" aria-hidden="true"></i> ${esc(prettyDate(x.date))}</span>` : ''}
            <h4>${esc(x.title)}</h4>
            ${paragraphs(x.description).join('\n            ')}
        </div>
    </div>`;
    }).join('')}
</div>` : '';

    return `
<section class="partners-section" id="community-partners" aria-labelledby="partners-heading">
    <div class="container">
        <div class="section-header">
            <h2 id="partners-heading">Community Partners &amp; Outreach</h2>
            <p>Working together to support our participants and the Fall River community</p>
        </div>${indent(partnerHtml + initHtml, 8)}
    </div>
</section>`;
}

function renderServices() {
    const data = readJSON('services.json');
    const items = list(data.services).filter(s => s && s.title);
    if (items.length === 0) return '';

    const blocks = items.map((s, i) => {
        const image = img(s.image, `"${s.title}" photo`);
        const details = list(s.details).filter(d => d && d.text).slice(0, 3);
        const link = String(s.link_url || '').trim();
        const anchor = String(s.anchor || '').trim() || slug(s.title, i).replace(/-\d+$/, '');
        return `
<div class="service-feature${i % 2 ? ' reverse' : ''}" id="${esc(anchor)}">
    <div class="service-content">
        <div class="service-icon-wrapper">
            <i class="fas fa-${esc(s.icon || 'star')}" aria-hidden="true"></i>
        </div>
        <div class="service-text-container">
            <h3>${esc(s.title)}</h3>
            ${paragraphs(s.description).join('\n            ')}
            ${details.length ? `<div class="service-details">${details.map(d => `
                <div class="service-detail">
                    <i class="fas fa-${esc(d.icon || 'check')}" aria-hidden="true"></i>
                    <span>${esc(d.text)}</span>
                </div>`).join('')}
            </div>` : ''}
            ${link ? `<a href="${esc(link)}" class="service-feature-link">
                ${esc(s.link_text || 'Learn More')} <i class="fas fa-arrow-right"></i>
            </a>` : ''}
        </div>
    </div>
    ${image ? `<div class="service-image">
        <img src="${esc(image)}" alt="${esc(s.image_alt || s.title)}" width="600" height="400" loading="lazy">
    </div>` : ''}
</div>`;
    }).join('\n');

    return `
<section class="services-section" id="detailed-services">
    <div class="container">
        <div class="section-header">
            <h2>${esc(data.heading || 'Our Services')}</h2>
            ${data.intro ? `<p>${esc(data.intro)}</p>` : ''}
        </div>
${indent(blocks, 8)}
    </div>
</section>`;
}

function renderInsurance() {
    const data = readJSON('insurance.json');
    const plans = list(data.plans).filter(p => p && p.name);
    const providers = list(data.providers).filter(p => p && p.name);
    if (plans.length === 0 && providers.length === 0) return '';

    const planHtml = plans.length ? `
<div class="insurance-column">
    <h3 class="cms-subheading"><i class="fas fa-file-medical" aria-hidden="true"></i> Accepted Insurance Plans</h3>
    <ul class="insurance-list">${plans.map(p => `
        <li><i class="fas fa-check-circle" aria-hidden="true"></i><div><strong>${esc(p.name)}</strong>${p.note ? `<span>${esc(p.note)}</span>` : ''}</div></li>`).join('')}
    </ul>
</div>` : '';

    const provHtml = providers.length ? `
<div class="insurance-column">
    <h3 class="cms-subheading"><i class="fas fa-handshake" aria-hidden="true"></i> Contracted Providers</h3>
    <ul class="insurance-list">${providers.map(p => {
        const site = safeUrl(p.website);
        const name = site ? `<a href="${esc(site)}" target="_blank" rel="noopener">${esc(p.name)}</a>` : esc(p.name);
        return `
        <li><i class="fas fa-check-circle" aria-hidden="true"></i><div><strong>${name}</strong>${p.type ? `<span>${esc(p.type)}</span>` : ''}</div></li>`;
    }).join('')}
    </ul>
</div>` : '';

    return `
<section class="insurance-section" id="insurance" aria-labelledby="insurance-heading">
    <div class="container">
        <div class="section-header">
            <h2 id="insurance-heading">Insurance &amp; Providers</h2>
            <p>${esc(data.intro || 'We work with the following plans and providers. Contact us to confirm coverage for your situation.')}</p>
        </div>
        <div class="insurance-grid${plans.length && providers.length ? '' : ' insurance-grid-single'}">${indent(planHtml + provHtml, 8)}
        </div>
    </div>
</section>`;
}

// ---------------------------------------------------------------- contact info

function telHref(phone) {
    return 'tel:' + String(phone || '').replace(/[^0-9+]/g, '');
}

function cityLine(c) {
    return `${c.city || ''}${c.city && c.state ? ', ' : ''}${c.state || ''} ${c.zip || ''}`.trim();
}

function contactValues(c) {
    return {
        phone: c.phone || '',
        email: c.email || '',
        hours: c.hours || '',
        hours_closed: c.hours_closed || '',
        street: c.street || '',
        city_line: cityLine(c)
    };
}

function renderFooterContact(c) {
    const addr = [c.street, cityLine(c)].filter(Boolean).join(', ');
    const rows = [];
    if (addr) rows.push(`
    <div class="contact-item">
        <i class="fas fa-map-marker-alt" aria-hidden="true"></i>
        <span>${esc(addr)}</span>
    </div>`);
    if (c.phone) rows.push(`
    <div class="contact-item">
        <i class="fas fa-phone-alt" aria-hidden="true"></i>
        <a href="${esc(telHref(c.phone))}">${esc(c.phone)}</a>
    </div>`);
    if (c.email) rows.push(`
    <div class="contact-item">
        <i class="fas fa-envelope" aria-hidden="true"></i>
        <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>
    </div>`);
    if (c.hours) rows.push(`
    <div class="contact-item">
        <i class="fas fa-clock" aria-hidden="true"></i>
        <span>${esc(c.hours)}</span>
    </div>`);
    return `
<div class="footer-contact">
    <h3>Contact Us</h3>${rows.join('')}
</div>`;
}

function renderReferral(c) {
    const steps = list(c.referral_steps).map(s => (typeof s === 'string' ? s : s && s.step)).filter(Boolean);
    const has = c.referral_intro || c.referral_phone || c.referral_fax || c.referral_email || steps.length;
    if (!has) return '';

    const ways = [];
    if (c.referral_phone) ways.push(`
        <a class="referral-way" href="${esc(telHref(c.referral_phone))}"><i class="fas fa-phone-alt" aria-hidden="true"></i><span><strong>Call</strong>${esc(c.referral_phone)}</span></a>`);
    if (c.referral_fax) ways.push(`
        <div class="referral-way"><i class="fas fa-fax" aria-hidden="true"></i><span><strong>Fax</strong>${esc(c.referral_fax)}</span></div>`);
    if (c.referral_email) ways.push(`
        <a class="referral-way" href="mailto:${esc(c.referral_email)}"><i class="fas fa-envelope" aria-hidden="true"></i><span><strong>Email</strong>${esc(c.referral_email)}</span></a>`);

    return `
<section class="referral-section" id="referrals" aria-labelledby="referral-heading">
    <div class="container">
        <div class="referral-box">
            <div class="referral-text">
                <h2 id="referral-heading">Make a Referral</h2>
                ${paragraphs(c.referral_intro).join('\n                ')}
                ${c.referral_contact_name ? `<p class="referral-contact">Referral contact: <strong>${esc(c.referral_contact_name)}</strong></p>` : ''}
                ${steps.length ? `<ol class="referral-steps">${steps.map(s => `
                    <li>${esc(s)}</li>`).join('')}
                </ol>` : ''}
                <p class="referral-privacy"><i class="fas fa-lock" aria-hidden="true"></i> Please don't send health information through our website's contact form.</p>
            </div>
            ${ways.length ? `<div class="referral-ways">${ways.join('')}
            </div>` : ''}
        </div>
    </div>
</section>`;
}

// Update phone/email/hours/address wherever they're tagged in a page,
// plus the search-engine data (JSON-LD) in the page head.
function applyContact(file, c) {
    const full = path.join(ROOT, file);
    const src = fs.readFileSync(full, 'utf8');
    const vals = contactValues(c);
    let out = src.replace(/(<(span|a)\b[^>]*\bdata-cms="(\w+)"[^>]*>)[^<]*(<\/\2>)/g,
        (m, open, tag, key, close) => (key in vals ? open + esc(vals[key]) + close : m));
    out = out.replace(/<a\b[^>]*\bdata-cms-href="(tel|mailto)"[^>]*>/g, (tag, kind) => {
        const href = kind === 'tel' ? telHref(vals.phone) : 'mailto:' + vals.email;
        return tag.replace(/href="[^"]*"/, `href="${esc(href)}"`);
    });
    out = out.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (m, a, json, b) => {
        const j = (v) => JSON.stringify(String(v)).slice(1, -1);
        let s = json;
        if (vals.phone) s = s.replace(/("telephone"\s*:\s*")[^"]*(")/g, `$1${j(vals.phone)}$2`);
        if (vals.email) s = s.replace(/("email"\s*:\s*")[^"]*(")/g, `$1${j(vals.email)}$2`);
        if (c.street) s = s.replace(/("streetAddress"\s*:\s*")[^"]*(")/g, `$1${j(c.street)}$2`);
        if (c.city) s = s.replace(/("addressLocality"\s*:\s*")[^"]*(")/g, `$1${j(c.city)}$2`);
        if (c.state) s = s.replace(/("addressRegion"\s*:\s*")[^"]*(")/g, `$1${j(c.state)}$2`);
        if (c.zip) s = s.replace(/("postalCode"\s*:\s*")[^"]*(")/g, `$1${j(c.zip)}$2`);
        return a + s + b;
    });
    if (out !== src) fs.writeFileSync(full, out, 'utf8');
}

// ---------------------------------------------------------------- write

function fill(file, name, html) {
    const full = path.join(ROOT, file);
    const src = fs.readFileSync(full, 'utf8');
    const crlf = (src.match(/\r\n/g) || []).length;
    const eol = crlf > (src.match(/\n/g) || []).length / 2 ? '\r\n' : '\n';
    const re = new RegExp(`([ \\t]*)<!-- CMS:${name}:start -->[\\s\\S]*?<!-- CMS:${name}:end -->`);
    const m = re.exec(src);
    if (!m) throw new Error(`Marker CMS:${name} not found in ${file}`);

    const pad = m[1];
    const body = html.trim()
        ? html.replace(/^\n+/, '').split('\n').map(l => (l.trim() ? pad + l : '')).join(eol) + eol
        : '';
    const block = `${pad}<!-- CMS:${name}:start -->${eol}${body}${pad}<!-- CMS:${name}:end -->`;
    const out = src.slice(0, m.index) + block + src.slice(m.index + m[0].length);
    if (out !== src) fs.writeFileSync(full, out, 'utf8');
}

try {
    fill('events.html', 'gallery', renderGallery());
    fill('events.html', 'featured-events', renderFeaturedEvents());
    fill('events.html', 'calendar', renderUpcomingCalendar());
    fill('events.html', 'newsletter', renderNewsletter());
    fill('contact.html', 'applications', renderApplications(
        ['participant_application', 'employment_application', 'volunteer_application'],
        'Applications & Forms', 'Download, print and complete the application you need'));
    fill('careers.html', 'applications', renderApplications(
        ['employment_application', 'volunteer_application'],
        'Prefer a Paper Application?', 'Download, print and complete an application'));
    fill('index.html', 'announcements', renderAnnouncements());
    fill('social-services.html', 'resources', renderResources());

    const about = readJSON('about.json');
    fill('about.html', 'about-intro', renderAboutIntro(about));
    fill('about.html', 'about-facility', renderAboutFacility(about));
    fill('about.html', 'team', renderTeam());
    fill('about.html', 'partners', renderPartners());
    fill('services.html', 'services', renderServices());
    fill('carebenactive.html', 'insurance', renderInsurance());

    const contact = readJSON('contact.json');
    fill('contact.html', 'referral', renderReferral(contact));
    const pages = fs.readdirSync(ROOT).filter(f => f.endsWith('.html'));
    pages.forEach(f => {
        if (fs.readFileSync(path.join(ROOT, f), 'utf8').includes('<!-- CMS:footer-contact:start -->')) {
            fill(f, 'footer-contact', renderFooterContact(contact));
        }
        applyContact(f, contact);
    });

    warnings.forEach(w => console.warn('WARNING: ' + w));
    console.log('Content build finished.');
} catch (err) {
    // Fail the deploy so a broken edit never replaces the live site
    console.error('Content build FAILED: ' + err.message);
    process.exit(1);
}
