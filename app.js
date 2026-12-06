// ============================================================================
// QAYCHI & USTARA — BARBER CLUB | APPLICATION ENGINE
// Auth Gateway (Phone + OTP), Profile & Settings, 56 Hairstyles, Dynamic Booking
// ============================================================================

const STORAGE_KEYS = {
  accounts: 'qu_club_accounts_v2',
  activePhone: 'qu_active_phone_v2',
  guestSkipped: 'qu_guest_skipped_v2',
  bookings: 'qaychi_ustara_bookings',
  theme: 'qu_club_theme_v2'
};

const validPages = ['home', 'hairstyles', 'services', 'barbers', 'booking', 'my-bookings', 'profile'];

// -------------------- STATE --------------------
let accountsMap = JSON.parse(localStorage.getItem(STORAGE_KEYS.accounts) || '{}');
let activePhone = localStorage.getItem(STORAGE_KEYS.activePhone) || '';
let savedBookings = JSON.parse(localStorage.getItem(STORAGE_KEYS.bookings) || '[]');

let authMode = 'register'; // 'register' | 'login'
let pendingAuthPayload = null;
let authOtpInterval = null;

let cardAnglesState = {};
let currentHairCategory = 'all';
let currentHairSearch = '';
let currentFaceFilter = 'all';
let currentHairSort = 'default';
let showFavOnly = false;
let currentHairPage = 1;
const hairsPerPage = 9;

let currentServiceCat = 'all';
let selectedAddonIds = new Set();

let currentModalHair = null;
let currentModalAngle = 'front';
let selectedDateStr = '';
let selectedTimeSlot = '14:00';
let paymentOption = 'full';
let pendingBooking = null;

// -------------------- ACCOUNT HELPERS --------------------
function getCurrentUser() {
  if (!activePhone || !accountsMap[activePhone]) return null;
  return accountsMap[activePhone];
}

function saveAccounts() {
  localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accountsMap));
}

function getInitials(name) {
  const parts = (name || 'QU').trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (parts[0].slice(0, 2) || 'QU').toUpperCase();
}

function normalizePhoneKey(phone) {
  return (phone || '').replace(/\D/g, '');
}

function formatUZS(num) {
  return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
}

function getUserFavoritesSet() {
  const user = getCurrentUser();
  if (user && Array.isArray(user.favorites)) return new Set(user.favorites);
  const guestFavs = JSON.parse(localStorage.getItem('qu_guest_favs') || '[]');
  return new Set(guestFavs);
}

function saveUserFavoritesSet(favSet) {
  const arr = Array.from(favSet);
  const user = getCurrentUser();
  if (user) {
    user.favorites = arr;
    saveAccounts();
  } else {
    localStorage.setItem('qu_guest_favs', JSON.stringify(arr));
  }
}

// -------------------- TOAST --------------------
function showToast(msg, type = 'success') {
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  const border = type === 'error' ? 'border-crimson' : 'border-accent';
  const icon = type === 'error'
    ? '<i class="fa-solid fa-circle-exclamation text-crimson text-lg"></i>'
    : '<i class="fa-solid fa-scissors text-accent text-lg"></i>';

  el.className = `pointer-events-auto bg-mahogany/95 backdrop-blur-md border-2 ${border} text-parchment px-4 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 text-xs sm:text-sm transition-all duration-300 translate-y-2 opacity-0`;
  el.innerHTML = `${icon}<span class="font-medium">${msg}</span>`;
  container.appendChild(el);

  requestAnimationFrame(() => el.classList.remove('translate-y-2', 'opacity-0'));
  setTimeout(() => {
    el.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => el.remove(), 300);
  }, 3400);
}

// -------------------- THEME ENGINE --------------------
function applyTheme(themeName) {
  const validThemes = ['brass', 'crimson', 'emerald'];
  const theme = validThemes.includes(themeName) ? themeName : 'brass';
  document.body.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_KEYS.theme, theme);

  const user = getCurrentUser();
  if (user) {
    user.settings = user.settings || {};
    user.settings.theme = theme;
    saveAccounts();
  }

  validThemes.forEach(t => {
    const btn = document.getElementById(`themeBtn-${t}`);
    if (!btn) return;
    if (t === theme) {
      btn.className = 'p-4 rounded-2xl border-2 border-accent bg-accent-soft text-left transition';
    } else {
      btn.className = 'p-4 rounded-2xl border border-stone-800 bg-leather text-left hover:border-accent-dim transition';
    }
  });
}

function setClubTheme(themeName) {
  applyTheme(themeName);
  const labels = { brass: 'Oltin Jez (Classic Brass)', crimson: 'Yoqut Qizil', emerald: 'Zumrad Klub' };
  showToast(`Dizayn temasi: ${labels[themeName] || themeName}`);
}

// -------------------- FIRST-ENTRY AUTH GATEWAY --------------------
function openAuthGate(mode = 'register') {
  switchAuthTab(mode);
  document.getElementById('authStepForm').classList.remove('hidden');
  document.getElementById('authStepOtp').classList.add('hidden');
  const overlay = document.getElementById('authGateOverlay');
  overlay.classList.remove('hidden');
  overlay.classList.add('flex');
}

function closeAuthGate() {
  const overlay = document.getElementById('authGateOverlay');
  overlay.classList.add('hidden');
  overlay.classList.remove('flex');
  if (authOtpInterval) clearInterval(authOtpInterval);
}

function switchAuthTab(mode) {
  authMode = mode;
  const regBtn = document.getElementById('authTabRegister');
  const logBtn = document.getElementById('authTabLogin');
  const nameWrap = document.getElementById('authNameWrapper');
  const faceWrap = document.getElementById('authFaceWrapper');
  const titleEl = document.getElementById('authFormTitle');
  const subEl = document.getElementById('authFormSubtitle');

  if (mode === 'register') {
    regBtn.className = 'py-2.5 px-3 rounded-xl text-xs font-bold transition bg-accent text-leather';
    logBtn.className = 'py-2.5 px-3 rounded-xl text-xs font-bold transition text-stone-400 hover:text-parchment';
    nameWrap.classList.remove('hidden');
    faceWrap.classList.remove('hidden');
    titleEl.textContent = 'Yangi Klub Akaunti Ochish';
    subEl.textContent = 'Telefon raqamingizni kiriting — SMS-kod orqali darhol tasdiqlanadi.';
  } else {
    logBtn.className = 'py-2.5 px-3 rounded-xl text-xs font-bold transition bg-accent text-leather';
    regBtn.className = 'py-2.5 px-3 rounded-xl text-xs font-bold transition text-stone-400 hover:text-parchment';
    nameWrap.classList.add('hidden');
    faceWrap.classList.add('hidden');
    titleEl.textContent = 'Klub Akauntiga Kirish';
    subEl.textContent = 'Avval ro‘yxatdan o‘tgan telefon raqamingizni kiriting.';
  }
}

function sendAuthOtp() {
  const phoneDisplay = document.getElementById('authPhoneInput').value.trim();
  const phoneKey = normalizePhoneKey(phoneDisplay);
  const nameVal = document.getElementById('authNameInput').value.trim();

  if (phoneKey.length < 12) {
    showToast('Iltimos, to‘liq telefon raqamingizni kiriting (+998 ...)', 'error');
    document.getElementById('authPhoneInput').focus();
    return;
  }

  if (authMode === 'register') {
    if (nameVal.length < 2) {
      showToast('Iltimos, ism va familiyangizni kiriting', 'error');
      document.getElementById('authNameInput').focus();
      return;
    }
  } else {
    if (!accountsMap[phoneKey]) {
      showToast('Bu raqam bilan akaunt topilmadi. "Akaunt ochish" orqali ro‘yxatdan o‘ting.', 'error');
      switchAuthTab('register');
      document.getElementById('authNameInput').focus();
      return;
    }
  }

  pendingAuthPayload = {
    mode: authMode,
    phoneKey,
    phoneDisplay,
    name: nameVal,
    faceShape: document.getElementById('authFaceInput').value,
    hairType: document.getElementById('authHairTypeInput').value
  };

  document.getElementById('authOtpPhoneLabel').textContent = phoneDisplay;
  document.getElementById('authOtpInput').value = '7777';
  document.getElementById('authStepForm').classList.add('hidden');
  document.getElementById('authStepOtp').classList.remove('hidden');
  startAuthOtpTimer();
}

function startAuthOtpTimer() {
  if (authOtpInterval) clearInterval(authOtpInterval);
  let sec = 45;
  const label = document.getElementById('authOtpTimerText');
  const resendBtn = document.getElementById('authResendBtn');
  resendBtn.disabled = true;
  resendBtn.classList.add('opacity-40');
  label.textContent = `Qayta yuborish: ${sec}s`;

  authOtpInterval = setInterval(() => {
    sec--;
    if (sec <= 0) {
      clearInterval(authOtpInterval);
      label.textContent = 'Kod kelmadimi?';
      resendBtn.disabled = false;
      resendBtn.classList.remove('opacity-40');
    } else {
      label.textContent = `Qayta yuborish: ${sec}s`;
    }
  }, 1000);
}

function resendAuthOtp() {
  showToast('SMS-kod qayta yuborildi (Demo kod: 7777)');
  startAuthOtpTimer();
}

function backToAuthPhone() {
  document.getElementById('authStepOtp').classList.add('hidden');
  document.getElementById('authStepForm').classList.remove('hidden');
  if (authOtpInterval) clearInterval(authOtpInterval);
}

function verifyAuthOtp() {
  const code = document.getElementById('authOtpInput').value.trim();
  if (code.length < 4) {
    showToast('4 xonali SMS-kodni kiriting (Demo: 7777)', 'error');
    return;
  }
  if (!pendingAuthPayload) return;

  const { mode, phoneKey, phoneDisplay, name, faceShape, hairType } = pendingAuthPayload;

  if (mode === 'register' || !accountsMap[phoneKey]) {
    const guestFavs = JSON.parse(localStorage.getItem('qu_guest_favs') || '[]');
    accountsMap[phoneKey] = {
      memberId: 'QU-VIP-' + Math.floor(1000 + Math.random() * 8999),
      name: name || (accountsMap[phoneKey]?.name || 'Klub A’zosi'),
      phone: phoneDisplay,
      phoneKey,
      birthdate: '',
      faceShape: faceShape || 'Oval',
      hairType: hairType || 'Tekis va qalin',
      preferredBarber: 'jasur',
      bonusBalance: 10000, // Welcome gift bonus 10,000 UZS!
      favorites: guestFavs,
      savedCard: null,
      settings: {
        theme: localStorage.getItem(STORAGE_KEYS.theme) || 'brass',
        smsRemind: true,
        tgNotify: true,
        autoFill: true,
        promoAlerts: false
      },
      createdAt: new Date().toISOString()
    };
    saveAccounts();
    showToast(`Xush kelibsiz, ${accountsMap[phoneKey].name}! +10 000 so‘m xush kelibsiz bonusi berildi.`);
  } else {
    showToast(`Qaytganingiz bilan, ${accountsMap[phoneKey].name}!`);
  }

  activePhone = phoneKey;
  localStorage.setItem(STORAGE_KEYS.activePhone, activePhone);
  localStorage.removeItem(STORAGE_KEYS.guestSkipped);
  closeAuthGate();
  syncAuthUI();
}

function continueAsGuest() {
  localStorage.setItem(STORAGE_KEYS.guestSkipped, '1');
  closeAuthGate();
  syncAuthUI();
  showToast('Mehmon rejimida ko‘rmoqdasiz. Istalgan vaqtda raqam bilan kirishingiz mumkin.');
}

function handleHeaderProfileClick() {
  if (getCurrentUser()) {
    navigateTo('profile');
  } else {
    openAuthGate('register');
  }
}

function syncAuthUI() {
  const user = getCurrentUser();
  const headerName = document.getElementById('headerUserName');
  const headerBadge = document.getElementById('headerAvatarBadge');

  if (user) {
    headerName.textContent = user.name.split(' ')[0];
    headerBadge.innerHTML = getInitials(user.name);
    if (user.settings?.theme) applyTheme(user.settings.theme);
  } else {
    headerName.textContent = 'Kirish';
    headerBadge.innerHTML = '<i class="fa-solid fa-user"></i>';
  }

  updateFavoriteCounters();
  renderProfilePage();
  autofillBookingFromProfile();
  renderHairstylesGrid();
  renderHomeFeatured();
}

// -------------------- MULTI-PAGE ROUTER --------------------
function navigateTo(pageId, updateHash = true) {
  if (!validPages.includes(pageId)) pageId = 'home';

  document.querySelectorAll('.page-view').forEach(sec => sec.classList.remove('active-page'));
  const targetPage = document.getElementById(`page-${pageId}`);
  if (targetPage) targetPage.classList.add('active-page');

  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.dataset.nav === pageId) {
      link.classList.add('bg-accent', 'text-leather', 'font-bold');
      link.classList.remove('text-stone-300');
    } else {
      link.classList.remove('bg-accent', 'text-leather', 'font-bold');
      link.classList.add('text-stone-300');
    }
  });

  if (updateHash) window.history.pushState(null, '', `#${pageId}`);
  if (pageId === 'my-bookings') renderMyBookingsPage();
  if (pageId === 'profile') renderProfilePage();
  if (pageId === 'booking') {
    autofillBookingFromProfile();
    renderBookingAddonChips();
    renderTimeSlotsGrid();
    updateBookingSummary();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('hashchange', () => {
  const hashPage = window.location.hash.replace('#', '');
  navigateTo(hashPage || 'home', false);
});

// -------------------- HOME SHOWCASE --------------------
function renderHomeFeatured() {
  const container = document.getElementById('homeFeaturedHairstyles');
  if (!container) return;
  const featured = hairstylesData.filter(h => h.featured).slice(0, 6);
  const favs = getUserFavoritesSet();

  container.innerHTML = featured.map(item => {
    const isFav = favs.has(item.id);
    return `
      <article class="club-card rounded-3xl overflow-hidden flex flex-col justify-between group">
        <div>
          <div class="relative aspect-[4/4.2] bg-leather overflow-hidden">
            <img
              src="${item.angles.front.img}"
              alt="#${item.number} ${item.name}"
              class="w-full h-full object-cover object-top transition duration-500 group-hover:scale-105"
              loading="lazy"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-mahogany via-transparent to-transparent"></div>
            <div class="absolute top-3 left-3 flex items-center gap-1.5">
              <span class="px-2.5 py-1 rounded-xl bg-accent text-leather text-[11px] font-extrabold">#${item.number}</span>
              <span class="px-2.5 py-1 rounded-xl bg-leather/85 backdrop-blur border border-accent-dim text-[11px] font-bold text-accent-light">${item.categoryLabel}</span>
            </div>
            <div class="absolute top-3 right-3 flex items-center gap-1.5">
              <button type="button" onclick="toggleFavorite('${item.id}')" class="w-9 h-9 rounded-xl bg-leather/85 border border-accent-dim flex items-center justify-center transition ${isFav ? 'text-crimson' : 'text-parchment hover:text-crimson'}" title="Sevimlilarga qo‘shish">
                <i class="fa-${isFav ? 'solid' : 'regular'} fa-heart text-xs"></i>
              </button>
              <button type="button" onclick="openHairstyleModal('${item.id}')" class="w-9 h-9 rounded-xl bg-leather/85 hover:bg-accent text-parchment hover:text-leather border border-accent-dim flex items-center justify-center transition" title="3 rakursda ko‘rish">
                <i class="fa-solid fa-expand text-xs"></i>
              </button>
            </div>
          </div>

          <div class="p-5 pb-3">
            <h3 class="font-serif text-lg font-bold text-parchment">${item.name}</h3>
            <p class="text-xs text-stone-400 mt-1 line-clamp-2">${item.specs.top} • ${item.specs.side}</p>
          </div>
        </div>

        <div class="px-5 pb-5 pt-3 border-t border-accent-dim flex items-center justify-between gap-3">
          <div>
            <span class="font-display text-base font-extrabold text-accent">${formatUZS(item.price)}</span>
            <span class="text-[11px] text-stone-400 block">${item.duration}</span>
          </div>
          <button type="button" onclick="chooseHairstyleAndGoBooking('${item.id}')" class="scissor-btn px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5">
            <i class="fa-solid fa-scissors"></i>
            <span>Tanlash</span>
          </button>
        </div>
      </article>
    `;
  }).join('');
}

function renderHomeReviews() {
  const grid = document.getElementById('homeReviewsGrid');
  if (!grid) return;
  grid.innerHTML = reviewsData.map(r => `
    <div class="club-card rounded-3xl p-6 flex flex-col justify-between gap-4">
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <div class="flex text-accent text-xs gap-1">
            ${'<i class="fa-solid fa-star"></i>'.repeat(r.rating)}
          </div>
          <span class="text-[11px] text-stone-500 font-medium">Tasdiqlangan tashrif</span>
        </div>
        <p class="text-sm text-stone-300 leading-relaxed italic">“${r.text}”</p>
      </div>
      <div class="pt-3 border-t border-accent-dim flex items-center justify-between text-xs">
        <div>
          <strong class="text-parchment block">${r.name}</strong>
          <span class="text-stone-400">${r.service}</span>
        </div>
        <span class="px-2.5 py-1 rounded-lg bg-leather border border-accent-dim text-accent font-semibold">${r.barber.split(' ')[0]}</span>
      </div>
    </div>
  `).join('');
}

// -------------------- 56 HAIRSTYLES CATALOG --------------------
function getFilteredHairstyles() {
  const favs = getUserFavoritesSet();
  let list = hairstylesData.filter(h => {
    const matchCat = currentHairCategory === 'all' || h.category === currentHairCategory;
    const q = currentHairSearch.toLowerCase().trim();
    const matchQuery = !q ||
      h.name.toLowerCase().includes(q) ||
      h.categoryLabel.toLowerCase().includes(q) ||
      h.specs.side.toLowerCase().includes(q) ||
      String(h.number) === q;
    const matchFace = currentFaceFilter === 'all' ||
      h.specs.face.includes('Barcha') ||
      h.specs.face.toLowerCase().includes(currentFaceFilter.toLowerCase());
    const matchFav = !showFavOnly || favs.has(h.id);
    return matchCat && matchQuery && matchFace && matchFav;
  });

  if (currentHairSort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
  else if (currentHairSort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
  else if (currentHairSort === 'mins-asc') list = [...list].sort((a, b) => a.mins - b.mins);

  return list;
}

function renderHairstylesGrid() {
  const grid = document.getElementById('hairstyleCardsGrid');
  if (!grid) return;

  const filtered = getFilteredHairstyles();
  const totalPages = Math.max(1, Math.ceil(filtered.length / hairsPerPage));
  if (currentHairPage > totalPages) currentHairPage = 1;

  const startIdx = (currentHairPage - 1) * hairsPerPage;
  const pageItems = filtered.slice(startIdx, startIdx + hairsPerPage);
  const favs = getUserFavoritesSet();

  document.getElementById('hairCountStatus').textContent = `Ko‘rsatilmoqda: ${pageItems.length} / ${filtered.length} ta turmak`;

  if (pageItems.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full club-card rounded-3xl p-12 text-center space-y-3">
        <i class="fa-solid fa-scissors text-3xl text-accent"></i>
        <h3 class="font-serif text-xl font-bold text-parchment">So‘rovingiz bo‘yicha turmak topilmadi</h3>
        <p class="text-xs text-stone-400">Boshqa kalit so‘z kiriting yoki filtrlarni tiklang.</p>
        <button type="button" onclick="resetHairFilters()" class="scissor-btn px-5 py-2.5 rounded-xl font-bold text-xs inline-flex items-center gap-2 mt-2">
          Filtrlarni tozalash
        </button>
      </div>
    `;
    document.getElementById('hairPaginationBar').innerHTML = '';
    return;
  }

  grid.innerHTML = pageItems.map(item => {
    const angleKey = cardAnglesState[item.id] || 'front';
    const angleObj = item.angles[angleKey];
    const isFav = favs.has(item.id);

    return `
      <article class="club-card rounded-3xl overflow-hidden flex flex-col justify-between transition duration-300">
        <div>
          <!-- Clean Unobstructed Photo Frame -->
          <div class="relative aspect-[4/4.2] overflow-hidden bg-leather group">
            <img
              src="${angleObj.img}"
              alt="#${item.number} ${item.name} - ${angleObj.label}"
              class="w-full h-full object-cover object-top transition duration-500 group-hover:scale-105"
              loading="lazy"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-mahogany/75 via-transparent to-transparent"></div>

            <!-- Top Number & Angle Badge -->
            <div class="absolute top-3 left-3 flex items-center gap-1.5">
              <span class="px-2.5 py-1 rounded-xl bg-accent text-leather text-[11px] font-extrabold">#${item.number}</span>
              <span class="px-3 py-1 rounded-xl bg-leather/90 backdrop-blur border border-accent-dim text-[11px] font-bold text-accent-light">
                ${angleObj.label}
              </span>
            </div>

            <!-- Favorite + Expand Actions -->
            <div class="absolute top-3 right-3 flex items-center gap-1.5">
              <button type="button" onclick="toggleFavorite('${item.id}')" title="Sevimlilarga saqlash" class="w-9 h-9 rounded-xl bg-leather/85 border border-accent-dim flex items-center justify-center transition ${isFav ? 'text-crimson' : 'text-parchment hover:text-crimson'}">
                <i class="fa-${isFav ? 'solid' : 'regular'} fa-heart text-xs"></i>
              </button>
              <button type="button" onclick="openHairstyleModal('${item.id}')" title="360° batafsil ko‘rish" class="w-9 h-9 rounded-xl bg-leather/85 hover:bg-accent text-parchment hover:text-leather border border-accent-dim flex items-center justify-center transition">
                <i class="fa-solid fa-expand text-xs"></i>
              </button>
            </div>
          </div>

          <!-- 3-Angle Interactive Switcher Bar -->
          <div class="px-4 pt-3.5">
            <div class="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-leather border border-accent-dim">
              <button type="button" onclick="switchCardAngle('${item.id}', 'front')" class="py-2 rounded-xl text-xs font-bold transition ${angleKey === 'front' ? 'bg-accent text-leather shadow' : 'text-stone-400 hover:text-parchment'}">
                Oldi
              </button>
              <button type="button" onclick="switchCardAngle('${item.id}', 'side')" class="py-2 rounded-xl text-xs font-bold transition ${angleKey === 'side' ? 'bg-accent text-leather shadow' : 'text-stone-400 hover:text-parchment'}">
                Yon tomon
              </button>
              <button type="button" onclick="switchCardAngle('${item.id}', 'back')" class="py-2 rounded-xl text-xs font-bold transition ${angleKey === 'back' ? 'bg-accent text-leather shadow' : 'text-stone-400 hover:text-parchment'}">
                Orqa tomon
              </button>
            </div>
            <p class="mt-2.5 px-1 text-[11px] text-stone-300 leading-snug min-h-[2.2rem]">
              <i class="fa-solid fa-circle-info text-accent mr-1"></i>${angleObj.note}
            </p>
          </div>

          <!-- Title & Specs -->
          <div class="px-5 pt-2 pb-4">
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="font-bold uppercase tracking-wider text-accent">${item.categoryLabel}</span>
              <span class="text-stone-400"><i class="fa-regular fa-clock text-accent mr-1"></i>${item.duration}</span>
            </div>
            <h3 class="font-serif text-lg sm:text-xl font-bold text-parchment">${item.name}</h3>
            <p class="text-xs text-stone-400 mt-1 line-clamp-2 leading-relaxed">Mos yuz: ${item.specs.face}</p>
          </div>
        </div>

        <!-- Footer with Scissor Action Button -->
        <div class="px-5 pb-5 pt-3 border-t border-accent-dim flex items-center justify-between gap-3">
          <div>
            <span class="text-[10px] uppercase tracking-wider text-stone-500 block">Narxi</span>
            <span class="font-display text-lg font-extrabold text-parchment">${formatUZS(item.price)}</span>
          </div>

          <button type="button" onclick="chooseHairstyleAndGoBooking('${item.id}')" class="scissor-btn px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2">
            <svg class="w-4 h-4 fill-none stroke-current stroke-[2.2]" viewBox="0 0 24 24">
              <circle cx="6" cy="6" r="3" />
              <circle cx="6" cy="18" r="3" />
              <line class="blade-top" x1="20" y1="4" x2="8.12" y2="15.88" />
              <line class="blade-bottom" x1="14.47" y1="14.48" x2="20" y2="20" />
              <line x1="8.12" y1="8.12" x2="12" y2="12" />
            </svg>
            <span>Tanlash</span>
          </button>
        </div>
      </article>
    `;
  }).join('');

  renderHairPagination(totalPages);
}

function renderHairPagination(totalPages) {
  const bar = document.getElementById('hairPaginationBar');
  if (!bar) return;
  if (totalPages <= 1) {
    bar.innerHTML = '';
    return;
  }

  let html = `
    <button type="button" onclick="goHairPage(${Math.max(1, currentHairPage - 1)})" ${currentHairPage === 1 ? 'disabled' : ''} class="px-3.5 py-2 rounded-xl bg-mahogany border border-accent-dim text-xs font-bold text-parchment disabled:opacity-40 hover:border-accent">
      <i class="fa-solid fa-chevron-left"></i>
    </button>
  `;

  for (let p = 1; p <= totalPages; p++) {
    const active = p === currentHairPage;
    html += `
      <button type="button" onclick="goHairPage(${p})" class="w-9 h-9 rounded-xl text-xs font-extrabold border transition ${active ? 'bg-accent text-leather border-accent' : 'bg-mahogany text-stone-300 border-accent-dim hover:border-accent'}">
        ${p}
      </button>
    `;
  }

  html += `
    <button type="button" onclick="goHairPage(${Math.min(totalPages, currentHairPage + 1)})" ${currentHairPage === totalPages ? 'disabled' : ''} class="px-3.5 py-2 rounded-xl bg-mahogany border border-accent-dim text-xs font-bold text-parchment disabled:opacity-40 hover:border-accent">
      <i class="fa-solid fa-chevron-right"></i>
    </button>
  `;
  bar.innerHTML = html;
}

function goHairPage(p) {
  currentHairPage = p;
  renderHairstylesGrid();
  document.getElementById('page-hairstyles').scrollIntoView({ behavior: 'smooth' });
}

function switchCardAngle(hairId, angle) {
  cardAnglesState[hairId] = angle;
  renderHairstylesGrid();
}

function filterHairstyles(cat) {
  currentHairCategory = cat;
  currentHairPage = 1;
  document.querySelectorAll('#combFilterContainer .comb-tab[data-cat]').forEach(btn => {
    if (btn.dataset.cat === cat) {
      btn.classList.add('active', 'text-parchment');
      btn.classList.remove('text-stone-300');
    } else {
      btn.classList.remove('active', 'text-parchment');
      btn.classList.add('text-stone-300');
    }
  });
  renderHairstylesGrid();
}

function handleHairSearch(val) {
  currentHairSearch = val;
  currentHairPage = 1;
  renderHairstylesGrid();
}

function handleFaceFilter(val) {
  currentFaceFilter = val;
  currentHairPage = 1;
  renderHairstylesGrid();
}

function handleHairSort(val) {
  currentHairSort = val;
  currentHairPage = 1;
  renderHairstylesGrid();
}

function toggleFavOnlyFilter() {
  showFavOnly = !showFavOnly;
  currentHairPage = 1;
  const btn = document.getElementById('favOnlyBtn');
  if (showFavOnly) {
    btn.classList.add('active', 'text-parchment');
    btn.classList.remove('text-stone-300');
  } else {
    btn.classList.remove('active', 'text-parchment');
    btn.classList.add('text-stone-300');
  }
  renderHairstylesGrid();
}

function resetHairFilters() {
  currentHairSearch = '';
  currentFaceFilter = 'all';
  currentHairSort = 'default';
  showFavOnly = false;
  document.getElementById('hairSearchInput').value = '';
  document.getElementById('hairFaceFilter').value = 'all';
  document.getElementById('hairSortSelect').value = 'default';
  const btn = document.getElementById('favOnlyBtn');
  btn.classList.remove('active', 'text-parchment');
  btn.classList.add('text-stone-300');
  filterHairstyles('all');
}

function toggleFavorite(hairId) {
  const favs = getUserFavoritesSet();
  const h = hairstylesData.find(x => x.id === hairId);
  if (favs.has(hairId)) {
    favs.delete(hairId);
    if (h) showToast(`"${h.name}" sevimlilardan olib tashlandi`);
  } else {
    favs.add(hairId);
    if (h) showToast(`"${h.name}" sevimlilarga saqlandi!`);
  }
  saveUserFavoritesSet(favs);
  updateFavoriteCounters();
  renderHairstylesGrid();
  renderHomeFeatured();
  renderProfilePage();
  if (currentModalHair && currentModalHair.id === hairId) updateModalFavButton();
}

function updateFavoriteCounters() {
  const count = getUserFavoritesSet().size;
  const f1 = document.getElementById('favFilterCount');
  const f2 = document.getElementById('profileTabFavCount');
  const f3 = document.getElementById('profileFavsStat');
  if (f1) f1.textContent = count;
  if (f2) f2.textContent = count;
  if (f3) f3.textContent = `${count} ta`;
}

function chooseHairstyleAndGoBooking(id) {
  const select = document.getElementById('bookingHaircutSelect');
  select.value = id;
  updateBookingSummary();
  navigateTo('booking');
  const h = hairstylesData.find(x => x.id === id);
  if (h) showToast(`#${h.number} "${h.name}" tanlandi`);
}

// -------------------- HAIRSTYLE FULLSCREEN MODAL --------------------
function openHairstyleModal(hairId) {
  const item = hairstylesData.find(h => h.id === hairId);
  if (!item) return;

  currentModalHair = item;
  currentModalAngle = cardAnglesState[hairId] || 'front';

  document.getElementById('modalHairCategory').textContent = `#${item.number} • ${item.categoryLabel}`;
  document.getElementById('modalHairTitle').textContent = item.name;
  document.getElementById('modalHairDesc').textContent = item.desc;
  document.getElementById('modalSpecTop').textContent = item.specs.top;
  document.getElementById('modalSpecSide').textContent = item.specs.side;
  document.getElementById('modalSpecBack').textContent = item.specs.back;
  document.getElementById('modalSpecFace').textContent = item.specs.face;
  document.getElementById('modalHairPrice').textContent = formatUZS(item.price);
  document.getElementById('modalHairDuration').innerHTML = `<i class="fa-regular fa-clock text-accent mr-1"></i>${item.duration}`;

  document.getElementById('modalChooseHairBtn').onclick = () => {
    closeHairstyleModal();
    chooseHairstyleAndGoBooking(item.id);
  };

  updateModalFavButton();
  updateModalAngleView();
  const modal = document.getElementById('hairstyleModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function updateModalFavButton() {
  if (!currentModalHair) return;
  const isFav = getUserFavoritesSet().has(currentModalHair.id);
  const btn = document.getElementById('modalFavBtn');
  btn.innerHTML = `<i class="fa-${isFav ? 'solid' : 'regular'} fa-heart text-base"></i>`;
  btn.classList.toggle('text-crimson', isFav);
}

function toggleFavoriteFromModal() {
  if (!currentModalHair) return;
  toggleFavorite(currentModalHair.id);
}

function setModalAngle(angle) {
  currentModalAngle = angle;
  updateModalAngleView();
}

function updateModalAngleView() {
  if (!currentModalHair) return;
  const angleObj = currentModalHair.angles[currentModalAngle];
  document.getElementById('modalPhotoBox').innerHTML = `
    <img
      src="${angleObj.img}"
      alt="#${currentModalHair.number} ${currentModalHair.name} - ${angleObj.label}"
      class="w-full h-full object-cover object-top"
    />
    <div class="absolute inset-0 bg-gradient-to-t from-leather via-transparent to-transparent"></div>
    <div class="absolute top-3 left-3 px-3 py-1 rounded-xl bg-leather/90 border border-accent-dim text-xs font-bold text-accent-light">
      #${currentModalHair.number} • ${angleObj.label}
    </div>
    <div class="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-leather/90 border border-accent-dim text-xs text-parchment">
      ${angleObj.note}
    </div>
  `;

  ['front', 'side', 'back'].forEach(key => {
    const tab = document.getElementById(`modalTab-${key}`);
    if (key === currentModalAngle) {
      tab.className = 'py-2.5 px-3 rounded-xl text-xs font-bold transition bg-accent text-leather';
    } else {
      tab.className = 'py-2.5 px-3 rounded-xl text-xs font-bold transition text-stone-400 hover:text-parchment';
    }
  });
}

function closeHairstyleModal() {
  const modal = document.getElementById('hairstyleModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

// -------------------- SERVICES & BARBERS --------------------
function filterServicesByCat(cat) {
  currentServiceCat = cat;
  document.querySelectorAll('#serviceCategoryTabs .comb-tab').forEach(btn => {
    if (btn.dataset.scat === cat) {
      btn.classList.add('active', 'text-parchment');
      btn.classList.remove('text-stone-300');
    } else {
      btn.classList.remove('active', 'text-parchment');
      btn.classList.add('text-stone-300');
    }
  });
  renderServicesMenu();
}

function toggleAddonService(srvId) {
  const srv = servicesData.find(s => s.id === srvId);
  if (selectedAddonIds.has(srvId)) {
    selectedAddonIds.delete(srvId);
    if (srv) showToast(`"${srv.name}" ro‘yxatdan olib tashlandi`);
  } else {
    selectedAddonIds.add(srvId);
    if (srv) showToast(`"${srv.name}" bron savatchasiga qo‘shildi!`);
  }
  renderServicesMenu();
  renderBookingAddonChips();
  updateBookingSummary();
}

function renderServicesMenu() {
  const menuList = document.getElementById('servicesMenuList');
  if (!menuList) return;
  const list = currentServiceCat === 'all'
    ? servicesData
    : servicesData.filter(s => s.category === currentServiceCat);

  menuList.innerHTML = list.map(srv => {
    const isAdded = selectedAddonIds.has(srv.id);
    return `
      <div class="club-card ${isAdded ? 'border-accent shadow-lg' : ''} rounded-3xl p-6 flex flex-col justify-between gap-4 transition">
        <div class="space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="px-3 py-1 rounded-full bg-leather border border-accent-dim text-[11px] font-bold text-accent-light">
              <i class="fa-solid ${srv.icon} mr-1.5 text-accent"></i>${srv.catLabel}
            </span>
            <span class="text-xs text-stone-400 font-medium">
              <i class="fa-regular fa-clock text-accent mr-1"></i>${srv.duration}
            </span>
          </div>
          <h3 class="font-serif text-lg sm:text-xl font-bold text-parchment">${srv.name}</h3>
          <p class="text-xs sm:text-sm text-stone-400 leading-relaxed">${srv.desc}</p>
        </div>

        <div class="pt-4 border-t border-accent-dim flex items-center justify-between gap-4">
          <div>
            <span class="text-[10px] uppercase tracking-wider text-stone-500 block">Narxi</span>
            <span class="font-display text-xl font-extrabold text-accent">${formatUZS(srv.price)}</span>
          </div>

          <button type="button" onclick="toggleAddonService('${srv.id}')" class="${isAdded ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300' : 'razor-btn'} px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition">
            <i class="fa-solid ${isAdded ? 'fa-check' : 'fa-plus'}"></i>
            <span>${isAdded ? 'Qo‘shilgan (Olib tashlash)' : 'Bronga qo‘shish'}</span>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function renderBarbersPage() {
  const barbersGrid = document.getElementById('barbersCardsGrid');
  if (!barbersGrid) return;
  barbersGrid.innerHTML = barbersData.map(b => `
    <div class="club-card rounded-3xl overflow-hidden grid sm:grid-cols-12 shadow-xl transition group">
      <div class="sm:col-span-5 relative h-72 sm:h-full bg-leather overflow-hidden">
        <img
          src="${b.image}"
          alt="${b.name}"
          class="w-full h-full object-cover object-top group-hover:scale-105 transition duration-500"
          loading="lazy"
        />
        <div class="absolute top-3 left-3 px-2.5 py-1 rounded-xl bg-leather/90 border border-accent-dim text-xs font-bold text-accent-light">
          <i class="fa-solid fa-star text-accent mr-1"></i>${b.rating} (${b.reviews})
        </div>
      </div>

      <div class="sm:col-span-7 p-6 flex flex-col justify-between space-y-4">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-widest text-accent">${b.role}</span>
          <h3 class="font-display text-2xl font-bold text-parchment mt-1">${b.name}</h3>
          <p class="text-xs text-stone-300 mt-2.5 leading-relaxed">${b.specialty}</p>

          <div class="flex flex-wrap gap-1.5 mt-3">
            ${b.badges.map(bg => `<span class="px-2.5 py-0.5 rounded-lg bg-accent-soft border border-accent-dim text-[10px] font-bold text-accent-light">${bg}</span>`).join('')}
          </div>

          <div class="mt-4 pt-3 border-t border-accent-dim grid grid-cols-2 gap-2 text-xs">
            <div>
              <span class="text-stone-500 block">Tajriba:</span>
              <span class="text-parchment font-semibold">${b.exp}</span>
            </div>
            <div>
              <span class="text-stone-500 block">Ish vaqti:</span>
              <span class="text-accent font-semibold">${b.hours}</span>
            </div>
          </div>
        </div>

        <button type="button" onclick="selectBarberAndGoBooking('${b.id}')" class="scissor-btn w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2">
          <i class="fa-solid fa-scissors"></i>
          <span>${b.name.split(' ')[0]} ustani tanlab bron qilish</span>
        </button>
      </div>
    </div>
  `).join('');
}

function selectBarberAndGoBooking(barberId) {
  const select = document.getElementById('bookingBarberSelect');
  select.value = barberId;
  handleBarberChange();
  navigateTo('booking');
  const b = barbersData.find(x => x.id === barberId);
  if (b) showToast(`Usta ${b.name} tanlandi`);
}

// -------------------- BOOKING & DYNAMIC AVAILABILITY --------------------
function initBookingPageControls() {
  const hairSelect = document.getElementById('bookingHaircutSelect');
  hairSelect.innerHTML = hairstylesData.map(h =>
    `<option value="${h.id}" data-price="${h.price}" data-mins="${h.mins}">#${h.number} ${h.name} — ${formatUZS(h.price)}</option>`
  ).join('');

  const barberSelect = document.getElementById('bookingBarberSelect');
  barberSelect.innerHTML = barbersData.map(b =>
    `<option value="${b.id}">${b.name} (${b.role})</option>`
  ).join('');

  const profBarberSelect = document.getElementById('profInputBarber');
  if (profBarberSelect) {
    profBarberSelect.innerHTML = barbersData.map(b =>
      `<option value="${b.id}">${b.name} — ${b.role}</option>`
    ).join('');
  }

  renderBookingAddonChips();

  // 7-day strip
  const dateStrip = document.getElementById('dateStrip');
  const days = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];
  const months = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
  let dHtml = '';

  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dayTitle = i === 0 ? 'Bugun' : (i === 1 ? 'Ertaga' : days[d.getDay()]);
    const num = d.getDate();
    const mon = months[d.getMonth()];
    const label = `${dayTitle}, ${num}-${mon}`;
    if (i === 0) selectedDateStr = label;

    dHtml += `
      <button type="button" onclick="pickBookingDate(this, '${label}')" class="date-pill shrink-0 min-w-[82px] p-3 rounded-2xl border text-center transition ${i === 0 ? 'border-accent bg-accent-soft text-parchment' : 'border-stone-800 bg-leather text-stone-400'}">
        <span class="block text-[11px] font-medium ${i === 0 ? 'text-accent' : 'text-stone-500'}">${dayTitle}</span>
        <span class="block text-lg font-extrabold mt-0.5 text-parchment">${num}</span>
        <span class="block text-[10px] uppercase tracking-wider mt-0.5">${mon}</span>
      </button>
    `;
  }
  dateStrip.innerHTML = dHtml;
  renderTimeSlotsGrid();
  autofillBookingFromProfile();
  updateBookingSummary();
}

function autofillBookingFromProfile() {
  const user = getCurrentUser();
  const badge = document.getElementById('bookingAuthBadge');
  const savedCardBtn = document.getElementById('useSavedCardBtn');

  if (user && user.settings?.autoFill !== false) {
    const nameIn = document.getElementById('clientName');
    const phoneIn = document.getElementById('clientPhone');
    if (nameIn && !nameIn.value.trim()) nameIn.value = user.name;
    if (phoneIn && !phoneIn.value.trim()) phoneIn.value = user.phone;
    if (user.preferredBarber) {
      const bSel = document.getElementById('bookingBarberSelect');
      if (bSel) bSel.value = user.preferredBarber;
    }
    syncCardHolderName();
    if (badge) badge.classList.remove('hidden');
  } else {
    if (badge) badge.classList.add('hidden');
  }

  if (user && user.savedCard && savedCardBtn) {
    savedCardBtn.classList.remove('hidden');
  } else if (savedCardBtn) {
    savedCardBtn.classList.add('hidden');
  }
}

function applySavedCardToBooking() {
  const user = getCurrentUser();
  if (!user || !user.savedCard) return;
  const cIn = document.getElementById('cardNumberInput');
  const eIn = document.getElementById('cardExpiryInput');
  cIn.value = user.savedCard.number;
  eIn.value = user.savedCard.expiry;
  handleCardNumberInput(cIn);
  handleCardExpiryInput(eIn);
  showToast('Saqlangan kartangiz qo‘llandi!');
}

function renderBookingAddonChips() {
  const container = document.getElementById('bookingAddonChips');
  if (!container) return;
  const featuredIds = [
    'head-temple-massage',
    'neck-shoulder-hotstone',
    'deep-steam-facial',
    'black-mask-detox',
    'gold-collagen-facial',
    'royal-hot-towel-shave'
  ];
  const displayServices = servicesData.filter(s => featuredIds.includes(s.id) || selectedAddonIds.has(s.id));

  container.innerHTML = displayServices.map(s => {
    const checked = selectedAddonIds.has(s.id);
    return `
      <button type="button" onclick="toggleAddonService('${s.id}')" class="p-3 rounded-xl border text-left transition flex items-center justify-between gap-2 ${checked ? 'border-accent bg-accent-soft' : 'border-stone-800 bg-leather hover:border-accent-dim'}">
        <div class="min-w-0">
          <span class="block text-xs font-bold text-parchment truncate">${s.name}</span>
          <span class="block text-[11px] text-accent font-semibold mt-0.5">+${formatUZS(s.price)} • ${s.duration}</span>
        </div>
        <span class="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${checked ? 'bg-accent text-leather' : 'bg-mahogany text-stone-500'}">
          <i class="fa-solid ${checked ? 'fa-check' : 'fa-plus'} text-xs"></i>
        </span>
      </button>
    `;
  }).join('');
}

function handleBarberChange() {
  renderTimeSlotsGrid();
  updateBookingSummary();
}

function pickBookingDate(btn, label) {
  selectedDateStr = label;
  document.querySelectorAll('.date-pill').forEach(el => {
    el.className = 'date-pill shrink-0 min-w-[82px] p-3 rounded-2xl border text-center transition border-stone-800 bg-leather text-stone-400';
    el.querySelector('span').className = 'block text-[11px] font-medium text-stone-500';
  });
  btn.className = 'date-pill shrink-0 min-w-[82px] p-3 rounded-2xl border text-center transition border-accent bg-accent-soft text-parchment';
  btn.querySelector('span').className = 'block text-[11px] font-medium text-accent';
  renderTimeSlotsGrid();
  updateBookingSummary();
}

function renderTimeSlotsGrid() {
  const barberSelect = document.getElementById('bookingBarberSelect');
  const barber = barbersData.find(b => b.id === barberSelect?.value) || barbersData[0];

  const slots = [];
  for (let h = barber.workStart; h <= barber.workEnd; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
  }

  // Deterministic base busy slots + user's actual saved bookings for this barber & date
  const baseBusy = barber.id === 'jasur' ? ['11:00', '16:00'] : barber.id === 'sardor' ? ['12:00', '17:00'] : ['13:00', '18:00'];
  const userBookedSlots = savedBookings
    .filter(b => b.barberName === barber.name && b.dateTime === `${selectedDateStr}, ${b.dateTime.split(', ').pop()}`)
    .map(b => b.dateTime.split(', ').pop());

  const allBusy = new Set([...baseBusy, ...userBookedSlots]);

  if (allBusy.has(selectedTimeSlot) || !slots.includes(selectedTimeSlot)) {
    const firstFree = slots.find(s => !allBusy.has(s));
    if (firstFree) selectedTimeSlot = firstFree;
  }

  const grid = document.getElementById('timeSlotsGrid');
  grid.innerHTML = slots.map(t => {
    if (allBusy.has(t)) {
      return `<button type="button" disabled title="Band qilingan" class="py-2.5 rounded-xl bg-leather/50 border border-stone-800/60 text-stone-600 text-xs font-mono line-through cursor-not-allowed">${t}</button>`;
    }
    const active = t === selectedTimeSlot;
    return `<button type="button" onclick="pickTimeSlot('${t}')" class="py-2.5 rounded-xl text-xs font-mono font-bold border transition ${active ? 'bg-accent text-leather border-accent' : 'bg-leather text-parchment border-stone-800 hover:border-accent-dim'}">${t}</button>`;
  }).join('');
}

function pickTimeSlot(t) {
  selectedTimeSlot = t;
  renderTimeSlotsGrid();
  updateBookingSummary();
}

function setPaymentOption(opt) {
  paymentOption = opt;
  ['full', 'deposit', 'cash'].forEach(k => {
    const btn = document.getElementById(`payOpt-${k}`);
    const icon = btn.querySelector('i');
    const title = btn.querySelector('span');
    if (k === opt) {
      btn.className = 'p-3.5 rounded-xl border border-accent bg-accent-soft text-left transition';
      icon.className = 'fa-solid fa-circle-check text-accent text-sm';
      title.className = 'text-xs font-bold text-accent-light';
    } else {
      btn.className = 'p-3.5 rounded-xl border border-stone-800 bg-leather text-left transition';
      icon.className = 'fa-regular fa-circle text-stone-500 text-sm';
      title.className = 'text-xs font-bold text-parchment';
    }
  });

  const cardBox = document.getElementById('cardPaymentSection');
  const btnText = document.getElementById('submitBtnText');
  if (opt === 'cash') {
    cardBox.classList.add('hidden');
    btnText.textContent = 'Joyni Onlayn Band Qilish';
  } else {
    cardBox.classList.remove('hidden');
    btnText.textContent = opt === 'deposit' ? "30% Oldindan To‘lash va Bron Qilish" : "To‘lash va Joyni Bron Qilish";
  }
  updateBookingSummary();
}

function getCurrentSelectionTotals() {
  const hairSelect = document.getElementById('bookingHaircutSelect');
  const hairObj = hairstylesData.find(h => h.id === hairSelect.value) || hairstylesData[0];

  let totalPrice = hairObj.price;
  let totalMins = hairObj.mins;
  const addons = [];

  selectedAddonIds.forEach(id => {
    const srv = servicesData.find(s => s.id === id);
    if (srv) {
      totalPrice += srv.price;
      totalMins += srv.mins;
      addons.push(srv);
    }
  });

  return { hairObj, addons, totalPrice, totalMins };
}

function updateBookingSummary() {
  const { hairObj, addons, totalPrice, totalMins } = getCurrentSelectionTotals();

  const barberSelect = document.getElementById('bookingBarberSelect');
  const barberObj = barbersData.find(b => b.id === barberSelect.value) || barbersData[0];

  // Update live preview images in Step 1
  const hairImgEl = document.getElementById('bookingHairPreviewImg');
  const barberImgEl = document.getElementById('bookingBarberPreviewImg');
  if (hairImgEl) hairImgEl.src = hairObj.angles.front.img;
  if (barberImgEl) barberImgEl.src = barberObj.image;

  const totalItemsCount = 1 + addons.length;
  document.getElementById('headerCartBadge').textContent = totalItemsCount;
  document.getElementById('srvSelectedCount').textContent = totalItemsCount;
  document.getElementById('srvSelectedTotal').textContent = formatUZS(totalPrice);

  let itemsHtml = `
    <div class="flex justify-between gap-3">
      <span class="text-parchment font-semibold"><i class="fa-solid fa-scissors text-accent mr-1.5"></i>${hairObj.name}</span>
      <span class="text-stone-300 font-mono shrink-0">${formatUZS(hairObj.price)}</span>
    </div>
  `;
  addons.forEach(a => {
    itemsHtml += `
      <div class="flex justify-between gap-3 text-xs">
        <span class="text-stone-300"><i class="fa-solid fa-plus text-accent mr-1.5"></i>${a.name}</span>
        <span class="text-accent font-mono shrink-0">${formatUZS(a.price)}</span>
      </div>
    `;
  });
  document.getElementById('summaryItemsList').innerHTML = itemsHtml;

  document.getElementById('summaryDuration').textContent = `${totalMins} daqiqa`;
  document.getElementById('summaryBarberName').textContent = barberObj.name;
  document.getElementById('summaryDateTime').textContent = `${selectedDateStr}, ${selectedTimeSlot}`;
  document.getElementById('summaryFullPrice').textContent = formatUZS(totalPrice);

  const cashback = Math.round((totalPrice * 0.05) / 500) * 500;
  document.getElementById('summaryCashback').textContent = `+${formatUZS(cashback)}`;

  let payNow = totalPrice;
  let methodText = "100% To‘liq to‘lov (Karta)";
  if (paymentOption === 'deposit') {
    payNow = Math.round((totalPrice * 0.3) / 1000) * 1000;
    methodText = "30% Oldindan to‘lov (Karta)";
  } else if (paymentOption === 'cash') {
    payNow = 0;
    methodText = "Joyida to‘lash (Salonda)";
  }

  document.getElementById('summaryPayMethod').textContent = methodText;
  document.getElementById('summaryPayNowPrice').textContent = paymentOption === 'cash' ? "0 so‘m (Salonda)" : formatUZS(payNow);
}

// -------------------- CARD & PHONE FORMATTING --------------------
function formatUzbekPhone(input) {
  let d = input.value.replace(/\D/g, '');
  if (!d.startsWith('998')) d = '998' + d.replace(/^998/, '');
  d = d.substring(0, 12);
  let out = '+998';
  if (d.length > 3) out += ' ' + d.substring(3, 5);
  if (d.length > 5) out += ' ' + d.substring(5, 8);
  if (d.length > 8) out += ' ' + d.substring(8, 10);
  if (d.length > 10) out += ' ' + d.substring(10, 12);
  input.value = out;
}

function formatPlainCardInput(input) {
  const raw = input.value.replace(/\D/g, '').substring(0, 16);
  input.value = raw.replace(/(.{4})/g, '$1 ').trim();
}

function formatPlainExpiryInput(input) {
  const raw = input.value.replace(/\D/g, '').substring(0, 4);
  input.value = raw.length >= 3 ? raw.slice(0, 2) + '/' + raw.slice(2) : raw;
}

function syncCardHolderName() {
  const v = document.getElementById('clientName').value.trim();
  document.getElementById('previewCardHolder').textContent = v ? v.toUpperCase() : 'AZIZBEK RAHMONOV';
}

function handleCardNumberInput(input) {
  const raw = input.value.replace(/\D/g, '').substring(0, 16);
  input.value = raw.replace(/(.{4})/g, '$1 ').trim();

  const cardEl = document.getElementById('virtualCardPreview');
  const badgeEl = document.getElementById('cardSystemBadge');
  const cvvWrap = document.getElementById('cvvFieldWrapper');

  cardEl.classList.remove('uzcard-theme', 'humo-theme', 'visa-theme');
  if (raw.startsWith('8600') || raw.startsWith('5614')) {
    cardEl.classList.add('uzcard-theme');
    badgeEl.textContent = 'UZCARD';
    cvvWrap.classList.add('opacity-40');
  } else if (raw.startsWith('9860')) {
    cardEl.classList.add('humo-theme');
    badgeEl.textContent = 'HUMO';
    cvvWrap.classList.add('opacity-40');
  } else if (raw.startsWith('4') || raw.startsWith('5')) {
    cardEl.classList.add('visa-theme');
    badgeEl.textContent = raw.startsWith('4') ? 'VISA' : 'MASTERCARD';
    cvvWrap.classList.remove('opacity-40');
  } else {
    badgeEl.textContent = 'UZCARD / HUMO';
    cvvWrap.classList.remove('opacity-40');
  }

  if (!raw) {
    document.getElementById('previewCardNumber').textContent = '8600 •••• •••• 0000';
  } else {
    const p = raw.padEnd(16, '•');
    document.getElementById('previewCardNumber').textContent = `${p.slice(0, 4)} ${p.slice(4, 8)} ${p.slice(8, 12)} ${p.slice(12, 16)}`;
  }
}

function handleCardExpiryInput(input) {
  formatPlainExpiryInput(input);
  document.getElementById('previewCardExpiry').textContent = input.value || '09/28';
}

function fillDemoCard() {
  const cIn = document.getElementById('cardNumberInput');
  const eIn = document.getElementById('cardExpiryInput');
  cIn.value = '8600 5210 9941 3308';
  eIn.value = '09/28';
  handleCardNumberInput(cIn);
  handleCardExpiryInput(eIn);
  showToast('Demo Uzcard kartasi kiritildi');
}

// -------------------- CHECKOUT, QR & SAVED BOOKINGS --------------------
function buildDeterministicQrSvg(seedStr) {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = ((hash << 5) - hash) + seedStr.charCodeAt(i);
    hash |= 0;
  }
  let cells = '';
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const isCorner = (r < 3 && c < 3) || (r < 3 && c > 3) || (r > 3 && c < 3);
      if (isCorner) continue;
      const bit = ((hash >> ((r * 7 + c) % 24)) ^ (r + c)) & 1;
      if (bit) cells += `<rect x="${4 + c * 4}" y="${4 + r * 4}" width="3.5" height="3.5" rx="0.5"/>`;
    }
  }
  return `
    <svg viewBox="0 0 36 36" class="w-full h-full fill-leather">
      <rect x="2" y="2" width="10" height="10" rx="1.5"/>
      <rect x="4" y="4" width="6" height="6" fill="#F5EFE6"/>
      <rect x="5.5" y="5.5" width="3" height="3"/>
      <rect x="24" y="2" width="10" height="10" rx="1.5"/>
      <rect x="26" y="4" width="6" height="6" fill="#F5EFE6"/>
      <rect x="27.5" y="5.5" width="3" height="3"/>
      <rect x="2" y="24" width="10" height="10" rx="1.5"/>
      <rect x="4" y="26" width="6" height="6" fill="#F5EFE6"/>
      <rect x="5.5" y="27.5" width="3" height="3"/>
      ${cells}
    </svg>
  `;
}

function initiateBookingSubmit() {
  const name = document.getElementById('clientName').value.trim();
  const phone = document.getElementById('clientPhone').value.trim();

  if (name.length < 3) {
    showToast('Iltimos, ism va familiyangizni kiriting', 'error');
    document.getElementById('clientName').focus();
    return;
  }
  if (phone.replace(/\D/g, '').length < 12) {
    showToast('Telefon raqamingizni to‘liq kiriting (+998 ...)', 'error');
    document.getElementById('clientPhone').focus();
    return;
  }

  const { hairObj, addons, totalPrice } = getCurrentSelectionTotals();
  const combinedNames = [hairObj.name, ...addons.map(a => a.name)].join(' + ');

  const barberSelect = document.getElementById('bookingBarberSelect');
  const barberObj = barbersData.find(b => b.id === barberSelect.value) || barbersData[0];

  let paidAmount = totalPrice;
  if (paymentOption === 'deposit') paidAmount = Math.round((totalPrice * 0.3) / 1000) * 1000;
  if (paymentOption === 'cash') paidAmount = 0;

  pendingBooking = {
    id: 'QU-' + Math.floor(10000 + Math.random() * 90000),
    ownerPhoneKey: activePhone || normalizePhoneKey(phone),
    clientName: name,
    clientPhone: phone,
    serviceName: combinedNames,
    barberName: barberObj.name,
    dateTime: `${selectedDateStr}, ${selectedTimeSlot}`,
    fullPrice: totalPrice,
    paidAmount,
    paymentOption
  };

  if (paymentOption === 'cash') {
    completeBooking(pendingBooking);
    return;
  }

  const cardRaw = document.getElementById('cardNumberInput').value.replace(/\D/g, '');
  const expRaw = document.getElementById('cardExpiryInput').value.trim();
  if (cardRaw.length < 16) {
    showToast('16 xonali karta raqamini kiriting (yoki "Demo" tugmasini bosing)', 'error');
    document.getElementById('cardNumberInput').focus();
    return;
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expRaw)) {
    showToast('Karta muddatini to‘g‘ri kiriting (MM/YY)', 'error');
    document.getElementById('cardExpiryInput').focus();
    return;
  }

  document.getElementById('smsAmountDisplay').textContent = formatUZS(paidAmount);
  document.getElementById('smsCodeInput').value = '1234';
  const smsModal = document.getElementById('smsModal');
  smsModal.classList.remove('hidden');
  smsModal.classList.add('flex');
}

function closeSmsModal() {
  const smsModal = document.getElementById('smsModal');
  smsModal.classList.add('hidden');
  smsModal.classList.remove('flex');
}

function confirmSmsPayment() {
  const code = document.getElementById('smsCodeInput').value.trim();
  if (code.length < 4) {
    showToast('SMS-kodni kiriting', 'error');
    return;
  }
  closeSmsModal();
  completeBooking(pendingBooking);
}

function completeBooking(booking) {
  savedBookings.unshift(booking);
  localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(savedBookings));

  // Award 5% VIP bonus if signed in
  const user = getCurrentUser();
  if (user) {
    const bonus = Math.round((booking.fullPrice * 0.05) / 500) * 500;
    user.bonusBalance = (user.bonusBalance || 0) + bonus;
    saveAccounts();
  }

  updateBookingCounts();
  renderTimeSlotsGrid();
  renderProfilePage();
  showReceiptModal(booking);
  showToast('Bron tasdiqlandi! Klub chiptasi tayyor.');
}

function showReceiptModal(booking) {
  document.getElementById('receiptId').textContent = '#' + booking.id;
  document.getElementById('receiptClient').textContent = booking.clientName;
  document.getElementById('receiptService').textContent = booking.serviceName;
  document.getElementById('receiptBarber').textContent = booking.barberName;
  document.getElementById('receiptDateTime').textContent = booking.dateTime;
  document.getElementById('receiptPaid').textContent = booking.paymentOption === 'cash'
    ? formatUZS(booking.fullPrice) + ' (Salonda)'
    : formatUZS(booking.paidAmount);
  document.getElementById('receiptQrContainer').innerHTML = buildDeterministicQrSvg(booking.id);

  const modal = document.getElementById('receiptModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeReceiptModal() {
  const modal = document.getElementById('receiptModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function getVisibleBookings() {
  if (!activePhone) return savedBookings;
  return savedBookings.filter(b => !b.ownerPhoneKey || b.ownerPhoneKey === activePhone);
}

function updateBookingCounts() {
  const cnt = getVisibleBookings().length;
  document.getElementById('navBookingCount').textContent = cnt;
  document.getElementById('mobileBookingCount').textContent = cnt;
  const statEl = document.getElementById('profileBookingsStat');
  if (statEl) statEl.textContent = `${cnt} ta`;
}

function renderMyBookingsPage() {
  const container = document.getElementById('myBookingsContainer');
  if (!container) return;
  const list = getVisibleBookings();

  if (list.length === 0) {
    container.innerHTML = `
      <div class="club-card rounded-3xl p-12 text-center space-y-4">
        <div class="w-16 h-16 rounded-2xl bg-leather border border-accent-dim text-accent flex items-center justify-center mx-auto text-2xl">
          <i class="fa-solid fa-scissors"></i>
        </div>
        <h3 class="font-serif text-2xl font-bold text-parchment">Hozircha faol bronlaringiz yo‘q</h3>
        <p class="text-sm text-stone-400 max-w-md mx-auto">56 ta haqiqiy soch turmagi va SPA xizmatlarimizdan o‘zingizga mosini tanlab joyingizni band qiling.</p>
        <button type="button" onclick="navigateTo('hairstyles')" class="scissor-btn px-6 py-3.5 rounded-xl font-bold text-sm inline-flex items-center gap-2">
          <i class="fa-solid fa-scissors"></i>
          <span>56 ta soch turmagini ko‘rish</span>
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = list.map(b => `
    <div class="club-card border-2 border-accent-dim rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
      <div class="flex items-start gap-4">
        <div class="wax-seal w-12 h-12 rounded-full text-parchment flex items-center justify-center shrink-0 mt-1">
          <i class="fa-solid fa-scissors"></i>
        </div>
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="font-mono text-xs font-bold text-accent">#${b.id}</span>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${b.paymentOption === 'cash' ? 'bg-accent-soft text-accent-light' : 'bg-emerald-500/20 text-emerald-400'}">
              ${b.paymentOption === 'cash' ? 'Salonda to‘lov' : (b.paymentOption === 'deposit' ? '30% Oldindan to‘langan' : '100% Karta orqali to‘langan')}
            </span>
          </div>
          <h3 class="font-serif text-lg sm:text-xl font-bold text-parchment">${b.serviceName}</h3>
          <p class="text-xs sm:text-sm text-stone-300">
            <i class="fa-solid fa-user-tie text-accent mr-1.5"></i>Usta: <strong>${b.barberName}</strong> &nbsp;•&nbsp;
            <i class="fa-regular fa-calendar text-accent mr-1.5"></i>${b.dateTime}
          </p>
          <p class="text-xs text-stone-400">
            Mijoz: ${b.clientName} (${b.clientPhone}) • Umumiy narx: <strong class="text-accent">${formatUZS(b.fullPrice)}</strong>
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2.5 self-end md:self-center">
        <button type="button" onclick="reopenBookingReceipt('${b.id}')" class="px-4 py-2.5 rounded-xl bg-leather border border-accent-dim hover:border-accent text-parchment text-xs font-bold transition">
          <i class="fa-solid fa-qrcode text-accent mr-1.5"></i>QR Chipta
        </button>
        <button type="button" onclick="deleteSavedBooking('${b.id}')" class="px-4 py-2.5 rounded-xl bg-crimson/15 hover:bg-crimson/30 border border-crimson/40 text-crimson text-xs font-bold transition">
          <i class="fa-solid fa-trash-can mr-1.5"></i>Bekor qilish
        </button>
      </div>
    </div>
  `).join('');
}

function reopenBookingReceipt(bookingId) {
  const b = savedBookings.find(x => x.id === bookingId);
  if (b) showReceiptModal(b);
}

function deleteSavedBooking(bookingId) {
  const idx = savedBookings.findIndex(x => x.id === bookingId);
  if (idx === -1) return;
  const item = savedBookings.splice(idx, 1)[0];
  localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(savedBookings));
  updateBookingCounts();
  renderTimeSlotsGrid();
  renderMyBookingsPage();
  if (item) showToast(`#${item.id} raqamli bron bekor qilindi`);
}

// -------------------- PROFILE & SETTINGS PAGE --------------------
function renderProfilePage() {
  const guestView = document.getElementById('profileGuestView');
  const memberView = document.getElementById('profileMemberView');
  if (!guestView || !memberView) return;

  const user = getCurrentUser();
  if (!user) {
    guestView.classList.remove('hidden');
    memberView.classList.add('hidden');
    return;
  }

  guestView.classList.add('hidden');
  memberView.classList.remove('hidden');

  document.getElementById('profileAvatarCircle').textContent = getInitials(user.name);
  document.getElementById('profileFullName').textContent = user.name;
  document.getElementById('profilePhoneDisplay').textContent = user.phone;
  document.getElementById('profileMemberId').textContent = '#' + (user.memberId || 'QU-VIP-1001');
  document.getElementById('profileBonusBalance').textContent = formatUZS(user.bonusBalance || 0);
  document.getElementById('profileFaceLabel').textContent = user.faceShape || 'Oval';
  document.getElementById('profileHairTypeLabel').textContent = user.hairType || 'Tekis va qalin';

  const visibleCount = getVisibleBookings().length;
  document.getElementById('profileBookingsStat').textContent = `${visibleCount} ta`;
  const tierBadge = document.getElementById('profileTierBadge');
  if (visibleCount >= 3) {
    tierBadge.innerHTML = '<i class="fa-solid fa-crown"></i> Platinum Klub A’zosi';
  } else {
    tierBadge.innerHTML = '<i class="fa-solid fa-crown"></i> VIP Klub A’zosi';
  }

  // Populate Personal Info inputs
  document.getElementById('profInputName').value = user.name || '';
  document.getElementById('profInputPhone').value = user.phone || '';
  document.getElementById('profInputBirthdate').value = user.birthdate || '';
  document.getElementById('profInputBarber').value = user.preferredBarber || 'jasur';
  document.getElementById('profInputFace').value = user.faceShape || 'Oval';
  document.getElementById('profInputHairType').value = user.hairType || 'Tekis va qalin';

  // Populate Settings toggles
  const s = user.settings || {};
  document.getElementById('setSmsRemind').checked = s.smsRemind !== false;
  document.getElementById('setTgNotify').checked = s.tgNotify !== false;
  document.getElementById('setAutoFill').checked = s.autoFill !== false;
  document.getElementById('setPromoAlerts').checked = !!s.promoAlerts;

  // Populate Saved Card Box
  const cardBox = document.getElementById('savedCardStatusBox');
  if (user.savedCard) {
    const clean = user.savedCard.number.replace(/\s/g, '');
    const masked = `${clean.slice(0, 4)} •••• •••• ${clean.slice(-4)}`;
    cardBox.innerHTML = `
      <div class="flex items-center justify-between gap-3">
        <div>
          <span class="text-[10px] uppercase tracking-wider text-emerald-400 font-bold block">Faol karta</span>
          <strong class="font-mono text-sm text-parchment">${masked}</strong>
          <span class="text-stone-400 ml-2 font-mono">${user.savedCard.expiry}</span>
        </div>
        <button type="button" onclick="removeSavedCard()" class="px-3 py-1.5 rounded-lg bg-crimson/15 text-crimson hover:bg-crimson/25 text-[11px] font-bold">
          O‘chirish
        </button>
      </div>
    `;
  } else {
    cardBox.textContent = 'Hozircha saqlangan karta yo‘q.';
  }

  renderProfileFavorites();
  updateFavoriteCounters();
}

function switchProfileTab(tabName) {
  ['info', 'favorites', 'settings'].forEach(t => {
    const panel = document.getElementById(`profilePanel-${t}`);
    const btn = document.querySelector(`#profileTabsBar .comb-tab[data-ptab="${t}"]`);
    if (t === tabName) {
      panel.classList.remove('hidden');
      btn.classList.add('active', 'text-parchment');
      btn.classList.remove('text-stone-300');
    } else {
      panel.classList.add('hidden');
      btn.classList.remove('active', 'text-parchment');
      btn.classList.add('text-stone-300');
    }
  });
}

function renderProfileFavorites() {
  const grid = document.getElementById('profileFavoritesGrid');
  if (!grid) return;
  const favIds = getUserFavoritesSet();
  const items = hairstylesData.filter(h => favIds.has(h.id));

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full club-card rounded-3xl p-10 text-center space-y-3">
        <i class="fa-regular fa-heart text-3xl text-crimson"></i>
        <h3 class="font-serif text-xl font-bold text-parchment">Sevimli turmaklar ro‘yxati bo‘sh</h3>
        <p class="text-xs text-stone-400 max-w-md mx-auto">56 ta soch turmagidan yoqqanlariga yurakcha tugmasini bosing — ular shu yerda saqlanadi.</p>
        <button type="button" onclick="navigateTo('hairstyles')" class="scissor-btn px-5 py-3 rounded-xl font-bold text-xs inline-flex items-center gap-2">
          <i class="fa-solid fa-scissors"></i> Turmaklarni ko‘rish
        </button>
      </div>
    `;
    return;
  }

  grid.innerHTML = items.map(item => `
    <div class="club-card rounded-3xl overflow-hidden flex flex-col justify-between">
      <div>
        <div class="relative aspect-[4/3.6] bg-leather overflow-hidden">
          <img src="${item.angles.front.img}" alt="${item.name}" class="w-full h-full object-cover object-top" />
          <span class="absolute top-3 left-3 px-2.5 py-1 rounded-xl bg-accent text-leather text-[11px] font-extrabold">#${item.number}</span>
          <button type="button" onclick="toggleFavorite('${item.id}')" class="absolute top-3 right-3 w-8 h-8 rounded-xl bg-leather/85 text-crimson flex items-center justify-center" title="Olib tashlash">
            <i class="fa-solid fa-heart text-xs"></i>
          </button>
        </div>
        <div class="p-4">
          <span class="text-[10px] font-bold uppercase text-accent">${item.categoryLabel}</span>
          <h4 class="font-serif text-base font-bold text-parchment mt-0.5">${item.name}</h4>
          <span class="text-xs text-stone-400">${formatUZS(item.price)} • ${item.duration}</span>
        </div>
      </div>
      <div class="px-4 pb-4 flex gap-2">
        <button type="button" onclick="openHairstyleModal('${item.id}')" class="px-3 py-2.5 rounded-xl bg-leather border border-accent-dim text-parchment text-xs font-bold hover:border-accent">
          3 Rakurs
        </button>
        <button type="button" onclick="chooseHairstyleAndGoBooking('${item.id}')" class="flex-1 scissor-btn py-2.5 rounded-xl font-bold text-xs">
          Tanlash
        </button>
      </div>
    </div>
  `).join('');
}

function saveProfileInfo() {
  const user = getCurrentUser();
  if (!user) return;
  const newName = document.getElementById('profInputName').value.trim();
  const newPhone = document.getElementById('profInputPhone').value.trim();
  const newKey = normalizePhoneKey(newPhone);

  if (newName.length < 2) {
    showToast('Ism kamida 2 ta harf bo‘lishi kerak', 'error');
    return;
  }
  if (newKey.length < 12) {
    showToast('Telefon raqamini to‘liq kiriting', 'error');
    return;
  }

  user.name = newName;
  user.birthdate = document.getElementById('profInputBirthdate').value;
  user.preferredBarber = document.getElementById('profInputBarber').value;
  user.faceShape = document.getElementById('profInputFace').value;
  user.hairType = document.getElementById('profInputHairType').value;

  if (newKey !== activePhone) {
    delete accountsMap[activePhone];
    user.phone = newPhone;
    user.phoneKey = newKey;
    accountsMap[newKey] = user;
    activePhone = newKey;
    localStorage.setItem(STORAGE_KEYS.activePhone, activePhone);
  }

  saveAccounts();
  syncAuthUI();
  showToast('Shaxsiy ma’lumotlaringiz saqlandi!');
}

function saveProfileSettings() {
  const user = getCurrentUser();
  if (!user) return;
  user.settings = user.settings || {};
  user.settings.smsRemind = document.getElementById('setSmsRemind').checked;
  user.settings.tgNotify = document.getElementById('setTgNotify').checked;
  user.settings.autoFill = document.getElementById('setAutoFill').checked;
  user.settings.promoAlerts = document.getElementById('setPromoAlerts').checked;
  saveAccounts();
  autofillBookingFromProfile();
  showToast('Sozlamalar saqlandi');
}

function saveProfileCard() {
  const user = getCurrentUser();
  if (!user) return;
  const num = document.getElementById('profCardNumber').value.trim();
  const exp = document.getElementById('profCardExpiry').value.trim();
  if (num.replace(/\D/g, '').length < 16) {
    showToast('16 raqamli karta raqamini kiriting', 'error');
    return;
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) {
    showToast('Muddatni MM/YY formatida kiriting', 'error');
    return;
  }
  user.savedCard = { number: num, expiry: exp };
  saveAccounts();
  document.getElementById('profCardNumber').value = '';
  document.getElementById('profCardExpiry').value = '';
  renderProfilePage();
  autofillBookingFromProfile();
  showToast('Karta muvaffaqiyatli saqlandi!');
}

function removeSavedCard() {
  const user = getCurrentUser();
  if (!user) return;
  user.savedCard = null;
  saveAccounts();
  renderProfilePage();
  autofillBookingFromProfile();
  showToast('Saqlangan karta o‘chirildi');
}

function applyProfileFaceMatch() {
  const user = getCurrentUser();
  const face = user?.faceShape || 'Oval';
  currentFaceFilter = face;
  const faceEl = document.getElementById('hairFaceFilter');
  if (faceEl) faceEl.value = face;
  currentHairPage = 1;
  renderHairstylesGrid();
  navigateTo('hairstyles');
  showToast(`${face} yuz shakliga mos turmaklar saralandi!`);
}

function logoutAccount() {
  activePhone = '';
  localStorage.removeItem(STORAGE_KEYS.activePhone);
  localStorage.removeItem(STORAGE_KEYS.guestSkipped);
  syncAuthUI();
  openAuthGate('login');
  showToast('Akauntdan chiqdingiz');
}

function deleteCurrentAccount() {
  const user = getCurrentUser();
  if (!user) return;
  if (!confirm(`"${user.name}" akauntini va barcha profil ma’lumotlarini o‘chirishni tasdiqlaysizmi?`)) return;
  delete accountsMap[activePhone];
  saveAccounts();
  activePhone = '';
  localStorage.removeItem(STORAGE_KEYS.activePhone);
  syncAuthUI();
  openAuthGate('register');
  showToast('Akaunt o‘chirildi');
}

// -------------------- KEYBOARD ESCAPE FOR MODALS --------------------
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeHairstyleModal();
    closeSmsModal();
    closeReceiptModal();
  }
});

// -------------------- BOOTSTRAP APP --------------------
window.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.theme) || 'brass';
  applyTheme(savedTheme);

  initBookingPageControls();
  renderHomeFeatured();
  renderHomeReviews();
  renderHairstylesGrid();
  renderServicesMenu();
  renderBarbersPage();
  updateBookingCounts();
  syncAuthUI();

  // First-entry Auth Gate check
  const guestSkipped = localStorage.getItem(STORAGE_KEYS.guestSkipped) === '1';
  if (!getCurrentUser() && !guestSkipped) {
    openAuthGate('register');
  }

  const initialPage = window.location.hash.replace('#', '') || 'home';
  navigateTo(initialPage, false);
});
