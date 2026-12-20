const $ = (selector) => document.querySelector(selector);
const esc = (value) =>
    String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
const money = (value) =>
    '₱' +
    Number(value || 0).toLocaleString('en-PH', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    });
const formatDate = (value) => {
    if (!value) return 'Unscheduled';
    const parsed = new Date(value + 'T12:00:00');
    return Number.isNaN(parsed.getTime())
        ? value
        : parsed.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          });
};

const icons = {
    overview: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    bookings: 'M5 4h14v17H5z M8 2v4m8-4v4M5 9h14M9 13h6m-6 4h4',
    packages: 'M3 7h18v13H3zM9 7V4h6v3M7 7v13M17 7v13',
    inquiries: 'M4 5h16v14H4z M4 7l8 6 8-6',
    passengers:
        'M15 21v-2a6 6 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 4a3 3 0 0 1 0 6m1 4q5 0 5 7',
    exit: 'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',
    wallet: 'M20 8V5H4v15h17V8H4m17 4h-6v4h6',
    eye: 'M2 12Q12 -3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
};
function icon(key) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[key]}"/></svg>`;
}

function landscape(id) {
    return `<svg class="land" viewBox="0 0 1200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#236077"/><stop offset=".58" stop-color="#efc78c"/><stop offset="1" stop-color="#fcedc5"/></linearGradient></defs>
<path fill="url(#${id})" d="M0 0h1200v200H0z"/>
<g fill="none" stroke="#fff1ba" opacity=".65"><circle cx="877" cy="123" r="94"/><circle cx="877" cy="123" r="87"/></g>
<circle cx="877" cy="123" r="77" fill="#fff1ba"/>
<path fill="#a39178" d="M0 145L600 40 794 130 844 111 900 134 1070 52 1200 90V161H0Z"/>
<path fill="#507478" d="M0 98L555 71 733 138 793 122 912 159 1045 104 1200 52V166H0Z"/>
<path fill="#ffe4a2" d="M660 166H1050L720 200Z"/>
<path fill="#24515b" d="M0 55L664 107 762 149 902 174 777 200H0Z M1200 79L1100 111 925 179 994 178 896 200H1200Z"/>
<g fill="#102f40"><path d="M1200 115Q1110 140 963 200H1200Z M0 53L627 118 811 200H0Z"/>
<g transform="translate(1053 81)"><path d="M-20 82L-12 2H12L20 82ZM-22 0L0 -30 22 0Z"/>
<g transform="rotate(34)">${[0, 90, 180, 270].map((a) => `<path transform="rotate(${a})" d="M-2 0V-65H11V-19H2V0Z"/>`).join('')}</g>
<path fill="#ffdc8b" d="M-3 16h6v10h-6zM-4 40h8v15h-8z"/></g>
<path d="M1090 147V103l16-14 16 14v44zM1126 143V82l11-45 11 45v61z"/>
</g><path stroke="#173f4b" stroke-width="3" fill="none" d="M747 40q10 0 13 7 5-8 13-8m-29 27q-11 0-17 9-6-8-17-8m77-40q8 0 12 6 4-6 12-6"/>
<path fill="#ffe9ae" d="M669 22l2 8 6 2-6 2-2 8-2-8-6-2 6-2zM966 10l2 7 5 2-5 2-2 7-2-7-5-2 5-2z"/></svg>`;
}

document.querySelectorAll('.brand').forEach((el) => {
    el.innerHTML = `<div class="mark"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="16" stroke="#ffdc96" fill="none"/><path fill="#ffdc96" fill-rule="evenodd" d="M22 0L27 17 44 22 27 27 22 44 17 27 0 22 17 17ZM22 13L19 22 22 31 25 22Z"/></svg></div><div>TEYVAT TOURS<span>SEVEN NATIONS. ONE JOURNEY.</span></div>`;
    const image = new Image();
    image.alt = '';
    image.onload = () => el.querySelector('.mark').replaceChildren(image);
    image.src = 'assets/images/tt-logo.png';
});

$('.scene').insertAdjacentHTML('afterbegin', landscape('dawn'));
$('header').insertAdjacentHTML('afterbegin', landscape('sunset'));
$('#eye').innerHTML = icon('eye');
$('#eye').onclick = () => {
    const visible = $('#secret').type === 'password';
    $('#secret').type = visible ? 'text' : 'password';
    $('#eye').setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
};
$('#logout').insertAdjacentHTML('afterbegin', icon('exit'));

const baseNations = [
    'Mondstadt',
    'Liyue',
    'Inazuma',
    'Sumeru',
    'Fontaine',
    'Natlan',
    'Snezhnaya',
];
const pages = {
    overview: 'Overview',
    bookings: 'Booking queue',
    packages: 'Tour packages',
    inquiries: 'Inquiries',
};

let authenticated = false;
let packages = [];
let bookings = [];
let inquiries = [];
let page = 'login';
let query = '';
let filter = '';
let destination = '';

const guests = (b) => Number(b.adults || 0) + Number(b.children || 0);
const amount = (b) => guests(b) * Number(b.base_price || 0);
const allNations = () => {
    const extras = [
        ...packages.map((p) => p.region_name),
        ...bookings.map((b) => b.region_name),
        ...inquiries.map((i) => i.preferred_destination),
    ].filter(Boolean);
    return [...new Set([...baseNations, ...extras])];
};
const dataset = () =>
    page === 'packages' ? packages : page === 'inquiries' ? inquiries : bookings;
const rowId = (r) =>
    page === 'packages'
        ? r.package_id
        : page === 'inquiries'
          ? r.inquiry_id
          : r.booking_id;

const nav = $('nav');
nav.innerHTML = Object.entries(pages)
    .map(([key, title]) => `<a href="#${key}">${icon(key)}${title}</a>`)
    .join('');

async function fetchJson(url, options = {}) {
    const res = await fetch(url, { credentials: 'same-origin', ...options });
    let data = null;
    try {
        data = await res.json();
    } catch {
        return {
            ok: false,
            status: res.status,
            data: { success: false, message: 'Server returned an invalid response.' },
        };
    }
    return { ok: res.ok, status: res.status, data };
}

async function loadDashboardData() {
    const res = await fetchJson('get_director_data.php');
    if (res.status === 401) {
        authenticated = false;
        return { ok: false, unauthorized: true, message: res.data?.message };
    }
    if (!res.ok || !res.data?.success) {
        return {
            ok: false,
            unauthorized: false,
            message: res.data?.message || 'Unable to load dashboard data.',
        };
    }
    packages = res.data.packages || [];
    bookings = res.data.bookings || [];
    inquiries = res.data.inquiries || [];
    authenticated = true;
    return { ok: true };
}

$('#signin').onsubmit = async (e) => {
    e.preventDefault();
    const errorEl = $('#loginError');
    const submitBtn = e.target.querySelector('button[type="submit"]');
    errorEl.textContent = '';
    submitBtn.disabled = true;

    try {
        const res = await fetchJson('login.php', {
            method: 'POST',
            body: new FormData(e.target),
        });
        if (!res.ok || !res.data?.success) {
            errorEl.textContent = res.data?.message || 'Login failed. Please try again.';
            return;
        }

        const loaded = await loadDashboardData();
        if (!loaded.ok) {
            errorEl.textContent = loaded.message;
            return;
        }

        e.target.reset();
        errorEl.textContent = '';
        if (location.hash === '#overview') {
            route();
        } else {
            location.hash = 'overview';
        }
    } catch {
        errorEl.textContent = 'Unable to connect to server. Make sure Laragon is running.';
    } finally {
        submitBtn.disabled = false;
    }
};

$('#logout').onclick = async (e) => {
    e.preventDefault();
    try {
        await fetch('logout.php', { method: 'POST', credentials: 'same-origin' });
    } catch {}
    authenticated = false;
    packages = [];
    bookings = [];
    inquiries = [];
    $('#loginError').textContent = '';
    if (location.hash === '#login') {
        route();
    } else {
        location.hash = 'login';
    }
};

function route() {
    $('dialog').close();
    const hash = location.hash.slice(1);
    const showLogin = !authenticated || !Object.hasOwn(pages, hash);
    page = showLogin ? 'login' : hash;
    $('#login').hidden = !showLogin;
    $('#portal').hidden = showLogin;
    document.title = (showLogin ? 'Director login' : pages[page]) + ' | Teyvat Tours';

    if (showLogin) {
        $('#secret').type = 'password';
        $('#eye').setAttribute('aria-label', 'Show password');
        return;
    }

    nav.querySelectorAll('a').forEach((a) => {
        if (a.hash === '#' + page) {
            a.setAttribute('aria-current', 'page');
            nav.scrollLeft = a.offsetLeft - 20;
        } else {
            a.removeAttribute('aria-current');
        }
    });
    query = '';
    filter = '';
    destination = '';
    $('#title').textContent = page === 'overview' ? 'Director dashboard' : pages[page];
    render();
    window.scrollTo(0, 0);
}

function metrics() {
    const totalGuests = bookings.reduce((sum, b) => sum + guests(b), 0);
    const totalRevenue = bookings.reduce((sum, b) => sum + amount(b), 0);
    const cards = [
        ['bookings', 'Total bookings', bookings.length, '#deebfa', '#345681'],
        ['passengers', 'Total guests', totalGuests, '#dcf3ea', '#17654c'],
        ['inquiries', 'Inquiries', inquiries.length, '#fff1cd', '#976213'],
        ['packages', 'Tour packages', packages.length, '#ede7fb', '#675098'],
        ['wallet', 'Est. revenue', money(totalRevenue), '#f8e7da', '#994e2c'],
    ];
    return (
        '<div class="metrics">' +
        cards
            .map(
                ([key, label, value, tint, tone]) =>
                    `<div class="metric"><i style="--tint:${tint};--tone:${tone}">${icon(key)}</i><span>${label}</span><strong>${value}</strong></div>`,
            )
            .join('') +
        '</div>'
    );
}

const headers = {
    overview: ['ID', 'Customer', 'Package', 'Travel date', 'Guests', 'Amount'],
    bookings: ['ID', 'Customer', 'Package', 'Travel date', 'Guests', 'Amount', 'Payment', 'Actions'],
    packages: ['Package', 'Destination', 'Duration', 'Price / guest', 'Actions'],
    inquiries: ['ID', 'Client', 'Destination', 'Topic', 'Email', 'Actions'],
};

function options(values, current) {
    return values
        .map(
            (x) =>
                `<option value="${esc(x)}" ${x === current ? 'selected' : ''}>${esc(x)}</option>`,
        )
        .join('');
}

function render() {
    const overview = page === 'overview';
    const filterChoices =
        page === 'bookings'
            ? [...new Set(bookings.map((b) => b.payment_method).filter(Boolean))]
            : page === 'inquiries'
              ? [...new Set(inquiries.map((i) => i.topic).filter(Boolean))]
              : [];
    const filterLabel = page === 'bookings' ? 'All payments' : 'All topics';
    const actionEl = overview
        ? '<a class="action" href="#bookings">Manage bookings →</a>'
        : page === 'packages'
          ? '<button class="primary" data-action="add">＋ Add package</button>'
          : '';
    const sectionTitle = overview
        ? 'Recent bookings'
        : {
              bookings: 'All bookings',
              packages: 'Package catalog',
              inquiries: 'Client inquiries',
          }[page];

    $('#content').innerHTML = `${overview ? metrics() : ''}
<section class="panel">
<div class="row"><h2>${sectionTitle}</h2>${actionEl}</div>
<div class="tools">
<input type="search" aria-label="Search records" placeholder="Search ${page === 'packages' ? 'packages or destinations' : 'names, emails, IDs or destinations'}…" value="${esc(query)}">
${
    filterChoices.length
        ? `<select id="filter" aria-label="Filter"><option value="">${filterLabel}</option>${options(filterChoices, filter)}</select>`
        : ''
}
<select id="nation" aria-label="Filter by destination"><option value="">All destinations</option>${options(allNations(), destination)}</select>
</div>
<div class="scroll" tabindex="0" aria-label="Scrollable records"><table><thead><tr>${headers[page].map((x) => '<th>' + x + '</th>').join('')}</tr></thead><tbody></tbody></table></div></section>`;

    $('.tools input').oninput = (e) => {
        query = e.target.value;
        draw();
    };
    const filterEl = $('#filter');
    if (filterEl) {
        filterEl.onchange = (e) => {
            filter = e.target.value;
            draw();
        };
    }
    $('#nation').onchange = (e) => {
        destination = e.target.value;
        draw();
    };
    draw();
}

const person = (name) => {
    const clean = String(name || '?').trim() || '?';
    const initials = clean
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0])
        .join('')
        .toUpperCase();
    return `<div class="person"><span class="avatar">${esc(initials)}</span>${esc(clean)}</div>`;
};

function cells(r) {
    if (page === 'packages') {
        return [
            esc(r.package_name),
            esc(r.region_name),
            esc(r.duration),
            money(r.base_price),
            '<div class="actions"><button data-action="edit">Edit</button><button class="danger" data-action="delete">Delete</button></div>',
        ];
    }
    if (page === 'inquiries') {
        return [
            'INQ-' + esc(r.inquiry_id),
            person(r.client_name),
            esc(r.preferred_destination || '—'),
            esc(r.topic || '—'),
            esc(r.email),
            '<div class="actions"><button data-action="view">View</button><button class="danger" data-action="delete">Delete</button></div>',
        ];
    }
    const common = [
        'BK-' + esc(r.booking_id),
        person(r.client_name),
        esc(r.package_name || r.region_name || 'Package #' + r.package_id),
        formatDate(r.travel_date),
        guests(r),
        money(amount(r)),
    ];
    if (page === 'overview') return common;
    return [
        ...common,
        esc(r.payment_method || '—'),
        '<div class="actions"><button data-action="view">View</button><button class="danger" data-action="delete">Delete</button></div>',
    ];
}

function draw() {
    const q = query.trim().toLowerCase();
    let rows = dataset().filter((r) => {
        if (page === 'packages') {
            return (
                (!destination || destination === r.region_name) &&
                [r.package_id, r.package_name, r.region_name, r.duration, r.description]
                    .join(' ')
                    .toLowerCase()
                    .includes(q)
            );
        }
        if (page === 'inquiries') {
            return (
                (!filter || filter === r.topic) &&
                (!destination || destination === r.preferred_destination) &&
                [
                    'inq-' + r.inquiry_id,
                    r.inquiry_id,
                    r.client_name,
                    r.email,
                    r.contact_number,
                    r.preferred_destination,
                    r.topic,
                    r.message,
                ]
                    .join(' ')
                    .toLowerCase()
                    .includes(q)
            );
        }
        return (
            (!filter || filter === r.payment_method) &&
            (!destination || destination === r.region_name) &&
            [
                'bk-' + r.booking_id,
                r.booking_id,
                r.client_name,
                r.email,
                r.contact_number,
                r.region_name,
                r.package_name,
                r.travel_date,
                r.payment_method,
                r.special_requests,
            ]
                .join(' ')
                .toLowerCase()
                .includes(q)
        );
    });

    if (page === 'overview') rows = rows.slice(0, 5);

    $('tbody').innerHTML =
        rows
            .map(
                (r) =>
                    `<tr data-id="${esc(rowId(r))}">${cells(r)
                        .map(
                            (c, i) =>
                                `<td data-label="${esc(headers[page][i])}">${c}</td>`,
                        )
                        .join('')}</tr>`,
            )
            .join('') ||
        `<tr><td colspan="${headers[page].length}">No matching records</td></tr>`;
}

let timer;
function notify(message) {
    clearTimeout(timer);
    $('#toast').textContent = message;
    $('#toast').hidden = false;
    timer = setTimeout(() => ($('#toast').hidden = true), 2600);
}

const dialog = $('dialog');
const editor = $('#editor');

function modal(title, body, submit, onSave) {
    editor.innerHTML = `<div class="row"><h2 id="dialogTitle">${esc(title)}</h2><button type="button" aria-label="Close">×</button></div>${body}<p class="note" id="modalError"></p><div class="actions"><button type="button">${submit ? 'Cancel' : 'Close'}</button>${submit ? `<button type="submit" class="${submit === 'Delete' ? 'danger' : 'primary'}">${esc(submit)}</button>` : ''}</div>`;
    editor
        .querySelectorAll('[type=button]')
        .forEach((button) => (button.onclick = () => dialog.close()));
    editor.onsubmit = async (e) => {
        e.preventDefault();
        if (!onSave) {
            dialog.close();
            return;
        }
        const errorEl = $('#modalError');
        const submitBtn = editor.querySelector('[type=submit]');
        errorEl.textContent = '';
        submitBtn.disabled = true;

        try {
            const result = await onSave(new FormData(editor));
            if (result?.ok === false) {
                errorEl.textContent = result.message || 'Action failed.';
                return;
            }
            dialog.close();
            render();
            if (result?.message) notify(result.message);
        } catch {
            errorEl.textContent = 'Unable to connect to server.';
        } finally {
            submitBtn.disabled = false;
        }
    };
    dialog.showModal();
}

function field(label, key, value = '', type = 'text', extraAttrs = '') {
    return `<label>${esc(label)}<input type="${type}" name="${esc(key)}" value="${esc(value)}" ${extraAttrs}></label>`;
}

function select(label, key, values, current) {
    return `<label>${esc(label)}<select name="${esc(key)}">${options(values, current)}</select></label>`;
}

async function runAction(formData) {
    const res = await fetchJson('director_action.php', {
        method: 'POST',
        body: formData,
    });
    if (res.status === 401) {
        authenticated = false;
        route();
        $('#loginError').textContent = 'Session expired. Please log in again.';
        return { ok: false, message: 'Session expired. Please log in again.' };
    }
    if (!res.ok || !res.data?.success) {
        return { ok: false, message: res.data?.message || 'Action failed.' };
    }
    const reloaded = await loadDashboardData();
    if (!reloaded.ok) {
        return { ok: false, message: reloaded.message };
    }
    return { ok: true, message: res.data.message };
}

function editPackage(r) {
    const nationChoices =
        r?.region_name && !baseNations.includes(r.region_name)
            ? [...baseNations, r.region_name]
            : baseNations;
    const body =
        (r ? `<input type="hidden" name="package_id" value="${esc(r.package_id)}">` : '') +
        field('Package name', 'package_name', r?.package_name, 'text', 'required') +
        select('Destination', 'region_name', nationChoices, r?.region_name || baseNations[0]) +
        field('Duration', 'duration', r?.duration || '3D / 2N', 'text', 'required') +
        field(
            'Price per guest (₱)',
            'base_price',
            r?.base_price ?? '',
            'number',
            'min="0" step="0.01" required',
        ) +
        `<label>Description<textarea name="description">${esc(r?.description ?? '')}</textarea></label>`;

    modal(
        r ? 'Edit package' : 'Add package',
        body,
        r ? 'Save changes' : 'Create package',
        async (formData) => {
            formData.append('action', 'save_package');
            return runAction(formData);
        },
    );
}

function viewDetails(title, details) {
    modal(
        title,
        '<dl>' +
            Object.entries(details)
                .map(([key, value]) => `<dt>${esc(key)}</dt><dd>${esc(value || '—')}</dd>`)
                .join('') +
            '</dl>',
    );
}

$('#content').onclick = (e) => {
    const button = e.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    const row = button.closest('tr');
    const r = dataset().find((x) => Number(rowId(x)) === Number(row?.dataset.id));

    if (action === 'add' && page === 'packages') {
        editPackage(null);
        return;
    }
    if (!r) return;

    if (action === 'edit' && page === 'packages') {
        editPackage(r);
        return;
    }
    if (action === 'view' && page === 'bookings') {
        viewDetails('Booking details', {
            'Booking ID': 'BK-' + r.booking_id,
            Customer: r.client_name,
            Email: r.email,
            'Contact number': r.contact_number,
            Package: r.package_name || 'Package #' + r.package_id,
            Destination: r.region_name,
            'Travel date': formatDate(r.travel_date),
            Guests: `${r.adults} adult(s), ${r.children} child(ren)`,
            'Estimated total': money(amount(r)),
            'Payment method': r.payment_method,
            'Special requests': r.special_requests,
        });
        return;
    }
    if (action === 'view' && page === 'inquiries') {
        viewDetails('Inquiry details', {
            'Inquiry ID': 'INQ-' + r.inquiry_id,
            Client: r.client_name,
            Email: r.email,
            'Contact number': r.contact_number,
            'Preferred destination': r.preferred_destination,
            Topic: r.topic,
            Message: r.message,
        });
        return;
    }
    if (action === 'delete') {
        const cfg =
            page === 'packages'
                ? {
                      title: 'Delete package?',
                      label: r.package_name,
                      action: 'delete_package',
                      idKey: 'package_id',
                      idVal: r.package_id,
                  }
                : page === 'inquiries'
                  ? {
                        title: 'Delete inquiry?',
                        label: `INQ-${r.inquiry_id} (${r.client_name})`,
                        action: 'delete_inquiry',
                        idKey: 'inquiry_id',
                        idVal: r.inquiry_id,
                    }
                  : {
                        title: 'Delete booking?',
                        label: `BK-${r.booking_id} (${r.client_name})`,
                        action: 'delete_booking',
                        idKey: 'booking_id',
                        idVal: r.booking_id,
                    };

        modal(
            cfg.title,
            `<p>Permanently remove <strong>${esc(cfg.label)}</strong> from the database?</p>`,
            'Delete',
            async () => {
                const formData = new FormData();
                formData.append('action', cfg.action);
                formData.append(cfg.idKey, cfg.idVal);
                return runAction(formData);
            },
        );
    }
};

window.addEventListener('hashchange', route);

async function init() {
    const loaded = await loadDashboardData();
    if (loaded.ok && (!location.hash || location.hash === '#login')) {
        location.hash = 'overview';
        return;
    }
    route();
}
init();