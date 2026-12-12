// Director portal preview. All edits stay in memory until the page reloads.
const $ = (selector) => document.querySelector(selector);
const esc = (value) =>
    String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
const money = (value) => '₱' + Number(value).toLocaleString('en-PH');
const date = (value) =>
    value
        ? new Date(value + 'T12:00:00').toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : 'Unscheduled';
const icons = {
    overview: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    bookings: 'M5 4h14v17H5z M8 2v4m8-4v4M5 9h14M9 13h6m-6 4h4',
    packages: 'M3 7h18v13H3zM9 7V4h6v3M7 7v13M17 7v13',
    slots: 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 14h2m3 0h2m3 0h1M7 17h2m3 0h2',
    passengers:
        'M15 21v-2a6 6 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 4a3 3 0 0 1 0 6m1 4q5 0 5 7',
    exit: 'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',
    clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
    check: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7',
    wallet: 'M20 8V5H4v15h17V8H4m17 4h-6v4h6',
    eye: 'M2 12Q12 -3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
};
function icon(key) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[key]}"/></svg>`;
}

// Original landscape and compass for a standalone preview without project images.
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
$('#signin').onsubmit = (e) => {
    e.preventDefault();
    e.target.reset();
    location.hash = 'overview';
};
$('#logout').insertAdjacentHTML('afterbegin', icon('exit'));

// Sample tour data from the seven destination pages.
const nations = [
    'Mondstadt',
    'Liyue',
    'Inazuma',
    'Sumeru',
    'Fontaine',
    'Natlan',
    'Snezhnaya',
];
const packages = nations.map((name, id) => ({
    id,
    name,
    nation: name,
    price: [12500, 15000, 18000, 14000, 20000, 16500, 22000][id],
    duration: ['3D / 2N', '4D / 3N', '4D / 3N', '3D / 3N', '5D / 4N', '4D / 3N', '5D / 4N'][
        id
    ],
    status: 'Active',
}));
const slots = packages.map(({ id, name }) => ({
    id,
    tour: id,
    name,
    departure: [
        '2027-01-08',
        '2027-01-12',
        '2027-01-16',
        '2027-01-23',
        '2027-02-06',
        '2027-02-14',
        '2027-02-20',
    ][id],
    capacity: [16, 24, 20, 15, 18, 22, 14][id],
}));
const statuses = ['Pending', 'Confirmed', 'Cancelled'];
const bookings = [
    'Mika Santos',
    'Rafael Cruz',
    'Isabel Reyes',
    'Elena Lim',
    'Paolo Garcia',
    'Chloe Chen',
    'Miguel Flores',
    'Julia Ramos',
    'Marco Tan',
    'Ana Torres',
    'Lara Perez',
    'Leo Gomez',
].map((name, id) => {
    const tour = id % 7;
    return {
        id,
        ref: 'TT-' + (1042 - id),
        name,
        tour,
        slot: tour,
        price: packages[tour].price,
        original: nations[tour],
        status: statuses[[0, 1, 1, 0, 1, 2, 1, 0, 1, 1, 0, 1][id]],
    };
});
const passengers = bookings.map(({ id, name, ref }) => ({
    id,
    ref,
    name,
    email: name.toLowerCase().replace(' ', '.') + '@example.com',
    phone: '',
    notes: '',
}));
passengers.push({
    id: 12,
    ref: 'TT-1041',
    name: 'Alma Cruz',
    email: 'alma@example.com',
    phone: '',
    notes: 'Window seat',
});
let nextId = 100;
const pages = {
    overview: 'Overview',
    bookings: 'Booking queue',
    packages: 'Tour packages',
    slots: 'Slot inventory',
    passengers: 'Passengers',
};
const data = { overview: bookings, bookings, packages, slots, passengers };
const lookup = (id) => packages.find((p) => p.id === id);
const tourName = (b) => lookup(b.tour)?.name ?? b.original ?? b.name;
const departure = (b) => slots.find((s) => s.id === b.slot)?.departure ?? b.savedDeparture;
const count = (b) => passengers.filter((p) => p.ref === b.ref).length;
const amount = (b) => count(b) * b.price;
const reserved = (s) =>
    bookings
        .filter((b) => b.slot === s.id && b.status === 'Confirmed')
        .reduce((total, b) => total + count(b), 0);
const bookingOf = (p) => bookings.find((b) => b.ref === p.ref);
const nav = $('nav');
nav.innerHTML = Object.entries(pages)
    .map(([key, title]) => `<a href="#${key}">${icon(key)}${title}</a>`)
    .join('');
let page,
    query = '',
    filter = '',
    destination = '';
function route() {
    $('dialog').close();
    page = location.hash.slice(1);
    const login = !Object.hasOwn(pages, page);
    $('#login').hidden = !login;
    $('#portal').hidden = login;
    document.title = (login ? 'Director login' : pages[page]) + ' | Teyvat Tours';
    if (login) {
        $('#secret').type = 'password';
        $('#eye').setAttribute('aria-label', 'Show password');
        return;
    }
    nav.querySelectorAll('a').forEach((a) => {
        if (a.hash === location.hash) {
            a.setAttribute('aria-current', 'page');
            nav.scrollLeft = a.offsetLeft - 20;
        } else a.removeAttribute('aria-current');
    });
    query = filter = destination = '';
    $('#title').textContent = page === 'overview' ? 'Director dashboard' : pages[page];
    render();
    window.scrollTo(0, 0);
}
function metrics() {
    const confirmed = bookings.filter((b) => b.status === 'Confirmed');
    const cards = [
        ['bookings', 'Total bookings', bookings.length, '#deebfa', '#345681'],
        [
            'clock',
            'Pending',
            bookings.filter((b) => b.status === 'Pending').length,
            '#fff1cd',
            '#976213',
        ],
        ['check', 'Confirmed', confirmed.length, '#dcf3ea', '#17654c'],
        [
            'packages',
            'Active packages',
            packages.filter((p) => p.status === 'Active').length,
            '#ede7fb',
            '#675098',
        ],
        [
            'wallet',
            'Total revenue',
            money(confirmed.reduce((sum, b) => sum + amount(b), 0)),
            '#f8e7da',
            '#994e2c',
        ],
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
    overview: ['Reference', 'Customer', 'Package', 'Departure', 'Amount', 'Status'],
    bookings: [
        'Reference',
        'Customer',
        'Package',
        'Departure',
        'Guests',
        'Amount',
        'Status',
        'Action',
    ],
    packages: ['Package', 'Destination', 'Duration', 'Price / guest', 'Status', 'Actions'],
    slots: ['Package', 'Departure', 'Capacity', 'Confirmed', 'Available', 'Actions'],
    passengers: ['Passenger', 'Booking', 'Package', 'Departure', 'Actions'],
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
    const choices =
        page === 'packages'
            ? ['Active', 'Inactive']
            : page === 'slots'
              ? ['Available', 'Full']
              : statuses;
    const create = { packages: 'Add package', slots: 'Add departure' };
    const link = overview
        ? '<a class="action" href="#bookings">Manage bookings →</a>'
        : create[page]
          ? `<button class="primary" data-action="add">＋ ${create[page]}</button>`
          : '';
    $('#content').innerHTML = `${overview ? metrics() : ''}
<section class="panel">
<div class="row"><h2>${overview ? 'Recent bookings' : { bookings: 'All bookings', packages: 'Package catalog', slots: 'Departure slots', passengers: 'Passenger records' }[page]}</h2>${link}</div>
<div class="tools">
<input type="search" aria-label="Search records" placeholder="Search ${page === 'packages' || page === 'slots' ? 'packages or destinations' : 'names, references or packages'}…" value="${esc(query)}">
<select id="filter" aria-label="Filter by status"><option value="">All statuses</option>${options(choices, filter)}</select>
<select id="nation" aria-label="Filter by destination"><option value="">All destinations</option>${options(nations, destination)}</select>
</div>
<div class="scroll" tabindex="0" aria-label="Scrollable records"><table><thead><tr>${headers[page].map((x) => '<th>' + x + '</th>').join('')}</tr></thead><tbody></tbody></table></div></section>`;
    $('.tools input').oninput = (e) => {
        query = e.target.value;
        draw();
    };
    $('#filter').onchange = (e) => {
        filter = e.target.value;
        draw();
    };
    $('#nation').onchange = (e) => {
        destination = e.target.value;
        draw();
    };
    draw();
}
const badge = (status) => `<span class="badge ${status}">${status}</span>`;
const person = (name) =>
    `<div class="person"><span class="avatar">${esc(
        name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((s) => s[0])
            .join('')
            .toUpperCase(),
    )}</span>${esc(name)}</div>`;
function cells(r) {
    const edit = '<button data-action="edit">Edit</button>';
    const actions = `<div class="actions">${page === 'passengers' ? '<button data-action="view">View</button>' : ''}${edit}<button class="danger" data-action="delete">Delete</button></div>`;
    if (page === 'packages')
        return [
            esc(r.name),
            r.nation,
            esc(r.duration),
            money(r.price),
            badge(r.status),
            actions,
        ];
    if (page === 'slots') {
        const used = reserved(r);
        return [
            esc(tourName(r)),
            date(r.departure),
            r.capacity,
            `${used}<progress max="${Math.max(1, r.capacity)}" value="${used}"></progress>`,
            Math.max(0, r.capacity - used),
            edit,
        ];
    }
    if (page === 'passengers') {
        const b = bookingOf(r);
        return [person(r.name), r.ref, esc(tourName(b)), date(departure(b)), actions];
    }
    const common = [r.ref, person(r.name), esc(tourName(r)), date(departure(r))];
    if (page === 'overview') return [...common, money(amount(r)), badge(r.status)];
    return [
        ...common,
        count(r),
        money(amount(r)),
        `<select aria-label="Status for ${r.ref}">${options(statuses, r.status)}</select>`,
        '<button data-action="update">Update</button>',
    ];
}
function draw() {
    let rows = data[page].filter((r) => {
        const b = page === 'passengers' ? bookingOf(r) : r;
        const nation =
            page === 'packages' ? r.nation : (lookup(b.tour)?.nation ?? b.original);
        const status =
            page === 'slots'
                ? reserved(r) >= r.capacity
                    ? 'Full'
                    : 'Available'
                : b.status;
        return (
            (!filter || filter === status) &&
            (!destination || destination === nation) &&
            [r.name, r.ref, r.email, nation, tourName(b), r.departure]
                .join(' ')
                .toLowerCase()
                .includes(query.trim().toLowerCase())
        );
    });
    if (page === 'overview') rows = rows.slice(0, 5);
    $('tbody').innerHTML =
        rows
            .map(
                (r) =>
                    `<tr data-id="${r.id}">${cells(r)
                        .map(
                            (c, i) =>
                                '<td data-label="' + headers[page][i] + '">' + c + '</td>',
                        )
                        .join('')}</tr>`,
            )
            .join('') ||
        `<tr><td colspan="${headers[page].length}">No matching records</td></tr>`;
}

// Shared modal for package, inventory and passenger actions.
let timer;
function notify(message) {
    clearTimeout(timer);
    $('#toast').textContent = message;
    $('#toast').hidden = false;
    timer = setTimeout(() => ($('#toast').hidden = true), 2300);
}
const dialog = $('dialog');
const editor = $('#editor');
function modal(title, body, submit, onSave) {
    editor.innerHTML = `<div class="row"><h2 id="dialogTitle">${title}</h2><button type="button" aria-label="Close">×</button></div>${body}<div class="actions"><button type="button">${submit ? 'Cancel' : 'Close'}</button>${submit ? `<button class="${submit === 'Delete' ? 'danger' : 'primary'}">${submit}</button>` : ''}</div>`;
    editor
        .querySelectorAll('[type=button]')
        .forEach((button) => (button.onclick = () => dialog.close()));
    editor.onsubmit = (e) => {
        e.preventDefault();
        if (onSave) onSave(Object.fromEntries(new FormData(editor)));
        dialog.close();
        if (onSave) {
            render();
            notify(submit === 'Delete' ? 'Record deleted' : 'Changes saved in preview');
        }
    };
    dialog.showModal();
}
function field(label, key, value = '', type = 'text') {
    return `<label>${label}<input type="${type}" name="${key}" value="${esc(value)}"></label>`;
}
function select(label, key, values, current) {
    return `<label>${label}<select name="${key}">${options(values, current)}</select></label>`;
}
function editPackage(r) {
    const body =
        field('Package name', 'name', r?.name) +
        select('Destination', 'nation', nations, r?.nation) +
        field('Duration', 'duration', r?.duration ?? '3D / 2N') +
        field('Price per guest (₱)', 'price', r?.price, 'number') +
        select('Status', 'status', ['Active', 'Inactive'], r?.status);
    modal(
        r ? 'Edit package' : 'Add package',
        body,
        r ? 'Save changes' : 'Create package',
        (values) => {
            values.price = Number(values.price);
            values.name = values.name.trim() || values.nation;
            if (r) Object.assign(r, values);
            else packages.unshift({ id: nextId++, ...values });
        },
    );
}
function editSlot(r) {
    const available = packages;
    const choice = r
        ? `<p>${esc(tourName(r))} · ${reserved(r)} confirmed guests</p>`
        : `<label>Package<select name="tour">${available.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label>`;
    if (!r && !available.length) {
        modal('Departure slots', '<p>Create a package before scheduling a departure.</p>');
        return;
    }
    modal(
        r ? 'Edit departure' : 'Add departure',
        choice +
            field('Departure date', 'departure', r?.departure, 'date') +
            field('Total capacity', 'capacity', r?.capacity ?? 20, 'number'),
        'Save changes',
        (values) => {
            const tour = r?.tour ?? Number(values.tour);
            const changes = {
                departure: values.departure,
                capacity: Number(values.capacity),
            };
            if (r) Object.assign(r, changes);
            else slots.unshift({ id: nextId++, tour, name: lookup(tour).name, ...changes });
        },
    );
}
function passenger(r, view) {
    const details = {
        'Full name': r.name,
        Booking: r.ref,
        Package: tourName(bookingOf(r)),
        Email: r.email,
        Phone: r.phone,
        Notes: r.notes,
    };
    if (view) {
        modal(
            'Passenger details',
            '<dl>' +
                Object.entries(details)
                    .map(([key, value]) => `<dt>${key}</dt><dd>${esc(value || '—')}</dd>`)
                    .join('') +
                '</dl>',
        );
        return;
    }
    modal(
        'Edit passenger',
        field('Full name', 'name', r.name) +
            field('Email', 'email', r.email, 'email') +
            field('Phone', 'phone', r.phone, 'tel') +
            `<label>Notes<textarea name="notes">${esc(r.notes)}</textarea></label>`,
        'Save changes',
        (values) => Object.assign(r, values),
    );
}
$('#content').onclick = (e) => {
    const button = e.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    const row = button.closest('tr');
    const records = data[page];
    const r = records.find((x) => x.id === Number(row?.dataset.id));
    if (action === 'update') {
        r.status = row.querySelector('select').value;
        render();
        notify(r.ref + ' updated to ' + r.status);
        return;
    }
    if (action === 'delete') {
        const packageRemoval = page === 'packages';
        modal(
            packageRemoval ? 'Delete package?' : 'Delete passenger?',
            `<p>Remove <strong>${esc(r.name)}</strong> from ${packageRemoval ? 'the catalog and slot inventory' : 'booking ' + r.ref}? This changes the preview only.</p>`,
            'Delete',
            () => {
                records.splice(records.indexOf(r), 1);
                if (packageRemoval) {
                    bookings
                        .filter((b) => b.tour === r.id)
                        .forEach((b) => {
                            b.savedDeparture = departure(b);
                            b.original = r.name;
                        });
                    for (let i = slots.length - 1; i >= 0; i--) {
                        if (slots[i].tour === r.id) slots.splice(i, 1);
                    }
                }
            },
        );
        return;
    }
    if (page === 'packages') editPackage(r);
    if (page === 'slots') editSlot(r);
    if (page === 'passengers') passenger(r, action === 'view');
};
window.addEventListener('hashchange', route);
route();
