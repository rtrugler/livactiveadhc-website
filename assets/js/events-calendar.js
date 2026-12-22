/**
 * Liv Active events calendar (events.html)
 * Draws the monthly calendar and the "Coming Up" list from the events that
 * staff enter in the website editor. scripts/build-content.js puts those
 * events into the page as JSON (#cms-events-data).
 */
(function () {
    'use strict';

    var dataEl = document.getElementById('cms-events-data');
    var root = document.getElementById('cms-calendar');
    if (!dataEl || !root) return;

    var events;
    try {
        events = JSON.parse(dataEl.textContent) || [];
    } catch (e) {
        return;
    }

    var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
        'August', 'September', 'October', 'November', 'December'];
    var MAX_CHIPS = 2;

    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function iso(y, m, d) { return y + '-' + pad(m + 1) + '-' + pad(d); }

    var now = new Date();
    var today = iso(now.getFullYear(), now.getMonth(), now.getDate());

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
    }

    function timeText(ev) {
        if (ev.s && ev.e) return ev.s + ' – ' + ev.e;
        return ev.s || '';
    }

    function prettyDate(d) {
        var p = d.split('-');
        var dt = new Date(+p[0], +p[1] - 1, +p[2]);
        return dt.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    }

    // Group events by day
    var byDay = {};
    events.forEach(function (ev) {
        (byDay[ev.d] = byDay[ev.d] || []).push(ev);
    });

    // Month range: this month through the month of the last event
    var minY = now.getFullYear(), minM = now.getMonth();
    var maxY = minY, maxM = minM;
    events.forEach(function (ev) {
        var y = +ev.d.slice(0, 4), m = +ev.d.slice(5, 7) - 1;
        if (y > maxY || (y === maxY && m > maxM)) { maxY = y; maxM = m; }
    });

    var viewY = minY, viewM = minM;

    var titleEl = root.querySelector('.cms-cal-title');
    var bodyEl = root.querySelector('.cms-cal-body');
    var prevBtn = root.querySelector('.cms-cal-prev');
    var nextBtn = root.querySelector('.cms-cal-next');
    var detailEl = root.querySelector('.cms-cal-detail');

    function render() {
        titleEl.textContent = MONTHS[viewM] + ' ' + viewY;
        prevBtn.disabled = viewY === minY && viewM === minM;
        nextBtn.disabled = viewY === maxY && viewM === maxM;

        var first = new Date(viewY, viewM, 1).getDay();
        var days = new Date(viewY, viewM + 1, 0).getDate();
        var html = '';
        var cell = 0;

        html += '<tr>';
        for (; cell < first; cell++) html += '<td class="cms-cal-empty" aria-hidden="true"></td>';

        for (var d = 1; d <= days; d++, cell++) {
            if (cell > 0 && cell % 7 === 0) html += '</tr><tr>';
            var key = iso(viewY, viewM, d);
            var list = byDay[key] || [];
            var cls = [];
            if (key === today) cls.push('cms-cal-today');
            if (key < today) cls.push('cms-cal-past');
            if (list.length) cls.push('cms-cal-has');

            var inner = '<span class="cms-cal-day">' + d + '</span>';
            if (list.length) {
                inner += '<span class="cms-cal-chips">';
                list.slice(0, MAX_CHIPS).forEach(function (ev) {
                    inner += '<span class="cms-chip cms-cat-' + esc(ev.c) + '">' + esc(ev.t) + '</span>';
                });
                if (list.length > MAX_CHIPS) {
                    inner += '<span class="cms-chip-more">+' + (list.length - MAX_CHIPS) + ' more</span>';
                }
                inner += '</span>';
                var label = list.length + (list.length === 1 ? ' event' : ' events') + ' on ' + prettyDate(key);
                html += '<td class="' + cls.join(' ') + '"><button type="button" class="cms-cal-btn" data-day="' + key +
                    '" aria-label="' + esc(label) + '">' + inner + '</button></td>';
            } else {
                html += '<td class="' + cls.join(' ') + '">' + inner + '</td>';
            }
        }
        while (cell % 7 !== 0) { html += '<td class="cms-cal-empty" aria-hidden="true"></td>'; cell++; }
        html += '</tr>';

        bodyEl.innerHTML = html;
        detailEl.hidden = true;
        detailEl.innerHTML = '';
    }

    function eventHtml(ev, showDate) {
        return '<div class="cms-event-item">' +
            '<span class="cms-event-bar cms-cat-' + esc(ev.c) + '" aria-hidden="true"></span>' +
            '<div class="cms-event-info">' +
            (showDate ? '<span class="cms-event-date">' + esc(prettyDate(ev.d)) + '</span>' : '') +
            '<h4>' + esc(ev.t) + '</h4>' +
            ((timeText(ev) || ev.l) ? '<p class="cms-event-meta">' +
                (timeText(ev) ? '<span><i class="fas fa-clock" aria-hidden="true"></i> ' + esc(timeText(ev)) + '</span>' : '') +
                (ev.l ? '<span><i class="fas fa-map-marker-alt" aria-hidden="true"></i> ' + esc(ev.l) + '</span>' : '') +
                '</p>' : '') +
            (ev.desc ? '<p>' + esc(ev.desc) + '</p>' : '') +
            (ev.img ? '<img src="' + esc(ev.img) + '" alt="' + esc(ev.t) + ' flyer" loading="lazy">' : '') +
            '</div></div>';
    }

    function showDay(key) {
        var list = byDay[key] || [];
        detailEl.innerHTML = '<h3>' + esc(prettyDate(key)) + '</h3>' +
            list.map(function (ev) { return eventHtml(ev, false); }).join('');
        detailEl.hidden = false;
        bodyEl.querySelectorAll('.cms-cal-btn').forEach(function (b) {
            b.setAttribute('aria-pressed', b.getAttribute('data-day') === key ? 'true' : 'false');
        });
        detailEl.focus({ preventScroll: true });
        detailEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    bodyEl.addEventListener('click', function (e) {
        var b = e.target.closest('.cms-cal-btn');
        if (b) showDay(b.getAttribute('data-day'));
    });

    prevBtn.addEventListener('click', function () {
        if (prevBtn.disabled) return;
        viewM--; if (viewM < 0) { viewM = 11; viewY--; }
        render();
    });
    nextBtn.addEventListener('click', function () {
        if (nextBtn.disabled) return;
        viewM++; if (viewM > 11) { viewM = 0; viewY++; }
        render();
    });

    // "Coming Up" list: refresh with the visitor's real date
    var upcomingEl = document.getElementById('cms-upcoming-list');
    if (upcomingEl) {
        var next = events.filter(function (ev) { return ev.d >= today; }).slice(0, 6);
        upcomingEl.innerHTML = next.length
            ? next.map(function (ev) { return eventHtml(ev, true); }).join('')
            : '<p class="cms-upcoming-empty">No upcoming events are posted right now. Please check back soon!</p>';
    }

    render();
})();
