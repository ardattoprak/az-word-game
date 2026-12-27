/* =============================================================================
   AlphaWord — landing page behaviour.
   Plain JavaScript: no libraries, no build step, no requests to other sites.

   Parts, in page order:
     1. Texts      Turkish twins of the English texts in index.html, and the
                   texts only this file shows (demo messages)
     2. Language   EN/TR switch: texts, screenshots, numbers
     3. Page       A→Z scroll progress, reveals, counters, tilt
     4. Hero       the helix of 26 letters around the phone
     5. Sections   clue marquee, the scrolling story, power-up cards, board
     6. Demo       the playable A–H run; its rules mirror the app's
                   GameEngine.swift, so a change there belongs here too
     7. Confetti
   ========================================================================== */
(() => {
'use strict';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
// People who asked their system for less motion get a still page.
const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Hover effects only make sense with a mouse or trackpad.
const MOUSE = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ── 1. Texts ──────────────────────────────────────────────────────────────
   English lives in index.html (it is read from the page at start-up, so it
   is written once). Every data-i18n key there needs a line in TR below.
   Terms follow the app's Turkish: İpucu, Pas, Dondur, jeton, seri, kombo,
   tanım. Clues and answers stay English, as they do in the app for now. */
const TR = {
  'nav.play': 'Oynanış', 'nav.powerups': 'Jokerler', 'nav.demo': 'Demo',
  'nav.compete': 'Sıralama', 'nav.build': 'Nasıl yapıldı', 'nav.cta': 'Demoyu oyna',

  'hero.eyebrow': 'iPhone için A’dan Z’ye kelime oyunu',
  'hero.l1': '26 harf.', 'hero.l2': '4 dakika.', 'hero.l3': 'Başla.',
  'hero.lede': 'AlphaWord alfabenin her harfi için sana bir tanım verir. Kelimeyi yaz, kombonu koru ve süre dolmadan günün sıralamasında yüksel.',
  'hero.cta': 'Demoyu oyna', 'soon': 'Yakında App Store’da',
  'hero.f1': 'Ücretsiz', 'hero.f2': 'Üyelik yok', 'hero.f3': 'English ve Türkçe',
  'hero.rank': 'Bugün dünyada 7.',

  'play.kicker': 'Nasıl oynanır',
  'play.title': 'Bir tanım. Bir kelime.<br>Sıradaki harf.',
  'play.s1.t': 'Tanımı oku',
  'play.s1.p': 'Her harf kısa bir tanımla gelir. Cevap o harfle başlar; Z’ye kadar önünde 26 kelime var.',
  'play.s2.t': 'Kelimeyi yaz',
  'play.s2.p': 'Her doğru cevap 250 XP. Art arda bildikçe her kelime kombo bonusunu büyütür.',
  'play.s3.t': 'Her kelimede iki hak',
  'play.s3.p': 'İlk yanlışta bir hakkın daha var. Uzun bir kelimede tek harflik yazım hatası sayılmaz bile.',
  'play.s4.t': 'Süreyle yarış',
  'play.s4.p': 'Bütün alfabe için dört dakika. Süre dolunca kısa bir video 30 saniye daha kazandırır; oyun başına bir kez.',

  'pu.kicker': 'Jokerler',
  'pu.title': 'Bir kelimede takıldın mı?<br>Üç çıkış yolun var.',
  'pu.hint.t': 'İpucu',
  'pu.hint.p': 'Önce kelimenin şekli, sonra harfleri, birer birer. Uzun kelimelerde daha çok ipucu var.',
  'pu.hint.c': 'İpucu başına 10 jeton',
  'pu.skip.clue': 'The line where the sky appears to meet the ground.',
  'pu.skip.label': 'DOĞRU CEVAP',
  'pu.skip.t': 'Pas',
  'pu.skip.p': 'Sonraki harfe geç, kombon bozulmasın. Kelimenin ne olduğunu yine de görürsün.',
  'pu.skip.c': '2 ücretsiz, sonra 30 jeton',
  'pu.freeze.t': 'Dondur',
  'pu.freeze.p': 'Süreyi 30 saniye durdur ve rahatça düşün. Oyun başına iki kez.',
  'pu.freeze.c': '50 jeton',

  'demo.kicker': 'Burada dene',
  'demo.title': 'Sekiz harf.<br>75 saniye.',
  'demo.lede': 'Uygulamadaki kuralların A’dan H’ye kısaltılmış hâli: her kelimede iki hak, art arda bilince kombo ve jokerlerin üçü de.',
  'demo.t1': 'Oyunun 500 kelimelik havuzundan gerçek tanımlar',
  'demo.t2': 'Kelime başına 250 XP, kombonun her adımı için 10 XP daha',
  'demo.t3': 'Kelimeler ve tanımlar şimdilik İngilizce',
  'demo.run': 'OYUN', 'demo.ph': 'Cevabını yaz…',
  'demo.hint': 'İpucu', 'demo.skip': 'Pas', 'demo.freeze': 'Dondur',
  'demo.foot': 'Her kelimede iki hak · Pas komboyu bozmaz',
  'demo.ready': 'Hazır mısın?',
  'demo.readyp': 'Süre, başlat’a bastığında işlemeye başlar.',
  'demo.start': 'Oyunu başlat',
  'demo.soon': 'A’dan Z’ye tam oyun yakında App Store’da.',

  'co.kicker': 'Yarış',
  'co.title': 'Her gün<br>yeni bir sıralama.',
  'co.lede': 'Yalnızca günün en iyi oyunun sayılır; tek bir iyi oyun yeter. Puanlar eşitse hızlı bitiren üstte.',
  'co.global': 'Dünya', 'co.country': 'Ülke', 'co.friends': 'Arkadaşlar',
  'co.note': 'Örnek sıralama; oyuncular gerçek değil',

  'kg.kicker': 'Devam et',
  'kg.title': 'Yarın yine gel.<br>Serin seni bekler.',
  'kg.streak.t': 'Günlük seri',
  'kg.streak.p': 'Günde bir oyun seriyi korur. Ana ekrandaki kart günün sıfırlanmasına kadar geri sayar.',
  'kg.level.t': 'Seviyeler',
  'kg.level.p': 'Her kelime XP kazandırır. Her seviye jeton verir.',
  'kg.coins.t': 'Günlük ödül',
  'kg.coins.p': 'Sırf geldiğin için jeton. İstersen kısa bir video izleyip ikiye katla.',
  'kg.friends.t': 'Arkadaşlar',
  'kg.friends.p': 'Kullanıcı adıyla ekle, bugün kim önde gör.',
  'kg.lang.t': 'Senin dilini konuşur',
  'kg.lang.p': 'English ya da Türkçe. Telefonunun dilini izler, profil ekranından anında değişir. Yeni diller yolda.',
  'kg.lang.try': 'Dene: bu sayfa ve üzerindeki bütün ekranlar da değişir.',
  'kg.lang.auto': 'Otomatik', 'kg.lang.autos': 'Tarayıcının dili',
  'kg.nosign.t': 'Üyelik yok',
  'kg.nosign.p': 'Bir kullanıcı adı seç ve oyna. Hesabını istediğin zaman Apple ile yedekle.',

  'b.kicker': 'Nasıl yapıldı',
  'b.title': 'Küçük bir oyun,<br>gerçek bir ürün gibi yapıldı.',
  'b.st1': 'her oyunda harf', 'b.st2': 'kelime, her birinin kendi tanımı var',
  'b.st3': 'otomatik test', 'b.st4': 'dil; devamı gelecek',
  'b.c1.t': 'Yerel, iOS 17 ve üzeri',
  'b.c1.p': 'iPhone SE’den Pro Max’e uyum sağlayan tek bir SwiftUI kod tabanı.',
  'b.c2.t': 'Uygulamanın uyduramayacağı puanlar',
  'b.c2.p': 'Satır düzeyinde güvenlik var ve sonuçlar sunucu fonksiyonlarından geçer. Uygulama puanı doğrudan yazamaz.',
  'b.c3.t': 'İki kez doğrulanan satın alma',
  'b.c3.p': 'Her satın alma sunucuda Apple’ın imzasıyla doğrulanır ve tam bir kez teslim edilir.',
  'b.c4.t': 'Önce soran reklamlar',
  'b.c4.p': 'Yasanın istediği yerde bir izin ekranı ve Apple’ın takip izni sorusu. Seçim sonradan profilden değiştirilebilir.',
  'b.c5.t': 'Formsuz hesap',
  'b.c5.p': 'İlk açılışta anonim hesap, isteğe bağlı Apple yedeği ve uygulamanın içinden hesap silme.',
  'b.c6.t': 'Tünelde de oynanır',
  'b.c6.p': 'Bağlantı yokken bir oyun oynanabilir. Sonucu telefonda saklanır, sonra gönderilir.',
  'b.c7.t': 'Çevrilmek için yapıldı',
  'b.c7.p': 'Yeni bir dil eklemek bir satır ve bir sütun. Tek bir metnin çevirisi eksikse bir test hata verir.',
  'b.c8.t': 'Her derlemeden önce test',
  'b.c8.p': 'Oyun kuralları, puanlama, satın alma ve diller 238 otomatik testle denetleniyor.',
  'b.by': 'Tasarım ve geliştirme:',

  'f.title': 'Süre hazır.<br>Sen hazır olunca başlar.',
  'f.fine': 'AlphaWord ücretsizdir. Reklam gösterir ve isteğe bağlı uygulama içi satın almalar sunar.',

  's.kicker': 'Destek', 's.title': 'Yardım mı lazım?',
  's.lede': 'E-posta:',
  's.lede2': '. Kullanıcı adını ve ne olduğunu yaz; ekran görüntüsü işimizi kolaylaştırır.',
  's.q1': 'İlerlememi yeni telefona nasıl taşırım?',
  's.a1': 'Profil → Hesabı Yedekle’ye gir ve Apple ile giriş yap. Yeni telefonda aynı seçeneği kullanınca hesabın, jetonların ve ilerlemen geri gelir.',
  's.q2': 'Bir şey satın aldım ama gelmedi.',
  's.a2': 'Jeton Mağazası’nı aç ve Satın Alımları Geri Yükle’ye dokun. Jetonlar oyun sunucuya ulaşır ulaşmaz teslim edilir; önce bağlantını kontrol et. Yine gelmediyse kullanıcı adınla bize e-posta yaz.',
  's.q3': 'Reklamları Kaldır neyi kaldırır?',
  's.a3': 'Oyunlar arasında çıkan reklamları. Ödül için kendi isteğinle izlediğin videolar yerinde kalır.',
  's.q4': 'İnternet olmadan oynayabilir miyim?',
  's.a4': 'Çevrimdışı bir oyun oynayabilirsin. Sonucu telefonunda saklanır ve yeniden çevrimiçi olduğunda gönderilir; sonra yine oynayabilirsin.',
  's.q5': 'Reklam gizlilik seçimimi nasıl değiştiririm?',
  's.a5': 'Geçerli olduğu yerlerde Profil → Gizlilik Ayarları’na gir. Takip iznini iOS Ayarlar uygulamasında Gizlilik ve Güvenlik → Takip altından da verebilir ya da kaldırabilirsin.',
  's.q6': 'Hesabımı nasıl silerim?',
  's.a6': 'Profil → Hesabı Sil’e gir ya da herhangi bir adresten bize e-posta yazıp kullanıcı adını söyle. Silinen hesap geri getirilemez.',

  'a.sections': 'Bölümler', 'a.language': 'Dil', 'a.legal': 'Yasal',
  'a.answer': 'Cevabın', 'a.submit': 'Gönder',

  'ft.privacy': 'Gizlilik Politikası', 'ft.support': 'Destek',
  'ft.tm': 'App Store, Apple Inc.’in ticari markasıdır.',
};

// Texts that only this file shows. Wording is the app's own (GameplayCopy).
const EXTRA = {
  en: {
    'title': 'AlphaWord — A to Z word game for iPhone',
    'praise': ['Correct!', 'Nice!', 'Great!', 'Awesome!', 'On fire!', 'On fire!', 'Unstoppable!', 'Unstoppable!'],
    'd.miss': 'Not quite — 1 try left', 'd.almost': 'Almost! Check the spelling',
    'd.last': 'Last try…', 'd.answer': 'THE ANSWER WAS',
    'd.nocoins': 'Not enough coins', 'd.nohints': 'No more hints for this word',
    'd.nofreeze': 'No freezes left this run', 'd.isfrozen': 'Timer is already frozen',
    'd.froze': 'Timer frozen for {n}s', 'd.left': '{n} left', 'd.nomore': 'No more',
    'd.free': '{n} free', 'd.none': 'None left', 'd.plus1': '+1 Letter',
    'd.letters': '{n} letters', 'd.sec': '{n}s',
    'd.over': 'Run Ended', 'd.timeup': 'Time’s up!', 'd.again': 'Play again',
    'd.sum': '{n} of {m} words · best combo ×{c}',
    'you': 'you',
  },
  tr: {
    'title': 'AlphaWord — iPhone için A’dan Z’ye kelime oyunu',
    'praise': ['Doğru!', 'Güzel!', 'Harika!', 'Müthiş!', 'Alev aldın!', 'Alev aldın!', 'Durdurulamıyorsun!', 'Durdurulamıyorsun!'],
    'd.miss': 'Olmadı — 1 hakkın kaldı', 'd.almost': 'Çok yakın! Yazımı kontrol et',
    'd.last': 'Son hakkın…', 'd.answer': 'DOĞRU CEVAP',
    'd.nocoins': 'Yeterli jeton yok', 'd.nohints': 'Bu kelimede ipucu kalmadı',
    'd.nofreeze': 'Dondurma hakkın kalmadı', 'd.isfrozen': 'Süre zaten donduruldu',
    'd.froze': 'Süre {n} sn donduruldu', 'd.left': '{n} kaldı', 'd.nomore': 'Bitti',
    'd.free': '{n} ücretsiz', 'd.none': 'Kalmadı', 'd.plus1': '+1 Harf',
    'd.letters': '{n} harf', 'd.sec': '{n} sn',
    'd.over': 'Oyun Bitti', 'd.timeup': 'Süre doldu!', 'd.again': 'Tekrar Oyna',
    'd.sum': '{m} kelimeden {n} doğru · en iyi kombo ×{c}',
    'you': 'sen',
  },
};

/* ── 2. Language ───────────────────────────────────────────────────────────
   Default: the browser's language (Turkish → Turkish, anything else →
   English), the same rule the app uses for the phone's language. A choice
   made with the switch is remembered on this device. */
const EN = {};                     // filled from the page, key → HTML
$$('[data-i18n]').forEach(el => { EN[el.dataset.i18n] ??= el.innerHTML; });
$$('[data-i18n-ph]').forEach(el => { EN[el.dataset.i18nPh] ??= el.placeholder; });
$$('[data-i18n-label]').forEach(el => { EN[el.dataset.i18nLabel] ??= el.getAttribute('aria-label'); });

let lang = 'en';
let choice = 'auto';               // what was picked: 'auto', 'en' or 'tr'
/** Text for `key` in the current language; {n}-style gaps filled from `vars`. */
let tables = null;                 // built on first use: EN is complete by then
function t(key, vars) {
  tables ??= { en: { ...EN, ...EXTRA.en }, tr: { ...EN, ...EXTRA.en, ...TR, ...EXTRA.tr } };
  let text = tables[lang][key] ?? key;
  if (vars && typeof text === 'string') {
    for (const [name, value] of Object.entries(vars)) text = text.replace(`{${name}}`, value);
  }
  return text;
}
/** 12450 → "12,450" in English, "12.450" in Turkish. */
const fmt = n => n.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US');

// Parts that draw their own texts register here and are redrawn on a switch.
const redraw = [];

const browserLang = () => ((navigator.language || 'en').toLowerCase().startsWith('tr') ? 'tr' : 'en');

/** Pick 'auto' (follow the browser), 'en' or 'tr' and remember it. */
function choose(next) {
  choice = next;
  try {
    if (next === 'auto') localStorage.removeItem('aw-lang');
    else localStorage.setItem('aw-lang', next);
  } catch { /* private mode: the choice lasts for this visit */ }
  setLang(next === 'auto' ? browserLang() : next);
}

function setLang(next) {
  lang = next === 'tr' ? 'tr' : 'en';
  document.documentElement.lang = lang;
  document.title = t('title');
  $$('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  $$('[data-i18n-label]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nLabel)); });
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  $$('[data-pick]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pick === choice)));
  // Every screenshot exists once per language under the same file name.
  $$('img[data-shot]').forEach(img => { img.src = `assets/img/${lang}/${img.dataset.shot}.jpg`; });
  redraw.forEach(fn => fn());
}
$$('[data-lang]').forEach(b => b.addEventListener('click', () => choose(b.dataset.lang)));
$$('[data-pick]').forEach(b => b.addEventListener('click', () => choose(b.dataset.pick)));

/* ── 3. Page ───────────────────────────────────────────────────────────── */

// A→Z strip in the navigation: how far down the page you are, shown the way
// the game shows a run.
const azSpans = LETTERS.map(letter => {
  const s = document.createElement('span');
  s.textContent = letter;
  $('#az').appendChild(s);
  return s;
});
let azAt = -1;
function paintProgress() {
  const room = document.documentElement.scrollHeight - innerHeight;
  const at = Math.min(25, Math.floor((room > 0 ? scrollY / room : 0) * 26));
  if (at === azAt) return;
  azAt = at;
  azSpans.forEach((s, i) => {
    s.classList.toggle('done', i < at);
    s.classList.toggle('cur', i === at);
  });
}
addEventListener('scroll', paintProgress, { passive: true });
addEventListener('resize', paintProgress);
paintProgress();

/** Run `enter` when `el` scrolls into view and `leave` when it goes out. */
function watch(el, enter, leave, options = { threshold: 0.2 }) {
  new IntersectionObserver(entries => {
    for (const e of entries) (e.isIntersecting ? enter : leave)?.(e.target);
  }, options).observe(el);
}

// Things that slide up into view, once.
const revealer = new IntersectionObserver((entries, io) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }
}, { threshold: 0.18 });
$$('.reveal').forEach(el => revealer.observe(el));

// Numbers that count up the first time they are seen.
const counter = new IntersectionObserver((entries, io) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    io.unobserve(e.target);
    const el = e.target, to = Number(el.dataset.to);
    if (STILL) { el.textContent = to; continue; }
    const t0 = performance.now();
    (function step(now) {
      const k = Math.min(1, (now - t0) / 1400);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));   // ease-out
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
}, { threshold: 0.6 });
$$('.count').forEach(el => counter.observe(el));

if (MOUSE && !STILL) {
  // Cards lean a few degrees towards the pointer.
  $$('.tilt').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`);
      card.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 9}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--rx', '0deg');
    });
  });
  // The main buttons follow the pointer a little.
  $$('.magnet').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      btn.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.22}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.translate = ''; });
  });
}

/* ── 4. Hero ───────────────────────────────────────────────────────────────
   26 letter tiles wind around the phone in a helix, A at the top and Z at
   the bottom. There is no real 3D: each tile gets a size, an opacity and a
   layer (behind or in front of the phone) from where it is on its circle.
   Meanwhile the tiles are "answered" one by one, like a run. */
(() => {
  const stage = $('#stage'), orbit = $('#orbit'), hero = $('.hero');
  const phone = $('#heroPhone'), spot = $('#spot'), chips = $$('.chip', stage);
  const tiles = LETTERS.map(letter => {
    const el = document.createElement('span');
    el.className = 'ot';
    el.textContent = letter;
    orbit.appendChild(el);
    return el;
  });

  const TURNS = 2.25;                           // times the helix winds round
  const STEP = (Math.PI * 2 * TURNS) / 26;      // angle between two letters
  let radius = 0, height = 0;
  function measure() {
    const r = stage.getBoundingClientRect();
    radius = Math.min(r.width * 0.44, 310);
    height = r.height * 0.84;
  }

  let angle = 0.6, speed = 0.3, wanted = 0.3, last = 0, current = -1;
  function place() {
    for (let i = 0; i < 26; i++) {
      const a = angle + i * STEP;
      const depth = Math.sin(a);                // 1 nearest, −1 farthest
      const x = Math.cos(a) * radius;
      const y = (i / 25 - 0.5) * height + depth * 10;
      const el = tiles[i];
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(0.62 + 0.26 * (depth + 1)).toFixed(3)})`;
      el.style.opacity = i === current ? 1 : (0.26 + 0.37 * (depth + 1)).toFixed(2);
      el.style.zIndex = depth > 0 ? 3 : 1;      // the phone sits on layer 2
    }
  }
  let visible = true, running = false;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    speed += (wanted - speed) * 0.04;           // ease towards the pointer's wish
    angle += speed * dt;
    place();
    running = visible;
    if (running) requestAnimationFrame(frame);
  }
  measure();
  place();
  addEventListener('resize', () => { measure(); place(); });

  // The pretend run: the current tile lights up, then turns green (or red).
  const MISSED = new Set([9, 20]);              // J and U, so it is not too perfect
  function answer() {
    if (current >= 0) {
      tiles[current].classList.remove('cur');
      tiles[current].classList.add(MISSED.has(current) ? 'bad' : 'ok');
    }
    current += 1;
    if (current < 26) {
      tiles[current].classList.add('cur');
      setTimeout(answer, 520);
    } else {
      setTimeout(() => {
        tiles.forEach(el => { el.className = 'ot'; });
        current = -1;
        answer();
      }, 2600);
    }
  }

  if (STILL) {
    // A still picture of a run in progress.
    tiles.forEach((el, i) => { if (i < 7) el.classList.add('ok'); });
    tiles[7].classList.add('cur');
    current = 7;
    place();
    return;
  }
  answer();
  watch(hero, () => {
    visible = true;
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  }, () => { visible = false; }, { threshold: 0 });

  if (MOUSE) {
    // The pointer tilts the phone, moves the glow and steers the helix:
    // right of centre it spins one way, left of centre the other.
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      phone.style.setProperty('--ry', `${-9 + nx * 18}deg`);
      phone.style.setProperty('--rx', `${5 - ny * 12}deg`);
      spot.style.setProperty('--x', `${(nx + 0.5) * 100}%`);
      spot.style.setProperty('--y', `${(ny + 0.5) * 100}%`);
      chips.forEach(chip => {
        const d = Number(chip.dataset.depth);
        chip.style.setProperty('--px', `${-nx * d}px`);
        chip.style.setProperty('--py', `${-ny * d}px`);
      });
      wanted = 0.3 + nx * 1.5;
    });
    hero.addEventListener('pointerleave', () => { wanted = 0.3; });
  }
})();

/* ── 5. Sections ───────────────────────────────────────────────────────── */

// Clue marquee: one real clue per letter. The list is there twice so the
// strip can loop without a seam.
(() => {
  const CLUES = [
    'A heavy device dropped to hold a ship in place.', 'A tall woody grass with hollow stems.',
    'A spiny plant that grows in dry regions.', 'A mythical creature, often depicted breathing fire.',
    'A sound reflected back to the listener.', 'A swift bird of prey with pointed wings.',
    'A slow-moving mass of ice on land.', 'A tool with a heavy head used to drive nails.',
    'A dome-shaped shelter built from blocks of snow.', 'A large spotted wild cat of the Americas.',
    'A narrow canoe covered except for the seat.', 'A portable light source in a transparent case.',
    'A field with grass and wildflowers.', 'An Arctic whale with a long spiral tusk.',
    'A fertile spot in a desert where water is found.', 'A small smooth stone, often found near water.',
    'A large feather once used as a pen.', 'An arc of colours seen in the sky after rain.',
    'A dark shape cast by an object blocking light.', 'The loud sound that follows a flash of lightning.',
    'A mythical horse with a single horn on its brow.', 'A mountain that erupts with molten rock and ash.',
    'A stream of water falling from a height.', 'A musical instrument with wooden bars struck by mallets.',
    'The yellow part of an egg.', 'A soft, gentle breeze.',
  ];
  const pills = CLUES.map((clue, i) => `<span class="clue"><b>${LETTERS[i]}</b>${clue}</span>`).join('');
  $('#clues').innerHTML = pills + pills;
})();

// "How it plays": the phone stays put while the four steps scroll past; the
// step nearest the middle of the screen decides which screen it shows.
(() => {
  const steps = $$('#steps .step'), shots = $$('#storyPhone img');
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const n = e.target.dataset.step;
      steps.forEach(s => s.classList.toggle('on', s.dataset.step === n));
      shots.forEach(s => s.classList.toggle('on', s.dataset.step === n));
    }
  }, { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(s => io.observe(s));
})();

/* Hints, exactly as GameEngine.swift gives them: the first hint shows the
   word's shape (first letter + blanks); each later one uncovers a letter —
   the last letter first, then the middle of the longest covered stretch.
   Two letters always stay hidden. */
const RULES = {
  letters: 8, seconds: 75,          // demo only: the app plays 26 letters in 240 s
  freezeSeconds: 10,                // demo only: 30 s in the app
  tries: 2, xpCorrect: 250, xpComboStep: 10, xpWrongPenalty: 50,
  freeSkips: 2, skipCost: 30, hintCost: 10, freezeCost: 50, maxFreezes: 2,
  baseHints: 3, longWord: 6, keepHidden: 2, typoMinLength: 5,
  startCoins: 300, revealMs: 1600,
};
function maxHints(word) {
  const hidden = word.length - 1;
  let letters = RULES.baseHints - 1;
  if (hidden + 1 >= RULES.longWord) letters = Math.max(letters, Math.floor((hidden + 1) / 2));
  return 1 + Math.min(letters, Math.max(0, hidden - RULES.keepHidden));
}
/** What `level` hints show of `word`: a letter, or null for a blank. */
function hintSlots(word, level) {
  const covered = Array(word.length - 1).fill(true);   // covered[i] ↔ letter i + 1
  for (let step = 0; step < Math.min(level, maxHints(word)) - 1; step++) {
    let pick;
    if (step === 0) {
      pick = covered.length - 1;
    } else {
      let best = [0, 0];
      for (let start = 0; start < covered.length;) {
        if (!covered[start]) { start++; continue; }
        let end = start;
        while (end < covered.length && covered[end]) end++;
        if (end - start > best[1] - best[0]) best = [start, end];
        start = end;
      }
      if (best[1] === best[0]) break;
      pick = best[0] + Math.floor((best[1] - best[0]) / 2);
    }
    covered[pick] = false;
  }
  return [...word].map((ch, i) => (i === 0 || !covered[i - 1] ? ch : null));
}
const tilesHTML = (word, level) => hintSlots(word, level)
  .map(ch => (ch ? `<span class="open">${ch.toUpperCase()}</span>` : '<span>·</span>')).join('');

// Power-up cards: three small loops, running only while the cards are on
// screen.
(() => {
  const section = $('#powerups'), hint = $('#hintTiles'), flip = $('#flip');
  const freeze = $('.pcard.freeze'), clock = $('#iceTime'), frost = $('#frost');
  const WORD = 'galaxy';
  hint.innerHTML = tilesHTML(WORD, maxHints(WORD));
  for (let i = 0; i < 16; i++) {
    const flake = document.createElement('i');
    flake.textContent = '\u2744\uFE0E';
    flake.style.left = `${Math.random() * 96}%`;
    flake.style.fontSize = `${10 + Math.random() * 14}px`;
    flake.style.animationDuration = `${2.2 + Math.random() * 2.4}s`;
    flake.style.animationDelay = `${-Math.random() * 4}s`;
    frost.appendChild(flake);
  }
  if (STILL) return;

  let timers = [];
  function start() {
    if (timers.length) return;
    let level = 0;
    hint.innerHTML = tilesHTML(WORD, 1).replace('class="open"', '');
    timers.push(setInterval(() => {
      // 0 = nothing shown yet, then one hint more each beat, then a rest.
      level = level >= maxHints(WORD) + 1 ? 0 : level + 1;
      hint.innerHTML = level === 0
        ? tilesHTML(WORD, 1).replace('class="open"', '')
        : tilesHTML(WORD, Math.min(level, maxHints(WORD)));
    }, 1000));
    timers.push(setInterval(() => flip.classList.toggle('over'), 2300));
    let left = 134, beat = 0;
    timers.push(setInterval(() => {
      // Four beats ticking, four beats frozen.
      beat = (beat + 1) % 8;
      freeze.classList.toggle('frozen', beat >= 4);
      if (beat < 4) left = left <= 100 ? 134 : left - 1;
      clock.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    }, 900));
  }
  function stop() { timers.forEach(clearInterval); timers = []; }
  watch(section, start, stop, { threshold: 0.1 });
})();

// Sample leaderboard. The players are made up (the same sample names as in
// the app's screenshots); every few seconds one of them posts a better game
// and the rows change places. Order is the app's: XP first, then the faster
// run. 9,750 XP is a perfect game, so nobody goes above it.
(() => {
  const list = $('#boardRows'), tabs = $$('.board-tabs button'), board = $('#board');
  const TOP = 9750;
  const fresh = () => ({
    global: [
      ['QuizQueen_Istanbul34', 9750, 148], ['bora', 9750, 163], ['Wordsmith', 9750, 171],
      ['TheSilentLetterZ', 9100, 190], ['deniz', 8400, 187], ['*', 7880, 205], ['can', 7620, 220],
    ],
    country: [
      ['QuizQueen_Istanbul34', 9750, 148], ['deniz', 8400, 187], ['*', 7880, 205],
      ['can', 7620, 220], ['ayse_k', 7150, 232], ['mert', 6480, 214],
    ],
    friends: [
      ['lexi', 8900, 176], ['*', 7880, 205], ['ayse_k', 7150, 232], ['mert', 6480, 214], ['bora', 5900, 238],
    ],
  });
  let data = fresh(), tab = 'global';
  const rows = new Map();                       // name → its <li>
  const ahead = (a, b) => b[1] - a[1] || a[2] - b[2];
  const clockText = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  function draw(animate, bumped) {
    const before = new Map();
    if (animate) rows.forEach((el, name) => before.set(name, el.getBoundingClientRect().top));
    const sorted = [...data[tab]].sort(ahead);
    sorted.forEach(p => {
      const [name, xp, secs] = p;
      let el = rows.get(name);
      if (!el) {
        el = document.createElement('li');
        el.className = name === '*' ? 'row me' : 'row';
        el.innerHTML = '<span class="pos"></span><span class="ava"></span><span class="who"></span><span class="xp"></span>';
        rows.set(name, el);
      }
      const shown = name === '*' ? t('you') : name;
      // Players level on XP and time share a place, as in the app.
      const place = 1 + sorted.findIndex(q => ahead(q, p) === 0);
      el.children[0].textContent = place;
      el.children[1].textContent = shown[0].toUpperCase();
      el.children[2].textContent = `@${shown}`;
      el.children[3].innerHTML = `${fmt(xp)}<small>XP · ${clockText(secs)}</small>`;
      el.classList.toggle('bump', name === bumped);
      list.appendChild(el);                     // (re)places it in order
    });
    if (!animate) return;
    // Rows slide from where they were to where they are now.
    rows.forEach((el, name) => {
      const moved = (before.get(name) ?? 0) - el.getBoundingClientRect().top;
      if (!moved) return;
      el.style.transition = 'none';
      el.style.transform = `translateY(${moved}px)`;
      void el.offsetHeight;                     // make the browser take note
      el.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1)';
      el.style.transform = '';
    });
  }
  function show(next) {
    tab = next;
    tabs.forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    rows.clear();
    list.innerHTML = '';
    draw(false);
  }
  tabs.forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
  redraw.push(() => draw(false));
  show('global');
  if (STILL) return;

  let timer = 0;
  function bump() {
    const open = data[tab].filter(p => p[1] < TOP);
    if (!open.length) { data = fresh(); show(tab); return; }
    // "You" move a little more often than the others: it is your board.
    const you = open.find(p => p[0] === '*');
    const p = you && Math.random() < 0.45 ? you : open[Math.floor(Math.random() * open.length)];
    p[1] = Math.min(TOP, p[1] + 10 * (8 + Math.floor(Math.random() * 46)));
    p[2] = 135 + Math.floor(Math.random() * 100);
    draw(true, p[0]);
  }
  watch(board, () => { timer ||= setInterval(bump, 2400); },
               () => { clearInterval(timer); timer = 0; }, { threshold: 0.25 });
})();

/* ── 6. Demo ───────────────────────────────────────────────────────────────
   Eight letters (A–H) with the app's rules, see RULES above:
     · two tries per word; the second miss loses the word (−50 XP, combo 0)
     · one typo away from a word of 5+ letters is forgiven once per word
     · a right answer gives 250 XP + 10 for every step of the combo
     · Skip keeps the combo and shows the answer; Hint and Freeze cost coins
   Three words per letter, one picked at random, so a second run differs. */
(() => {
  const WORDS = {
    A: [['autumn', 'The season after summer when leaves change colour.'], ['anchor', 'A heavy device dropped to hold a ship in place.'], ['acorn', 'The nut of an oak tree.']],
    B: [['bridge', 'A structure spanning an obstacle like a river.'], ['bamboo', 'A tall woody grass with hollow stems.'], ['beacon', 'A light or fire used as a signal or warning.']],
    C: [['candle', 'A wax stick with a wick that produces light when burned.'], ['castle', 'A large fortified building from the Middle Ages.'], ['cactus', 'A spiny plant that grows in dry regions.']],
    D: [['dolphin', 'An intelligent sea mammal known for leaping.'], ['dragon', 'A mythical creature, often depicted breathing fire.'], ['desert', 'A barren, arid region with little rainfall.']],
    E: [['echo', 'A sound reflected back to the listener.'], ['ember', 'A small glowing piece of coal or wood in a dying fire.'], ['eagle', 'A large bird of prey with broad wings.']],
    F: [['feather', 'One of the light structures covering a bird.'], ['forest', 'A large area covered with trees and undergrowth.'], ['falcon', 'A swift bird of prey with pointed wings.']],
    G: [['galaxy', 'A vast system of stars held together by gravity.'], ['glacier', 'A slow-moving mass of ice on land.'], ['globe', 'A spherical model of Earth or another planet.']],
    H: [['horizon', 'The line where the sky appears to meet the ground.'], ['hammer', 'A tool with a heavy head used to drive nails.'], ['harbor', 'A sheltered body of water where ships can anchor.']],
  };
  const KEYS = Object.keys(WORDS);

  const el = {
    game: $('#game'), coins: $('#gCoins'), time: $('#gTime'), timeBox: $('#gTimeBox'),
    run: $('#gRun'), combo: $('#gCombo'), comboN: $('#gComboN'), xp: $('#gXp'), xpBox: $('.g-xp'),
    bar: $('#gBar'), az: $('#gAz'), letter: $('#gLetter'), clueBox: $('#gClueBox'),
    clueLabel: $('#gClueLabel'), clue: $('#gClue'), hint: $('#gHint'), toast: $('#gToast'),
    form: $('#gForm'), input: $('#gInput'), go: $('.g-go'),
    pHint: $('#pHint'), pHintT: $('#pHint b'), pHintSub: $('#pHintSub'),
    pSkip: $('#pSkip'), pSkipSub: $('#pSkipSub'), pFreeze: $('#pFreeze'), pFreezeSub: $('#pFreezeSub'),
    coverK: $('#gCoverK'), score: $('#gScore'), scoreN: $('#gScoreN'), grid: $('#gGrid'),
    coverP: $('#gCoverP'), start: $('#gStart'), startT: $('#gStartT'), soon: $('#gSoon'),
  };
  // These four are drawn by render() below, so the language switch must not
  // also write to them.
  [el.coverK, el.coverP, el.startT, el.pHintT].forEach(node => node.removeAttribute('data-i18n'));

  const pick = () => KEYS.map(k => WORDS[k][Math.floor(Math.random() * 3)]);
  const g = {
    state: 'idle',            // idle · playing · over
    words: pick(), at: 0, results: [],
    misses: 0, almostUsed: false, hints: 0,
    coins: RULES.startCoins, xp: 0, combo: 0, bestCombo: 0,
    left: RULES.seconds, skips: 0, freezes: 0, frozenFor: 0,
    showing: null,            // 'lost' | 'skipped' while an answer is on show
    why: '',                  // how the run ended: 'done' | 'time'
  };

  /** What the player typed, as the app compares it: letters only, lower
      case, and the Turkish keyboard's dotless ı / dotted İ count as i. */
  const tidy = s => s.replace(/[İIı]/g, 'i').toLowerCase().replace(/[^a-z]/g, '');

  /** One letter wrong, missing or extra, or two neighbours swapped. */
  function oneTypoAway(typed, answer) {
    if (typed === answer || Math.abs(typed.length - answer.length) > 1) return false;
    if (typed.length === answer.length) {
      const off = [...typed].flatMap((ch, i) => (ch === answer[i] ? [] : [i]));
      if (off.length === 1) return true;
      return off.length === 2 && off[1] === off[0] + 1
        && typed[off[0]] === answer[off[1]] && typed[off[1]] === answer[off[0]];
    }
    const [long, short] = typed.length > answer.length ? [typed, answer] : [answer, typed];
    for (let i = 0; i < long.length; i++) {
      if (long.slice(0, i) + long.slice(i + 1) === short) return true;
    }
    return false;
  }

  let toastTimer = 0;
  function toast(text, kind = '') {
    el.toast.textContent = text;
    el.toast.className = `g-toast ${kind}`;
    el.toast.hidden = false;
    el.toast.style.animation = 'none';
    void el.toast.offsetHeight;                 // restart the little pop
    el.toast.style.animation = '';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 1500);
  }
  function pop(node) {
    node.classList.remove('pop');
    void node.offsetHeight;
    node.classList.add('pop');
  }

  /** Draw everything from `g`. Called after every change and on a language
      switch; it never touches what the player is typing. */
  function render() {
    const playing = g.state === 'playing', frozen = playing && g.frozenFor > 0;
    const word = g.words[Math.min(g.at, RULES.letters - 1)];
    el.game.dataset.state = frozen ? 'frozen' : g.state;
    // On a phone the site's bar hides during a run (see .in-game in the CSS).
    document.body.classList.toggle('in-game', playing && !MOUSE);

    el.coins.textContent = fmt(g.coins);
    el.xp.textContent = fmt(g.xp);
    el.run.textContent = `${g.at}/${RULES.letters}`;
    el.bar.style.width = `${(g.at / RULES.letters) * 100}%`;
    el.combo.hidden = g.combo < 2;
    el.comboN.textContent = g.combo;
    const secs = Math.max(0, Math.ceil(g.left));
    el.time.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    el.timeBox.classList.toggle('low', playing && !frozen && secs <= 10);
    el.az.innerHTML = KEYS.map((k, i) => {
      const cls = g.results[i] || (i === g.at && g.state !== 'over' ? 'cur' : '');
      return `<span class="${cls}">${k}</span>`;
    }).join('');

    // The card: the clue, or for a moment the answer of a lost/skipped word.
    el.letter.textContent = word[0][0].toUpperCase();
    el.letter.className = `g-letter ${g.showing || ''}`;
    el.clueBox.className = `g-clue ${g.showing || ''}`;
    el.clueLabel.hidden = !g.showing;
    el.clueLabel.textContent = t('d.answer');
    el.clue.textContent = g.showing ? word[0].toUpperCase() : word[1];

    el.hint.hidden = g.hints === 0 || !!g.showing;
    if (g.hints) el.hint.innerHTML = `${tilesHTML(word[0], g.hints)}<em>${t('d.letters', { n: word[0].length })}</em>`;

    const busy = !playing || !!g.showing;
    el.input.disabled = el.go.disabled = busy;
    el.input.classList.toggle('last', playing && g.misses === RULES.tries - 1);
    el.input.placeholder = g.misses === RULES.tries - 1 ? t('d.last') : t('demo.ph');

    // The three buttons say what the next use costs and how many are left.
    const hintsLeft = maxHints(word[0]) - g.hints;
    el.pHint.disabled = busy;
    el.pHintT.textContent = g.hints ? t('d.plus1') : t('demo.hint');
    el.pHintSub.textContent = hintsLeft > 0 ? `${RULES.hintCost} · ${t('d.left', { n: hintsLeft })}` : t('d.nomore');
    const freeSkips = RULES.freeSkips - g.skips;
    el.pSkip.disabled = busy;
    el.pSkipSub.textContent = freeSkips > 0 ? t('d.free', { n: freeSkips }) : String(RULES.skipCost);
    el.pFreeze.disabled = busy;
    el.pFreeze.classList.toggle('on', frozen);
    el.pFreezeSub.textContent = frozen ? t('d.sec', { n: Math.ceil(g.frozenFor) })
      : g.freezes >= RULES.maxFreezes ? t('d.none')
      : `${t('d.sec', { n: RULES.freezeSeconds })} · ${RULES.freezeCost}`;

    // The cover: before the first run, and the result after one.
    const over = g.state === 'over';
    el.coverK.textContent = over ? t(g.why === 'time' ? 'd.timeup' : 'd.over') : t('demo.ready');
    el.score.hidden = el.grid.hidden = el.soon.hidden = !over;
    el.scoreN.textContent = fmt(g.xp);
    el.grid.innerHTML = KEYS.map((k, i) => `<span class="${g.results[i] || ''}">${k}</span>`).join('');
    el.coverP.textContent = over
      ? t('d.sum', { n: g.results.filter(r => r === 'ok').length, m: RULES.letters, c: g.bestCombo })
      : t('demo.readyp');
    el.startT.textContent = over ? t('d.again') : t('demo.start');
  }

  let clock = 0, lastTick = 0, revealTimer = 0;
  function tick() {
    const now = performance.now();
    // A tab left in the background must not eat the whole run in one step.
    const dt = Math.min(1, (now - lastTick) / 1000);
    lastTick = now;
    if (g.state !== 'playing' || g.showing) return;      // answer on show: clock waits
    if (g.frozenFor > 0) g.frozenFor = Math.max(0, g.frozenFor - dt);
    else g.left -= dt;
    if (g.left <= 0) end('time');
    else render();
  }

  function start() {
    Object.assign(g, {
      state: 'playing', words: pick(), at: 0, results: [], misses: 0, almostUsed: false, hints: 0,
      coins: RULES.startCoins, xp: 0, combo: 0, bestCombo: 0, left: RULES.seconds,
      skips: 0, freezes: 0, frozenFor: 0, showing: null, why: '',
    });
    el.input.value = '';
    el.toast.hidden = true;
    lastTick = performance.now();
    clearInterval(clock);
    clearTimeout(revealTimer);
    clock = setInterval(tick, 200);
    render();
    el.input.focus({ preventScroll: true });
    // On a phone the keyboard now covers half the screen: put the game at
    // the very top, so the clock, the clue and the answer field all stay
    // in the part that is left.
    if (!MOUSE) scrollTo({ top: scrollY + el.game.getBoundingClientRect().top - 8, behavior: 'smooth' });
  }

  function end(why) {
    clearInterval(clock);
    g.state = 'over';
    g.why = why;
    g.showing = null;
    g.frozenFor = 0;
    el.toast.hidden = true;
    el.input.blur();
    render();
    if (g.results.filter(r => r === 'ok').length >= 5) confetti(el.game);
  }

  /** On to the next letter, or the end of the run after H. */
  function next() {
    if (g.state !== 'playing') return;
    g.showing = null;
    g.at += 1;
    g.misses = 0;
    g.almostUsed = false;
    g.hints = 0;
    el.input.value = '';
    if (g.at >= RULES.letters) { end('done'); return; }
    render();
    el.input.focus({ preventScroll: true });
  }

  /** Show the answer of a lost or skipped word for a moment. The clock
      waits meanwhile; a tap on the card moves on at once. */
  function reveal(kind) {
    g.showing = kind;
    el.toast.hidden = true;                     // the card itself is the message now
    render();
    clearTimeout(revealTimer);
    revealTimer = setTimeout(next, RULES.revealMs);
  }
  el.clueBox.addEventListener('click', () => {
    if (!g.showing) return;
    clearTimeout(revealTimer);
    next();
  });

  el.form.addEventListener('submit', e => {
    e.preventDefault();
    if (g.state !== 'playing' || g.showing) return;
    const typed = tidy(el.input.value), answer = g.words[g.at][0];
    if (!typed) return;

    if (typed === answer) {
      g.combo += 1;
      g.bestCombo = Math.max(g.bestCombo, g.combo);
      const gain = RULES.xpCorrect + RULES.xpComboStep * (g.combo - 1);
      g.xp += gain;
      g.results[g.at] = 'ok';
      toast(`${t('praise')[Math.min(g.combo, 8) - 1]}  +${gain} XP`);
      pop(el.xpBox);
      next();
      if (g.combo >= 2) pop(el.combo);
      return;
    }
    if (!g.almostUsed && answer.length >= RULES.typoMinLength && oneTypoAway(typed, answer)) {
      g.almostUsed = true;                      // free, once per word
      toast(t('d.almost'), 'info');
      return;
    }
    g.misses += 1;
    el.input.value = '';
    el.input.classList.remove('shake');
    void el.input.offsetHeight;
    el.input.classList.add('shake');
    if (g.misses < RULES.tries) {
      toast(t('d.miss'), 'bad');
      render();
      return;
    }
    g.xp = Math.max(0, g.xp - RULES.xpWrongPenalty);
    g.combo = 0;
    g.results[g.at] = 'bad';
    reveal('lost');
  });

  el.pHint.addEventListener('click', () => {
    const word = g.words[g.at][0];
    if (g.hints >= maxHints(word)) { toast(t('d.nohints'), 'info'); return; }
    if (g.coins < RULES.hintCost) { toast(t('d.nocoins'), 'bad'); return; }
    g.coins -= RULES.hintCost;
    g.hints += 1;
    render();
    el.input.focus({ preventScroll: true });
  });

  el.pSkip.addEventListener('click', () => {
    const paid = g.skips >= RULES.freeSkips;
    if (paid && g.coins < RULES.skipCost) { toast(t('d.nocoins'), 'bad'); return; }
    if (paid) g.coins -= RULES.skipCost;
    g.skips += 1;
    g.results[g.at] = 'skip';                   // no XP, combo kept
    reveal('skipped');
  });

  el.pFreeze.addEventListener('click', () => {
    if (g.frozenFor > 0) { toast(t('d.isfrozen'), 'info'); return; }
    if (g.freezes >= RULES.maxFreezes) { toast(t('d.nofreeze'), 'info'); return; }
    if (g.coins < RULES.freezeCost) { toast(t('d.nocoins'), 'bad'); return; }
    g.coins -= RULES.freezeCost;
    g.freezes += 1;
    g.frozenFor = RULES.freezeSeconds;
    toast(t('d.froze', { n: RULES.freezeSeconds }), 'info');
    render();
    el.input.focus({ preventScroll: true });
  });

  el.start.addEventListener('click', start);
  redraw.push(render);
  render();
})();

/* ── 7. Confetti ───────────────────────────────────────────────────────────
   A burst in the app's colours from the middle of `from`, for a good run. */
function confetti(from) {
  if (STILL) return;
  const canvas = $('#confetti'), ctx = canvas.getContext('2d');
  const ratio = Math.min(2, devicePixelRatio || 1);
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const box = from.getBoundingClientRect();
  const colours = ['#6929e0', '#9b6dff', '#37e5a0', '#ffd43b', '#ff6b6b', '#9dd9f8'];
  const bits = Array.from({ length: 160 }, () => ({
    x: box.left + box.width / 2 + (Math.random() - 0.5) * box.width * 0.5,
    y: box.top + box.height * 0.4,
    vx: (Math.random() - 0.5) * 18, vy: -6 - Math.random() * 15,
    size: 6 + Math.random() * 7, turn: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.4,
    colour: colours[Math.floor(Math.random() * colours.length)],
  }));
  const t0 = performance.now();
  (function frame(now) {
    const k = (now - t0) / 2800;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (k >= 1) return;
    for (const b of bits) {
      b.vy += 0.42; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.turn += b.spin;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.turn);
      ctx.globalAlpha = 1 - k * k;
      ctx.fillStyle = b.colour;
      ctx.fillRect(-b.size / 2, -b.size / 3, b.size, b.size * 0.66);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  })(t0);
}

/* ── Start ─────────────────────────────────────────────────────────────── */
try {
  const saved = localStorage.getItem('aw-lang');
  if (saved === 'en' || saved === 'tr') choice = saved;
} catch { /* private mode */ }
setLang(choice === 'auto' ? browserLang() : choice);

})();
