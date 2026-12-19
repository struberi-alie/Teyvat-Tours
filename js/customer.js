/* ==========================================================
   CUSTOMER VIEW
   Package filters, departures, add-ons, passenger records,
   price breakdown, countdowns and booking lookup.
   Requires js/tours-data.js and the helpers in js/app.js.
   Bookings are kept in this browser until the backend is ready.
   ========================================================== */
const CustomerView = (() => {
    const STORAGE_KEY = 'teyvat-tours-bookings';
    const HOUR = 60 * 60 * 1000;
    const PAYMENT_LABELS = { gcash: 'GCash', card: 'Credit card / Debit card', bank: 'Bank transfer' };

    /* ---------- Formatting ---------- */
    const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => `&#${character.charCodeAt(0)};`);
    const peso = value => `₱${Number(value).toLocaleString('en-PH')}`;
    const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
    const formatDate = value => new Date(`${value}T12:00:00`).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric'
    });
    const formatDateTime = value => new Date(value).toLocaleString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'
    });
    const fullName = passenger => `${passenger.first} ${passenger.last}`.trim();
    const localToday = () => {
        const now = new Date();
        return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
            .map(part => String(part).padStart(2, '0')).join('-');
    };

    /* ---------- Countdown: any element with data-countdown="<timestamp>" ---------- */
    function updateCountdowns() {
        let ended = false;
        document.querySelectorAll('[data-countdown]').forEach(element => {
            const remaining = Number(element.dataset.countdown) - Date.now();
            if (remaining <= 0) {
                element.removeAttribute('data-countdown');
                element.textContent = 'Time is up';
                ended = true;
                return;
            }
            const seconds = Math.ceil(remaining / 1000);
            const pad = number => String(number).padStart(2, '0');
            element.textContent = `${Math.floor(seconds / 86400)}d ${pad(Math.floor(seconds / 3600) % 24)}h ` +
                `${pad(Math.floor(seconds / 60) % 60)}m ${pad(seconds % 60)}s`;
        });
        // Redraw only after every timer is updated.
        if (ended) document.dispatchEvent(new Event('countdown-ended'));
    }

    /* ---------- Saved bookings ---------- */
    let memoryBookings = [];
    function readBookings() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(saved) ? saved : memoryBookings;
        } catch {
            return memoryBookings;
        }
    }

    function saveBooking(booking) {
        memoryBookings = [booking, ...readBookings().filter(item => item.reference !== booking.reference)];
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryBookings));
        } catch { /* Storage is blocked: the booking lasts until the page closes. */ }
    }

    // A pending booking whose payment deadline has passed is shown as expired.
    const statusOf = booking =>
        booking.status === 'Pending' && Date.now() >= booking.paymentDue ? 'Expired' : booking.status;

    function findBooking(reference) {
        const saved = readBookings().find(item => item.reference === reference);
        const sample = SAMPLE_BOOKINGS.find(item => item.reference === reference);
        if (!sample) return saved;
        // Keep sample deadlines in the future so every status can always be reviewed.
        return { ...structuredClone(sample), ...saved, paymentDue: new Date().setHours(47, 59, 59, 0) };
    }

    /* ---------- Inventory ---------- */
    const findPackage = id => TOUR_PACKAGES.find(item => item.id === Number(id));

    function bookingDeadline(date) {
        const deadline = new Date(`${date}T23:59:59`);
        deadline.setDate(deadline.getDate() - BOOKING_CUTOFF_DAYS);
        return deadline.getTime();
    }

    // Bookings made in this browser also use up slots; expired ones release them.
    function slotsLeft(tour, departure) {
        const held = readBookings()
            .filter(item => !SAMPLE_BOOKINGS.some(sample => sample.reference === item.reference))
            .filter(item => item.packageId === tour.id && item.date === departure.date)
            .filter(item => ['Pending', 'Confirmed'].includes(statusOf(item)))
            .reduce((total, item) => total + item.adults + item.children, 0);
        return Math.max(0, departure.capacity - departure.booked - held);
    }

    function departureState(tour, departure) {
        const left = slotsLeft(tour, departure);
        const closed = Date.now() >= bookingDeadline(departure.date);
        return {
            left,
            open: !closed && left > 0,
            label: closed ? 'Booking closed' : left ? `${plural(left, 'slot')} left` : 'Sold out'
        };
    }

    const openDepartures = tour => tour.departures.filter(departure => departureState(tour, departure).open);

    /* ---------- Itemized breakdown ---------- */
    function breakdown({ packageId, adults, children, addOns }) {
        const tour = findPackage(packageId);
        const lines = [];
        const add = (label, quantity, price) => {
            if (quantity) lines.push({ label, detail: `${quantity} × ${peso(price)}`, amount: quantity * price });
        };
        add(`${tour.name} package, adult`, adults, tour.price);
        add(`${tour.name} package, child`, children, tour.price);
        addOns.forEach(id => {
            const addOn = TOUR_ADD_ONS[id];
            add(addOn.name, addOn.per === 'person' ? adults + children : 1, addOn.price);
        });
        return { lines, total: lines.reduce((sum, line) => sum + line.amount, 0) };
    }

    function breakdownHtml(booking) {
        if (!booking.adults && !booking.children) {
            return '<p class="cv-muted">Add travelers to see your price breakdown.</p>';
        }
        const { lines, total } = breakdown(booking);
        return `<table class="cv-breakdown">
            <thead><tr><th scope="col">Item</th><th scope="col">Qty × price</th><th scope="col">Amount</th></tr></thead>
            <tbody>${lines.map(line => `<tr><td>${escapeHtml(line.label)}</td><td>${line.detail}</td><td>${peso(line.amount)}</td></tr>`).join('')}</tbody>
            <tfoot><tr><th scope="row" colspan="2">Total</th><td>${peso(total)}</td></tr></tfoot>
        </table>`;
    }

    /* ==========================================================
       HOMEPAGE: availability on cards and package filters
       ========================================================== */
    function initializeFilters(form) {
        const cards = TOUR_PACKAGES.map(tour => ({
            tour,
            element: document.querySelector(`.package-theme-${tour.slug}`)
        }));
        const result = document.getElementById('filter-result');
        const { region, from, to, travelers, addon, available } = form.elements;

        region.insertAdjacentHTML('beforeend', TOUR_PACKAGES
            .map(tour => `<option value="${tour.slug}">${tour.name}</option>`).join(''));
        addon.insertAdjacentHTML('beforeend', Object.entries(TOUR_ADD_ONS)
            .map(([id, item]) => `<option value="${id}">${item.name}</option>`).join(''));
        from.min = to.min = localToday();

        // List the matching departures, and block packages with no slots left.
        function drawCard({ tour, element }, matches) {
            const bookable = openDepartures(tour).length > 0;
            element.classList.toggle('is-sold-out', !bookable);
            element.querySelector('.card-departures')?.remove();
            element.querySelector('.package-info').insertAdjacentHTML('beforeend', `
                <ul class="card-departures" aria-label="${tour.name} departures">
                    ${matches.map(departure => {
                        const state = departureState(tour, departure);
                        return `<li class="${state.open ? '' : 'is-full'}"><strong>${formatDate(departure.date)}</strong> ${state.label}</li>`;
                    }).join('')}
                </ul>`);

            const button = element.querySelector('.view-btn');
            button.textContent = bookable ? 'VIEW PACKAGE' : 'SOLD OUT';
            // A link without href cannot be followed or focused.
            if (bookable) {
                button.href = `${tour.slug}.html`;
                button.removeAttribute('aria-disabled');
            } else {
                button.removeAttribute('href');
                button.setAttribute('aria-disabled', 'true');
            }
        }

        function apply() {
            to.setCustomValidity(from.value && to.value && to.value < from.value
                ? 'The latest departure must be on or after the earliest departure.' : '');
            const needed = Math.max(0, Number(travelers.value) || 0);
            let shown = 0;

            cards.forEach(card => {
                const { tour, element } = card;
                const matches = tour.departures.filter(departure => {
                    const state = departureState(tour, departure);
                    return (!from.value || departure.date >= from.value) &&
                        (!to.value || departure.date <= to.value) &&
                        (!available.checked || state.open) &&
                        (!needed || (state.open && state.left >= needed));
                });
                const visible = matches.length > 0 &&
                    (!region.value || region.value === tour.slug) &&
                    (!addon.value || tour.addOns.includes(addon.value));
                element.hidden = !visible;
                if (visible) {
                    shown += 1;
                    drawCard(card, matches);
                }
            });

            result.textContent = shown
                ? `Showing ${shown} of ${plural(cards.length, 'package')}`
                : 'No packages match your filters. Try other dates or clear the filters.';
        }

        form.addEventListener('input', apply);
        to.addEventListener('change', () => to.reportValidity());
        form.addEventListener('submit', event => event.preventDefault());
        form.addEventListener('reset', () => setTimeout(apply));
        // Refresh the slots when the visitor returns with the Back button.
        window.addEventListener('pageshow', apply);
        apply();
    }

    /* ---------- Passenger fields, shared by the form and the edit screen ---------- */
    function passengerFields(person, index) {
        const id = `passenger-${index}`;
        const field = (key, label, value, attributes) => `<div class="field">
            <label for="${id}-${key}">${label}</label>
            <input id="${id}-${key}" name="passengers[${index}][${key}]" data-key="${key}" value="${escapeHtml(value)}" ${attributes}></div>`;
        return `<div class="cv-passenger" data-passenger="${person.type}" role="group" aria-label="Passenger ${index + 1}">
            <div class="cv-row"><h4>Passenger ${index + 1} <small>${person.type}</small></h4>
                <button class="cv-link" type="button" data-swap>Swap first and last name</button></div>
            <input type="hidden" name="passengers[${index}][type]" value="${person.type}">
            <div class="field-grid">
                ${field('first', 'First name', person.first, 'type="text" maxlength="75" autocomplete="off" required data-name')}
                ${field('last', 'Last name', person.last, 'type="text" maxlength="75" autocomplete="off" required data-name')}
                ${field('birthDate', 'Birth date', person.birthDate, `type="date" max="${localToday()}" required`)}
                ${field('notes', 'Notes (optional)', person.notes, 'type="text" maxlength="200" placeholder="Allergies, seat preference…"')}
            </div></div>`;
    }

    function readPassenger(element) {
        const value = key => element.querySelector(`[data-key="${key}"]`).value.trim();
        return {
            type: element.dataset.passenger,
            first: value('first'),
            last: value('last'),
            birthDate: value('birthDate'),
            notes: value('notes')
        };
    }

    // An empty field keeps the browser's own "required" message.
    const checkName = input => input.value ? validateClientName(input) : input.setCustomValidity('');

    function enablePassengerTools(container) {
        container.addEventListener('input', event => {
            if (event.target.matches('[data-name]')) checkName(event.target);
        });
        container.addEventListener('click', event => {
            const button = event.target.closest('[data-swap]');
            if (!button) return;
            const [first, last] = button.closest('[data-passenger]').querySelectorAll('[data-name]');
            [first.value, last.value] = [last.value, first.value];
            [first, last].forEach(checkName);
        });
    }

    /* ==========================================================
       DESTINATION PAGE: booking form
       ========================================================== */
    let bookingForm = null;

    function initializeBookingForm(form) {
        const tour = findPackage(form.elements.package_id.value);
        const departures = form.querySelector('[data-departures]');
        const deadline = form.querySelector('[data-deadline]');
        const addOns = form.querySelector('[data-add-ons]');
        const passengers = form.querySelector('[data-passengers]');
        const summary = form.querySelector('[data-breakdown]');
        const { adults, children } = form.elements;
        const submitButton = form.querySelector('[type="submit"]');

        addOns.innerHTML = tour.addOns.map(id => {
            const item = TOUR_ADD_ONS[id];
            return `<label class="cv-choice"><input type="checkbox" name="add_ons[]" value="${id}">
                <span><strong>${item.name}</strong><small>${peso(item.price)} per ${item.per}</small></span></label>`;
        }).join('');

        const selectedDate = () => form.querySelector('[name="travel_date"]:checked')?.value ?? '';
        const selectedDeparture = () => tour.departures.find(item => item.date === selectedDate());
        const counts = () => ({
            adults: Math.max(0, Math.floor(Number(adults.value)) || 0),
            children: Math.max(0, Math.floor(Number(children.value)) || 0)
        });
        const maximumSlots = () => {
            const departure = selectedDeparture();
            return departure
                ? departureState(tour, departure).left
                : Math.max(0, ...openDepartures(tour).map(item => departureState(tour, item).left));
        };

        function drawDepartures() {
            const current = selectedDate();
            departures.innerHTML = tour.departures.map(departure => {
                const state = departureState(tour, departure);
                return `<label class="cv-choice ${state.open ? '' : 'is-disabled'}">
                    <input type="radio" name="travel_date" value="${departure.date}" required
                        ${state.open ? '' : 'disabled'} ${state.open && departure.date === current ? 'checked' : ''}>
                    <span><strong>${formatDate(departure.date)}</strong><small>${state.label}</small></span></label>`;
            }).join('');

            const bookable = openDepartures(tour).length > 0;
            submitButton.disabled = !bookable;
            submitButton.textContent = bookable ? 'Submit booking request' : 'Sold out';
            drawDeadline();
        }

        function drawDeadline() {
            const departure = selectedDeparture();
            if (!openDepartures(tour).length) {
                deadline.innerHTML = 'This package has no available slots right now. <a href="index.html#packages">See other packages</a>.';
            } else if (departure) {
                const closes = bookingDeadline(departure.date);
                deadline.innerHTML = `Booking deadline: <strong>${formatDateTime(closes)}</strong>
                    <span class="cv-timer" data-countdown="${closes}"></span>`;
                updateCountdowns();
            } else {
                deadline.textContent = 'Choose a departure to see its booking deadline.';
            }
        }

        const readPassengers = () => [...passengers.querySelectorAll('[data-passenger]')].map(readPassenger);

        // Keep what was typed when the number of travelers changes.
        function drawPassengers() {
            const { adults: adultCount, children: childCount } = counts();
            const limit = maximumSlots();
            const types = [
                ...Array(Math.min(adultCount, limit)).fill('Adult'),
                ...Array(Math.min(childCount, Math.max(0, limit - adultCount))).fill('Child')
            ];
            const typed = { Adult: [], Child: [] };
            readPassengers().forEach(person => typed[person.type].push(person));

            passengers.innerHTML = types.length
                ? types.map((type, index) => passengerFields(
                    typed[type].shift() ?? { type, first: '', last: '', birthDate: '', notes: '' }, index)).join('')
                : '<p class="cv-muted">Add travelers above to enter their details.</p>';
            passengers.querySelectorAll('[data-name]').forEach(checkName);
        }

        const readBooking = () => ({
            packageId: tour.id,
            date: selectedDate(),
            ...counts(),
            addOns: [...form.querySelectorAll('[name="add_ons[]"]:checked')].map(input => input.value),
            payment: form.elements.payment_method.value,
            contact: {
                name: form.elements.client_name.value.trim(),
                email: form.elements.email.value.trim(),
                phone: form.elements.contact_number.value.trim()
            },
            passengers: readPassengers()
        });

        const drawBreakdown = () => { summary.innerHTML = breakdownHtml(readBooking()); };

        function drawAll() {
            drawDepartures();
            drawPassengers();
            drawBreakdown();
        }

        form.addEventListener('input', event => {
            if (event.target.name === 'travel_date') drawDeadline();
            if (['travel_date', 'adults', 'children'].includes(event.target.name)) drawPassengers();
            drawBreakdown();
        });
        form.addEventListener('reset', () => setTimeout(drawAll));
        document.addEventListener('countdown-ended', drawDepartures);
        // Another tab may have taken slots.
        window.addEventListener('storage', drawDepartures);
        enablePassengerTools(passengers);
        drawAll();

        bookingForm = { readBooking, maximumSlots };
    }

    /* ---------- Hooks used by the booking dialogs in app.js ---------- */
    function showReview(container) {
        if (!container || !bookingForm) return;
        const booking = bookingForm.readBooking();
        container.innerHTML = `
            <dl class="cv-facts">
                <div><dt>Destination</dt><dd>${findPackage(booking.packageId).name}</dd></div>
                <div><dt>Departure</dt><dd>${formatDate(booking.date)}</dd></div>
            </dl>
            <h3>Passengers</h3>
            <ol>${booking.passengers.map(person => `<li>${escapeHtml(fullName(person))} <small>(${person.type})</small></li>`).join('')}</ol>
            <h3>Itemized breakdown</h3>${breakdownHtml(booking)}`;
    }

    // No look-alike characters, so the number is easy to read aloud and retype.
    function createReference() {
        const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        return 'TT-' + [...crypto.getRandomValues(new Uint8Array(8))]
            .map(number => characters[number % characters.length]).join('');
    }

    // Uses the server's reference when the backend starts returning one.
    function completeBooking(container, serverResult) {
        if (!container || !bookingForm) return;
        const details = bookingForm.readBooking();
        const booking = {
            ...details,
            reference: serverResult.reference ?? createReference(),
            status: 'Pending',
            paymentDue: Math.min(Date.now() + PAYMENT_WINDOW_HOURS * HOUR, bookingDeadline(details.date))
        };
        saveBooking(booking);
        container.innerHTML = `
            <p class="cv-reference"><span>Your reference number</span><strong>${escapeHtml(booking.reference)}</strong></p>
            <p>Pay by <strong>${formatDateTime(booking.paymentDue)}</strong> to keep your slots.
                <span class="cv-timer" data-countdown="${booking.paymentDue}"></span></p>
            <p><a href="my-booking.html?ref=${encodeURIComponent(booking.reference)}">View my booking</a></p>
            ${serverResult.preview ? '<p class="cv-muted">UI preview: the booking server was not reached, so this booking is saved in this browser only.</p>' : ''}`;
        updateCountdowns();
    }

    /* ==========================================================
       MY BOOKING: look up by reference, view status, edit names
       ========================================================== */
    const STATUS_TEXT = {
        Pending: 'We are holding your slots. Complete your payment before the deadline to continue.',
        Confirmed: 'Your trip is going ahead. See you at the meeting point!',
        Cancelled: 'This booking was cancelled and its slots were released.',
        Expired: 'The payment deadline passed, so the slots were released. You are welcome to book again.'
    };

    function initializeLookup(form) {
        const input = form.elements.reference;
        const message = document.getElementById('lookup-message');
        const output = document.getElementById('booking-result');
        let booking = null;
        let editing = false;

        function draw() {
            const tour = findPackage(booking.packageId);
            const status = statusOf(booking);
            const editable = ['Pending', 'Confirmed'].includes(status);
            if (!editable) editing = false;

            output.innerHTML = `
                <section class="embedded-form cv-card" aria-labelledby="status-title">
                    <div class="cv-row">
                        <h2 id="status-title">${escapeHtml(booking.reference)}</h2>
                        <span class="cv-badge is-${status.toLowerCase()}">${status}</span>
                    </div>
                    <p>${STATUS_TEXT[status]}</p>
                    ${status === 'Pending' ? `<p class="cv-deadline">Payment deadline: <strong>${formatDateTime(booking.paymentDue)}</strong>
                        <span class="cv-timer" data-countdown="${booking.paymentDue}"></span></p>` : ''}
                </section>
                <section class="embedded-form cv-card" aria-labelledby="trip-title">
                    <h2 id="trip-title">Trip details</h2>
                    <dl class="cv-facts">
                        <div><dt>Destination</dt><dd>${tour.name}</dd></div>
                        <div><dt>Departure</dt><dd>${formatDate(booking.date)}</dd></div>
                        <div><dt>Duration</dt><dd>${tour.duration}</dd></div>
                        <div><dt>Booking deadline</dt><dd>${formatDateTime(bookingDeadline(booking.date))}</dd></div>
                        <div><dt>Booked by</dt><dd>${escapeHtml(booking.contact.name)}</dd></div>
                        <div><dt>Email</dt><dd>${escapeHtml(booking.contact.email)}</dd></div>
                        <div><dt>Contact number</dt><dd>${escapeHtml(booking.contact.phone)}</dd></div>
                        <div><dt>Payment method</dt><dd>${PAYMENT_LABELS[booking.payment]}</dd></div>
                    </dl>
                </section>
                <section class="embedded-form cv-card" aria-labelledby="passengers-title">
                    <div class="cv-row"><h2 id="passengers-title">Passengers</h2>
                        ${editable && !editing ? '<button class="action-button" type="button" data-edit>Edit details</button>' : ''}</div>
                    ${editing ? `<form id="passenger-form">
                        ${booking.passengers.map(passengerFields).join('')}
                        <div class="cv-actions"><button class="action-button" type="submit">Save changes</button>
                        <button class="action-button message-cancel" type="button" data-cancel-edit>Cancel</button></div></form>`
                    : `<ul class="cv-people">${booking.passengers.map(person => `<li>
                        <strong>${escapeHtml(fullName(person))}</strong> <span>${person.type}</span>
                        <small>Born ${formatDate(person.birthDate)}${person.notes ? ` · ${escapeHtml(person.notes)}` : ''}</small></li>`).join('')}</ul>`}
                </section>
                <section class="embedded-form cv-card" aria-labelledby="price-title">
                    <h2 id="price-title">Itemized breakdown</h2>${breakdownHtml(booking)}
                </section>`;

            const passengerForm = output.querySelector('#passenger-form');
            if (passengerForm) enablePassengerTools(passengerForm);
            updateCountdowns();
        }

        function lookUp() {
            const reference = input.value.trim().toUpperCase();
            booking = findBooking(reference) ?? null;
            editing = false;
            output.innerHTML = '';
            message.textContent = booking ? ''
                : `We could not find a booking with reference number ${reference}. Check the number and try again.`;
            if (booking) draw();
        }

        form.addEventListener('submit', event => {
            event.preventDefault();
            lookUp();
        });

        output.addEventListener('click', event => {
            if (event.target.closest('[data-edit]')) {
                editing = true;
                message.textContent = '';
                draw();
                output.querySelector('[data-name]')?.focus();
            } else if (event.target.closest('[data-cancel-edit]')) {
                editing = false;
                draw();
                output.querySelector('[data-edit]')?.focus();
            }
        });

        output.addEventListener('submit', event => {
            event.preventDefault();
            event.target.querySelectorAll('[data-name]').forEach(validateClientName);
            if (!event.target.reportValidity()) return;
            booking.passengers = [...event.target.querySelectorAll('[data-passenger]')].map(readPassenger);
            saveBooking(booking);
            editing = false;
            draw();
            message.textContent = 'Passenger details saved.';
            output.querySelector('[data-edit]')?.focus();
        });

        document.addEventListener('countdown-ended', () => { if (booking) draw(); });

        const linked = new URLSearchParams(location.search).get('ref');
        if (linked) {
            input.value = linked;
            lookUp();
        }
    }

    const start = (selector, initialize) => {
        const element = document.querySelector(selector);
        if (element) initialize(element);
    };
    start('#package-filters', initializeFilters);
    start('#booking-form', initializeBookingForm);
    start('#lookup-form', initializeLookup);
    setInterval(updateCountdowns, 1000);

    return { showReview, completeBooking, maximumSlots: () => bookingForm?.maximumSlots() ?? Infinity };
})();
