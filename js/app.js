/* ==========================================================
   SHARED HELPERS
   Shortcuts for selecting one element or a list of elements.
   ========================================================== */
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

// Lock page scrolling while the inquiry dialog is open.
function updateScrollLock() {
    document.body.style.overflow = modal?.classList.contains('open') ? 'hidden' : '';
}

/* ==========================================================
   SHARED NAME VALIDATION
   Allows Unicode letters, spaces, commas, apostrophes,
   hyphens, and periods. Requires at least one letter.
   ========================================================== */
function validateClientName(input) {
    if (!input) return true;

    const name = input.value.trim();
    const validNamePattern = /^[\p{L}\p{M} ,.'’\-]+$/u;
    const containsLetter = /\p{L}/u.test(name);

    const isValid = name !== '' &&
        validNamePattern.test(name) &&
        containsLetter;

    input.setCustomValidity(
        isValid
            ? ''
            : 'Please enter a valid name using letters, spaces, commas, apostrophes, hyphens, and periods only. Numbers and other special characters are not permitted.'
    );

    return isValid;
}

/* ==========================================================
   BOOKING / CONTACT INQUIRY
   Contact Us and existing inquiry buttons open the same form.
   ========================================================== */
const modal = $('#bookingModal');
let modalTrigger = null;

// Open the inquiry dialog and optionally select a destination.
function openModal(region) {
    if (!modal) return;

    modalTrigger = document.activeElement;
    const select = $('#regionSelect');
    if (select && region) select.value = region;

    modal.classList.add('open');
    updateScrollLock();
    $('#modalClose')?.focus();
}

// Close the dialog and return keyboard focus to its opening control.
function closeModal() {
    if (!modal?.classList.contains('open')) return;

    modal.classList.remove('open');
    updateScrollLock();
    modalTrigger?.focus();
}

$$('[data-book]').forEach(button => {
    button.addEventListener('click', event => {
        event.preventDefault();
        openModal(button.dataset.book || '');
    });
});

$('#modalClose')?.addEventListener('click', closeModal);
modal?.addEventListener('click', event => {
    if (event.target === modal) closeModal();
});

// Preserve the prototype submission message; no server request is made.
$('#bookingForm')?.addEventListener('submit', event => {
    event.preventDefault();
    const note = $('#successNote');

    if (note) {
        note.style.display = 'block';
        note.textContent = 'Inquiry saved for this prototype. Connect this form to your backend or email service for live submissions.';
    }
});

document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    closeModal();
});

/* ==========================================================
   DESTINATION SEARCH AND FEATURED LINKS
   These controls are optional and only run where present.
   ========================================================== */
const searchInput = $('#nationSearch');

// Filter package cards using their search keywords or visible text.
searchInput?.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase();

    $$('.package-card').forEach(card => {
        const content = (card.dataset.search || card.textContent).toLowerCase();
        card.style.display = !query || content.includes(query) ? 'block' : 'none';
    });
});

// Open the first matching package when the visitor presses Enter.
searchInput?.addEventListener('keydown', event => {
    if (event.key !== 'Enter') return;

    const first = $$('.package-card').find(card => card.style.display !== 'none');
    const link = first?.querySelector('.view-btn');
    if (link) location.href = link.href;
});

$$('[data-scroll-featured]').forEach(button => {
    button.addEventListener('click', () => {
        $('#featured')?.scrollIntoView({ behavior: 'smooth' });
    });
});

/* ==========================================================
   DESTINATION DATA
   Edit this list to update the dropdown. The slug matches each
   page filename, icon filename, and nation color class in CSS.
   ========================================================== */
const destinations = [
    { name: 'Mondstadt', slug: 'mondstadt', description: 'The City of Freedom' },
    { name: 'Liyue', slug: 'liyue', description: 'The Harbor of Stone & Commerce' },
    { name: 'Inazuma', slug: 'inazuma', description: 'The Realm of the Thunder' },
    { name: 'Sumeru', slug: 'sumeru', description: 'The Land of Wisdom & Rainforest' },
    { name: 'Fontaine', slug: 'fontaine', description: 'Capital of Justice, Steam, & Aquatics' },
    { name: 'Natlan', slug: 'natlan', description: 'The Land of Ash, Hot Springs, and Valor' },
    { name: 'Snezhnaya', slug: 'snezhnaya', description: 'The Eternal White Tundra' }
];

// Return the current filename; queries and hashes do not affect the result.
function getCurrentPage() {
    return window.location.pathname.split('/').pop().toLowerCase() || 'index.html';
}

// Mark the current destination and its parent navigation control.
function updateActiveNavigation() {
    const currentPage = getCurrentPage();
    let destinationIsActive = false;

    $$('.tt-region').forEach(link => {
        const isCurrent = link.getAttribute('href') === currentPage;
        link.removeAttribute('aria-current');
        link.querySelector('.tt-current-label')?.remove();

        if (isCurrent) {
            link.setAttribute('aria-current', 'page');
            const label = document.createElement('span');
            label.className = 'tt-current-label';
            link.querySelector('[data-destination-name]').parentElement.append(label);
            destinationIsActive = true;
        }
    });

    $('#ttDestinationToggle')?.classList.toggle('is-active', destinationIsActive);

    // About Us has its own active state, without highlighting a destination.
    const aboutLink = $('.tt-navigation a[href="about.html"]');
    aboutLink?.removeAttribute('aria-current');
    if (currentPage === 'about.html') aboutLink?.setAttribute('aria-current', 'page');
}

// Build the dropdown from one HTML template, without duplicating markup.
function renderDestinations() {
    const list = $('#destinationList');
    const template = $('#destinationTemplate');
    if (!list || !template) return;

    const fragment = document.createDocumentFragment();

    destinations.forEach(destination => {
        const item = template.content.cloneNode(true);
        const link = item.querySelector('a');
        const icon = item.querySelector('img');

        link.href = `${destination.slug}.html`;
        link.classList.add(`nav-nation-${destination.slug}`);
        icon.src = `assets/images/${destination.slug}_icon.webp`;
        item.querySelector('[data-destination-name]').textContent = destination.name;
        item.querySelector('[data-destination-description]').textContent = destination.description;
        fragment.append(item);
    });

    // Replacing the children also prevents duplicates if rendered again.
    list.replaceChildren(fragment);
    updateActiveNavigation();
}

renderDestinations();

/* ==========================================================
   UPGRADED NAVBAR
   Shared desktop/mobile navigation with an accessible disclosure.
   ========================================================== */
// Attach dropdown and mobile navigation events once after rendering.
function initializeNavigation() {
    const header = document.querySelector('.tt-header');
    if (!header) return;

    const menuButton = document.getElementById('ttMenuToggle');
    const nav = document.getElementById('ttNavigation');
    const destinationButton = document.getElementById('ttDestinationToggle');
    const destinationMenu = document.getElementById('ttDestinations');
    const panel = document.getElementById('ttDestinationPanel');
    // Hide a missing decorative icon without an inline HTML handler.
    header.querySelectorAll('img').forEach(icon => {
        icon.addEventListener('error', () => { icon.hidden = true; });
        if (icon.complete && !icon.naturalWidth) icon.hidden = true;
    });

    // Keep the visible panel and screen-reader state in sync.
    function setDestinations(open) {
        destinationButton.setAttribute('aria-expanded', String(open));
        panel.hidden = !open;
    }
    // Collapse the destination list whenever the mobile menu closes.
    function setNavigation(open) {
        menuButton.setAttribute('aria-expanded', String(open));
        menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
        menuButton.firstElementChild.textContent = open ? '×' : '☰';
        nav.classList.toggle('is-open', open);
        if (!open) setDestinations(false);
    }
    destinationButton.addEventListener('click', () => setDestinations(panel.hidden));
    menuButton.addEventListener('click', () => setNavigation(menuButton.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('click', event => {
        if (!destinationMenu.contains(event.target)) setDestinations(false);
        if (!header.contains(event.target)) setNavigation(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        if (!panel.hidden) {
            setDestinations(false);
            destinationButton.focus();
        } else if (nav.classList.contains('is-open')) {
            setNavigation(false);
            menuButton.focus();
        }
    });
    header.addEventListener('focusout', event => {
        if (!destinationMenu.contains(event.relatedTarget)) setDestinations(false);
        if (!header.contains(event.relatedTarget)) setNavigation(false);
    });
    nav.addEventListener('click', event => {
        if (event.target.closest('a')) setNavigation(false);
    });
    // Clear mobile state when switching between narrow and wide layouts.
    window.matchMedia('(max-width:720px)').addEventListener('change', () => setNavigation(false));
}

initializeNavigation();

/* SHARED ACCOUNT DIALOGS
   Add missing dialogs to pages that use the shared app.js. */
function initializeAccountDialogs() {
    if (!document.getElementById('login-required-dialog')) {
        document.body.insertAdjacentHTML('beforeend', `
            <dialog class="form-preview" id="login-required-dialog"
                aria-labelledby="login-required-title"
                aria-describedby="login-required-description">

                <p class="eyebrow">TEYVAT TOURS</p>
                <h2 id="login-required-title">Login Required</h2>
                <p id="login-required-description">
                    Please log in to your traveler account before submitting a booking.
                </p>

                <div class="message-actions">
                    <button class="action-button" type="button" id="go-to-login">
                        Go to Login
                    </button>
                    <button class="action-button message-cancel" type="button" id="cancel-login">
                        Cancel
                    </button>
                </div>
            </dialog>
        `);
    }

    if (!document.getElementById('logout-confirm-dialog')) {
        document.body.insertAdjacentHTML('beforeend', `
            <dialog class="form-preview" id="logout-confirm-dialog"
                aria-labelledby="logout-confirm-title"
                aria-describedby="logout-confirm-description">

                <p class="eyebrow">TEYVAT TOURS</p>
                <h2 id="logout-confirm-title">Leaving So Soon?</h2>
                <p id="logout-confirm-description">
                    Are you sure you want to log out of your traveler account?
                </p>

                <div class="message-actions">
                    <button class="action-button" type="button" id="confirm-logout">
                        Yes, Log Out
                    </button>
                    <button class="action-button message-cancel" type="button" id="cancel-logout">
                        Stay Logged In
                    </button>
                </div>
            </dialog>
        `);
    }
}

initializeAccountDialogs();

/* PRIVACY AND TERMS RETURN LINKS
   Carry the source page in the link so Back also works when
   HTML files are opened directly, without a server referrer.*/
(function initializeLegalNavigation() {
    // Booking owns the close buttons when Terms is inside its overlay.
    if (window.self !== window.top) return;

    const siteDirectory = new URL('.', window.location.href);
    const returnPages = new Set([
        'index.html', 'about.html',
        ...destinations.map(destination => `${destination.slug}.html`)
    ]);
    const legalPages = new Set(['privacy.html', 'terms.html']);

    // Accept only known pages in this project, never another site or folder.
    function getLocalPage(value, allowedPages) {
        if (!value) return null;
        try {
            const url = new URL(value, siteDirectory);
            if (url.protocol !== siteDirectory.protocol ||
                url.origin !== siteDirectory.origin ||
                !url.pathname.startsWith(siteDirectory.pathname)) return null;

            const filename = url.pathname.slice(siteDirectory.pathname.length) || 'index.html';
            return allowedPages.has(filename) ? url : null;
        } catch {
            return null;
        }
    }

    function relativePath(url) {
        const filename = url.pathname.slice(siteDirectory.pathname.length) || 'index.html';
        return filename + url.search + url.hash;
    }

    function updateLegalLinks() {
        const source = getLocalPage(window.location.href, returnPages);
        if (!source) return;

        document.querySelectorAll('a[href]').forEach(link => {
            const target = getLocalPage(link.getAttribute('href'), legalPages);
            if (!target) return;
            target.searchParams.set('returnTo', relativePath(source));
            link.setAttribute('href', relativePath(target));
        });
    }

    const returnPage = getLocalPage(new URLSearchParams(window.location.search).get('returnTo'), returnPages)
        || getLocalPage(document.referrer, returnPages)
        || new URL('index.html', siteDirectory);

    document.querySelectorAll('[data-legal-return]').forEach(link => {
        link.setAttribute('href', relativePath(returnPage));
    });

    updateLegalLinks();
    // Keep the selected section when the visitor follows an in-page anchor.
    window.addEventListener('hashchange', updateLegalLinks);
})();

/* CUSTOMER ACCOUNT NAVIGATION
   Displays Login for guests and Logout for authenticated users. */
async function initializeCustomerNavigation() {
    const nav = document.getElementById('ttNavigation');
    if (!nav) return;

    try {
        const response = await fetch('session_status.php', {
            method: 'GET',
            credentials: 'same-origin',
            headers: {
                'Accept': 'application/json'
            }
        });

        if (!response.ok) throw new Error('Unable to check customer session.');

        const data = await response.json();

        if (!data.success) throw new Error('Invalid session response.');

        if (data.logged_in) {
            const userLabel = document.createElement('span');
            userLabel.className = 'tt-nav-link';
            userLabel.textContent = `Hi, ${data.user.full_name}`;

            const logoutButton = document.createElement('button');
            logoutButton.type = 'button';
            logoutButton.className = 'tt-nav-link';
            logoutButton.textContent = 'Logout';

            logoutButton.addEventListener('click', () => {
                const logoutDialog = document.getElementById('logout-confirm-dialog');
                const confirmLogoutButton = document.getElementById('confirm-logout');
                const cancelLogoutButton = document.getElementById('cancel-logout');

                if (!logoutDialog || !confirmLogoutButton || !cancelLogoutButton) {
                    console.error('Logout confirmation dialog not found.');
                    return;
                }

                confirmLogoutButton.onclick = async () => {
                    logoutDialog.close();
                    confirmLogoutButton.disabled = true;
                    logoutButton.disabled = true;

                    try {
                        const logoutResponse = await fetch('user_logout.php', {
                            method: 'POST',
                            credentials: 'same-origin',
                            headers: {
                                'Accept': 'application/json'
                            }
                        });

                        const result = await logoutResponse.json();

                        if (!logoutResponse.ok || !result.success) {
                            throw new Error(result.message || 'Logout failed.');
                        }

                        window.location.reload();

                    } catch (error) {
                        alert(error.message);
                        logoutButton.disabled = false;
                        confirmLogoutButton.disabled = false;
                    }
                };

                cancelLogoutButton.onclick = () => {
                    logoutDialog.close();
                };

                logoutDialog.showModal();
            });

                 nav.append(userLabel, logoutButton);

        } else {
            const loginLink = document.createElement('a');
            loginLink.className = 'tt-nav-link';
            loginLink.href = 'login.html';
            loginLink.textContent = 'Login';

            nav.appendChild(loginLink);
        }

    } catch (error) {
        console.error('Customer navigation error:', error);
    }
}

initializeCustomerNavigation();

/* INLINE FORM CONFIRMATION
   Booking: validate -> confirmation -> acknowledgment.
   Inquiry: validate -> acknowledgment.
   Cancel/Escape preserves input. Done resets the form for a new request.
   Connect a backend before using the acknowledgment as a real receipt.
*/
document.querySelectorAll('[data-inline-form]').forEach(form => {
    const confirmation = document.getElementById('form-confirmation');
    const acknowledgment = document.getElementById('form-acknowledgment');
    const adults = form.querySelector('#adults');
    const children = form.querySelector('#children');
    const clientName = form.querySelector('[name="client_name"]');
    const travelDate = form.querySelector('[name="travel_date"]');
    const submitButton = form.querySelector('[type="submit"]');
    let confirmed = false;
    let isSubmitting = false;

     // Temporarily preserve booking details while the customer logs in.
    const bookingStorageKey = 'teyvatToursPendingBooking';
    const isBookingForm = form.id === 'booking-form';

    function saveBookingDetails() {
        if (!isBookingForm) return;

        const savedFields = {};

        form.querySelectorAll('[name]').forEach(field => {
            if (field.type === 'submit' || field.type === 'button') return;
            if (field.type === 'checkbox') return;

            if (field.type === 'radio') {
                if (field.checked) {
                    savedFields[field.name] = field.value;
                }
                return;
            }

            savedFields[field.name] = field.value;
        });

        sessionStorage.setItem(
            bookingStorageKey,
            JSON.stringify(savedFields)
        );
    }

    function restoreBookingDetails() {
        if (!isBookingForm) return;

        const savedData = sessionStorage.getItem(bookingStorageKey);
        if (!savedData) return;

        try {
            const savedFields = JSON.parse(savedData);

            Object.entries(savedFields).forEach(([name, value]) => {
                const fields = form.querySelectorAll(`[name="${name}"]`);

                fields.forEach(field => {
                    if (field.type === 'radio') {
                        field.checked = field.value === value;
                    } else {
                        field.value = value;
                    }
                });
            });

            validateClientName(clientName);
            validateTravelDate();
            validateTravelers();

        } catch (error) {
            console.error('Unable to restore booking details:', error);
        }
    }

    restoreBookingDetails();

    // Initial values remain zero; a request must include at least one traveler.
   function validateTravelers() {
        if (!adults || !children) return;

        const adultCount = Number(adults.value);
        const childCount = Number(children.value);
        const totalTravelers = adultCount + childCount;

        if (totalTravelers < 1) {
            adults.setCustomValidity('Please add at least one traveler.');
        } else if (adultCount < 1) {
            adults.setCustomValidity(
                'At least one adult is required. If a minor or minors need to travel without an adult, please submit an inquiry so our agency can review and manually handle your request.'
            );
        } else {
            adults.setCustomValidity('');
        }
    }


    clientName?.addEventListener('input', () => validateClientName(clientName));

    // Set today's date as the earliest selectable travel date.
    function validateTravelDate() {
        if (!travelDate) return;

        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');

        const today = `${year}-${month}-${day}`;

        travelDate.min = today;

        if (!travelDate.value) {
            travelDate.setCustomValidity('');
        } else if (travelDate.value < today) {
            travelDate.setCustomValidity(
                'Please select today or a future travel date.'
            );
        } else {
            travelDate.setCustomValidity('');
        }
    }

    travelDate?.addEventListener('input', validateTravelDate);
    travelDate?.addEventListener('change', validateTravelDate);

    validateTravelDate();

    adults?.addEventListener('input', validateTravelers);
    children?.addEventListener('input', validateTravelers);

    validateTravelers();


   form.addEventListener('submit', event => {
        event.preventDefault();

        if (isSubmitting) return;

        validateClientName(clientName);
        validateTravelers();
        validateTravelDate();

        if (!form.reportValidity()) return;

        isSubmitting = true;
        confirmed = false;

        if (confirmation) {
            confirmation.showModal();
        } else {
            acknowledgment.showModal();
        }
    });

    confirmation?.querySelector('[data-cancel-request]')?.addEventListener('click', () => {
    confirmation.close();
    confirmed = false;
    isSubmitting = false;
    });

    confirmation?.querySelector('[data-confirm-request]')?.addEventListener('click', async () => {
        if (confirmed) return;

        confirmed = true;
        confirmation.close();

        try {
            const formData = new FormData(form);
            const termsCheckbox = form.querySelector('#agree-terms');
            if (termsCheckbox) {
                formData.set('agree_terms', termsCheckbox.checked ? '1' : '0');
            }

            const response = await fetch(form.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                },
                credentials: 'same-origin'
            });

            const result = await response.json().catch(() => ({}));

            if (response.status === 401 && result.requires_login) {
                confirmed = false;
                isSubmitting = false;

                const loginDialog = document.getElementById('login-required-dialog');
                const goLoginButton = document.getElementById('go-to-login');
                const cancelLoginButton = document.getElementById('cancel-login');

                const returnTo = encodeURIComponent(`${getCurrentPage()}#booking`);

                if (loginDialog && goLoginButton && cancelLoginButton) {
                    goLoginButton.onclick = () => {
                        saveBookingDetails();
                        loginDialog.close();
                        window.location.assign(`login.html?returnTo=${returnTo}`);
                    };

                    cancelLoginButton.onclick = () => {
                        loginDialog.close();
                    };

                    loginDialog.showModal();
                } else {
                    const goLogin = window.confirm(
                        'Please log in before submitting a booking.\n\nGo to the login page now?'
                    );

                    if (goLogin) {
                        window.location.assign(`login.html?returnTo=${returnTo}`);
                    }
                }

                return;
            }

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Unable to submit your booking.');
            }

            if (isBookingForm) {
                sessionStorage.removeItem(bookingStorageKey);
            }

            acknowledgment.showModal();

        } catch (error) {
            confirmed = false;
            isSubmitting = false;
            alert(error.message || 'Something went wrong. Please try again.');
        }
    });

    // Escape has the same effect as Cancel; it never confirms the request.
    confirmation?.addEventListener('cancel', () => {
        confirmed = false;
        isSubmitting = false;
    });

    acknowledgment?.querySelector('[data-finish-request]')?.addEventListener('click', () => {
        acknowledgment.close();
    });

    // Closing a completed acknowledgment begins a fresh form with 0 / 0 counts.
        acknowledgment?.addEventListener('close', () => {
            form.reset();
            validateClientName(clientName);
            validateTravelDate();
            confirmed = false;
            isSubmitting = false;
            validateTravelers();
            form.querySelector('input:not([readonly]), select, textarea')?.focus();
        });
    });

/* HOMEPAGE INQUIRY FORM SUBMISSION */
const inquiryForm = $('#inquiry-form');

if (inquiryForm) {
    const acknowledgment = $('#form-acknowledgment');
    const finishButton = acknowledgment?.querySelector('[data-finish-request]');
    const submitButton = inquiryForm.querySelector('[type="submit"]');

    let isSubmitting = false;

    inquiryForm.addEventListener('submit', async event => {
        event.preventDefault();

        if (isSubmitting) return;
        if (!inquiryForm.reportValidity()) return;

        isSubmitting = true;
        submitButton.disabled = true;

        try {
            const response = await fetch(inquiryForm.action, {
                method: 'POST',
                body: new FormData(inquiryForm),
                headers: {
                    'Accept': 'application/json'
                },
                credentials: 'same-origin'
            });

            const result = await response.json().catch(() => ({}));

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Unable to submit your inquiry.'
                );
            }

            acknowledgment.showModal();

        } catch (error) {
            isSubmitting = false;
            submitButton.disabled = false;

            alert(error.message || 'Something went wrong. Please try again.');
        }
    });

    finishButton?.addEventListener('click', () => {
        acknowledgment.close();
    });

    acknowledgment?.addEventListener('close', () => {
        inquiryForm.reset();

        inquiryForm.querySelector('[name="client_name"]')
            ?.setCustomValidity('');

        isSubmitting = false;
        submitButton.disabled = false;
    });
}

/* CUSTOMER LOGIN AND REGISTRATION */
if (document.body.classList.contains('login-page')) {
    const form = document.querySelector('form');
    const statusBox = document.querySelector('output');
    const password = document.querySelector('#password');
    const submitBtn = form.querySelector('button[type="submit"]');
    const siteDirectory = new URL('.', window.location.href);
    const allowedReturnPages = new Set([
        'index.html', 'about.html',
        ...destinations.map(destination => `${destination.slug}.html`)
    ]);
    let pendingMessage = '';
    let pendingIsError = false;

    function getSafeReturnUrl() {
        const raw = new URLSearchParams(window.location.search).get('returnTo');
        if (!raw) return 'index.html';
        try {
            const url = new URL(raw, siteDirectory);
            if (url.protocol !== siteDirectory.protocol ||
                url.origin !== siteDirectory.origin ||
                !url.pathname.startsWith(siteDirectory.pathname)) return 'index.html';
            const filename = url.pathname.slice(siteDirectory.pathname.length) || 'index.html';
            return allowedReturnPages.has(filename)
                ? filename + url.search + url.hash
                : 'index.html';
        } catch {
            return 'index.html';
        }
    }

    function showStatus(message, isError = true) {
        statusBox.textContent = message;
        statusBox.dataset.state = isError ? 'error' : 'success';
        statusBox.hidden = false;
    }

    function showScreen() {
        const register = location.hash === '#register';
        form.reset();

        if (pendingMessage) {
            showStatus(pendingMessage, pendingIsError);
            pendingMessage = '';
        } else {
            statusBox.hidden = true;
        }

        document.querySelectorAll('[data-register]').forEach((row) => {
            row.hidden = !register;
            row.querySelector('input').disabled = !register;
        });
        document
            .querySelectorAll('.eye')
            .forEach((button) => setVisibility(button, false));
        password.autocomplete = register ? 'new-password' : 'current-password';
        document.title = (register ? 'Register' : 'Log in') + ' | Teyvat Tours';
        document.querySelector('h1').textContent = register
            ? 'Create an account'
            : 'Welcome to Teyvat Tours';
        document.querySelector('#intro').textContent = register
            ? 'Join Teyvat Tours to plan and manage your trips.'
            : 'Log in to view your extraordinary places and exclusive deals.';
        document.querySelector('.primary span').textContent = register
            ? 'Create account'
            : 'Log in';
        document.querySelector('.switch span').textContent = register
            ? 'Already have an account?'
            : 'New to Teyvat Tours?';
        const link = document.querySelector('.switch a');
        link.href = register ? '#login' : '#register';
        link.textContent = register ? 'Log in' : 'Create an account';
    }

    function setVisibility(button, visible) {
        const input = button.previousElementSibling;
        input.type = visible ? 'text' : 'password';
        button.setAttribute('aria-pressed', String(visible));
    }

    document.querySelectorAll('.eye').forEach((button) => {
        button.addEventListener('click', () => {
            const input = button.previousElementSibling;
            setVisibility(button, input.type === 'password');
        });
    });

    form.addEventListener('input', () => {
        statusBox.hidden = true;
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const register = location.hash === '#register';
        const nameInput = form.querySelector('#name');
        const emailInput = form.querySelector('#email');
        const confirmInput = form.querySelector('#confirm');
        const termsInput = form.querySelector('.check input[type="checkbox"]');

        if (register && confirmInput.value !== password.value) {
            showStatus('Passwords do not match. Please confirm your password again.', true);
            confirmInput.focus();
            return;
        }

        const formData = new FormData();
        formData.set('email', emailInput.value.trim());
        formData.set('password', password.value);
        if (register) {
            formData.set('full_name', nameInput.value.trim());
            formData.set('confirm_password', confirmInput.value);
            formData.set('terms_accepted', termsInput?.checked ? '1' : '0');
        }

        const endpoint = register ? 'register.php' : 'user_login.php';
        submitBtn.disabled = true;

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                body: formData,
                headers: { 'Accept': 'application/json' },
                credentials: 'same-origin'
            });
            const result = await response.json().catch(() => ({}));

            if (!response.ok || !result.success) {
                showStatus(result.message || 'Authentication failed. Please try again.', true);
                return;
            }

            if (register) {
                pendingMessage = result.message || 'Account created successfully. You can now log in.';
                pendingIsError = false;
                location.hash = '#login';
            } else {
                window.location.assign(getSafeReturnUrl());
            }
        } catch {
            showStatus('Unable to reach the server. Please try again.', true);
        } finally {
            submitBtn.disabled = false;
        }
    });

    addEventListener('hashchange', () => {
        showScreen();
        form.querySelector('input:enabled').focus();
    });
    showScreen();
}