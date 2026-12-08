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

function renderCalendar(settings) {
    const id = String(settings.google_calendar_id || '').trim();
    if (!id) return ''; // no calendar connected yet -> hide the section

    const src = encodeURIComponent(id);
    const base = `https://calendar.google.com/calendar/embed?src=${src}&amp;ctz=America%2FNew_York&amp;showTitle=0&amp;showPrint=0&amp;showCalendars=0&amp;showTz=0&amp;wkst=1`;

    return `
<section class="upcoming-events-section" id="upcoming-events">
    <div class="container">
        <div class="section-header">
            <h2>Calendar of Upcoming Events</h2>
            <p>Stay updated on all our scheduled activities and special events</p>
        </div>

        <div class="calendar-container gcal-container">
            <!-- Month view (tablets and computers) -->
            <iframe class="gcal-embed gcal-month"
                src="${base}&amp;mode=MONTH"
                title="Liv Active calendar of upcoming events (month view)"
                loading="lazy"></iframe>
            <!-- List view (phones) -->
            <iframe class="gcal-embed gcal-agenda"
                src="${base}&amp;mode=AGENDA&amp;showTabs=0"
                title="Liv Active calendar of upcoming events (list view)"
                loading="lazy"></iframe>
        </div>
    </div>
</section>`;
}

function renderNewsletter(settings) {
    const cards = [];
    const news = safeUrl(settings.newsletter_url);
    const cal = safeUrl(settings.activity_calendar_url);

    if (news) cards.push(`
    <a class="newsletter-card" href="${esc(news)}" target="_blank" rel="noopener">
        <span class="newsletter-icon"><i class="fas fa-newspaper" aria-hidden="true"></i></span>
        <h3>Monthly Newsletter</h3>
        <p>News, highlights and announcements from our center.</p>
        <span class="btn btn-primary">View Newsletter (PDF)</span>
    </a>`);

    if (cal) cards.push(`
    <a class="newsletter-card" href="${esc(cal)}" target="_blank" rel="noopener">
        <span class="newsletter-icon"><i class="fas fa-calendar-check" aria-hidden="true"></i></span>
        <h3>Activity Calendar</h3>
        <p>Our full schedule of daily activities for the month.</p>
        <span class="btn btn-secondary">View Activity Calendar (PDF)</span>
    </a>`);

    if (cards.length === 0) return ''; // nothing linked yet -> hide the section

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
    const settings = readJSON('settings.json');
    fill('events.html', 'gallery', renderGallery());
    fill('events.html', 'featured-events', renderFeaturedEvents());
    fill('events.html', 'calendar', renderCalendar(settings));
    fill('events.html', 'newsletter', renderNewsletter(settings));
    fill('index.html', 'announcements', renderAnnouncements());
    fill('social-services.html', 'resources', renderResources());

    warnings.forEach(w => console.warn('WARNING: ' + w));
    console.log('Content build finished.');
} catch (err) {
    // Fail the deploy so a broken edit never replaces the live site
    console.error('Content build FAILED: ' + err.message);
    process.exit(1);
}
