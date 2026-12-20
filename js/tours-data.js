/* ==========================================================
   CUSTOMER VIEW SAMPLE DATA
   Dummy inventory for the UI. Replace TOUR_PACKAGES and
   TOUR_ADD_ONS with backend data once it is available.
   The id of each package matches tour_packages.package_id.
   ========================================================== */

// Booking closes this many days before departure (end of day).
const BOOKING_CUTOFF_DAYS = 7;

// An unpaid booking expires this many hours after it is made.
const PAYMENT_WINDOW_HOURS = 48;

// per: 'person' multiplies by the number of travelers; 'booking' is charged once.
const TOUR_ADD_ONS = {
    insurance: { name: 'Travel insurance', price: 850, per: 'person' },
    transfer: { name: 'Private airport transfer', price: 2500, per: 'booking' },
    photo: { name: 'Souvenir photo package', price: 1800, per: 'booking' },
    food: { name: 'Local food tour', price: 1200, per: 'person' },
    glide: { name: 'Wind glider lesson', price: 1500, per: 'person' },
    boat: { name: 'Scenic boat ride', price: 1350, per: 'person' },
    spring: { name: 'Hot spring pass', price: 950, per: 'person' }
};

// date: departure, capacity: total slots, booked: slots already taken.
const TOUR_PACKAGES = [
    {
        id: 1, slug: 'mondstadt', name: 'Mondstadt', price: 12500, duration: '3 Days / 2 Nights',
        addOns: ['insurance', 'transfer', 'photo', 'food', 'glide'],
        departures: [
            { date: '2027-01-08', capacity: 16, booked: 4 },
            { date: '2027-02-12', capacity: 16, booked: 16 },
            { date: '2027-03-12', capacity: 16, booked: 11 }
        ]
    },
    {
        id: 2, slug: 'liyue', name: 'Liyue', price: 15000, duration: '4 Days / 3 Nights',
        addOns: ['insurance', 'transfer', 'photo', 'food', 'boat'],
        departures: [
            { date: '2027-01-12', capacity: 24, booked: 21 },
            { date: '2027-02-09', capacity: 24, booked: 10 },
            { date: '2027-04-13', capacity: 24, booked: 2 }
        ]
    },
    {
        id: 3, slug: 'inazuma', name: 'Inazuma', price: 18000, duration: '4 Days / 3 Nights',
        addOns: ['insurance', 'transfer', 'photo', 'spring'],
        departures: [
            { date: '2027-01-16', capacity: 20, booked: 20 },
            { date: '2027-03-20', capacity: 20, booked: 18 },
            { date: '2027-04-17', capacity: 20, booked: 5 }
        ]
    },
    {
        id: 4, slug: 'sumeru', name: 'Sumeru', price: 14000, duration: '3 Days / 3 Nights',
        addOns: ['insurance', 'transfer', 'food'],
        departures: [
            { date: '2027-01-23', capacity: 15, booked: 9 },
            { date: '2027-03-06', capacity: 15, booked: 3 }
        ]
    },
    {
        id: 5, slug: 'fontaine', name: 'Fontaine', price: 20000, duration: '5 Days / 4 Nights',
        addOns: ['insurance', 'transfer', 'photo', 'boat'],
        departures: [
            { date: '2027-02-06', capacity: 18, booked: 12 },
            { date: '2027-03-27', capacity: 18, booked: 0 }
        ]
    },
    {
        // Every departure is full, to show the sold-out state.
        id: 6, slug: 'natlan', name: 'Natlan', price: 16500, duration: '4 Days / 3 Nights',
        addOns: ['insurance', 'transfer', 'glide', 'spring'],
        departures: [
            { date: '2027-02-14', capacity: 22, booked: 22 },
            { date: '2027-03-14', capacity: 22, booked: 22 }
        ]
    },
    {
        id: 7, slug: 'snezhnaya', name: 'Snezhnaya', price: 22000, duration: '5 Days / 4 Nights',
        addOns: ['insurance', 'photo', 'spring'],
        departures: [
            { date: '2027-02-20', capacity: 14, booked: 13 },
            { date: '2027-04-10', capacity: 14, booked: 6 }
        ]
    }
];

// One sample booking per status, for checking the My Booking page.
// Mika's first and last name are reversed on purpose, to try the edit screen.
const SAMPLE_BOOKINGS = [
    {
        reference: 'TT-1042', packageId: 1, date: '2027-01-08', status: 'Pending',
        contact: { name: 'Mika Santos', email: 'mika.santos@example.com', phone: '09170000001' },
        adults: 1, children: 1, addOns: ['insurance', 'photo'], payment: 'gcash',
        passengers: [
            { type: 'Adult', first: 'Santos', last: 'Mika', birthDate: '1994-05-11', notes: '' },
            { type: 'Child', first: 'Lia', last: 'Santos', birthDate: '2019-08-02', notes: 'Peanut allergy' }
        ]
    },
    {
        reference: 'TT-1041', packageId: 2, date: '2027-01-12', status: 'Confirmed',
        contact: { name: 'Rafael Cruz', email: 'rafael.cruz@example.com', phone: '09170000002' },
        adults: 2, children: 0, addOns: ['boat'], payment: 'card',
        passengers: [
            { type: 'Adult', first: 'Rafael', last: 'Cruz', birthDate: '1988-02-19', notes: '' },
            { type: 'Adult', first: 'Alma', last: 'Cruz', birthDate: '1990-11-30', notes: 'Window seat' }
        ]
    },
    {
        reference: 'TT-1037', packageId: 6, date: '2027-02-14', status: 'Cancelled',
        contact: { name: 'Chloe Chen', email: 'chloe.chen@example.com', phone: '09170000003' },
        adults: 1, children: 0, addOns: [], payment: 'bank',
        passengers: [{ type: 'Adult', first: 'Chloe', last: 'Chen', birthDate: '1997-07-07', notes: '' }]
    },
    {
        reference: 'TT-1030', packageId: 5, date: '2027-02-06', status: 'Expired',
        contact: { name: 'Noel Rivera', email: 'noel.rivera@example.com', phone: '09170000004' },
        adults: 1, children: 0, addOns: ['transfer'], payment: 'bank',
        passengers: [{ type: 'Adult', first: 'Noel', last: 'Rivera', birthDate: '1985-01-23', notes: '' }]
    }
];
