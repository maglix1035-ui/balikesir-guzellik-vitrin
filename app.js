// Balıkesir Güzellik Merkezi — Müşteri & Google Harita Sıralama Sistemi (app.js)

const STORAGE_KEY = 'balikesir_guzellik_sistem_v1';

const DEFAULT_STATE = {
  salonName: 'Aura Güzellik Balıkesir',
  district: 'Bahçelievler Mah. • Altıeylül / Balıkesir',
  phone: '905551234567',
  gmapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bal%C4%B1kesir+g%C3%BCzellik+merkezi',
  rating: '4.9',
  reviewCount: 68,
  flashActive: true,
  flashText: 'Bugün 15:30 Cilt Bakımı / Lazer koltuğu boşaldı — %25 Anlık Fırsat!',
  roiSavedRevenue: 31500,
  roiRemindersSent: 9,
  roiRecalledClients: 5,
  appointments: [
    { id: 1, name: 'Elif Kaya', phone: '905551112233', detail: 'Yarın 11:00 • Buz Lazer Epilasyon', reminded: false, estValue: 1800 },
    { id: 2, name: 'Merve Demir', phone: '905552223344', detail: 'Yarın 14:30 • Hydrafacial Cilt Bakımı', reminded: false, estValue: 1500 },
    { id: 3, name: 'Seda Yılmaz', phone: '905553334455', detail: 'Yarın 16:30 • Protez Tırnak Bakım', reminded: true, estValue: 1100 }
  ],
  sleepingClients: [
    { id: 101, name: 'Büşra Çelik', phone: '905554445566', lastService: 'Protez Tırnak & Kalıcı Oje', daysAgo: 26, estValue: 1200, contacted: false },
    { id: 102, name: 'Gülşen Aydın', phone: '905556667788', lastService: 'Hydrafacial Medikal Cilt Bakımı', daysAgo: 34, estValue: 1600, contacted: false },
    { id: 103, name: 'Derya Korkmaz', phone: '905557778899', lastService: 'Buz Lazer Epilasyon (4. Seans)', daysAgo: 38, estValue: 2000, contacted: false }
  ],
  complaints: [
    { id: 201, name: 'Nihan T. (0532 *** ** 19)', msg: 'Randevu saatimden 15 dakika geç alındım, kahve ikramınız güzeldi ama beklemek yordu.', date: 'Dün 17:20', stars: 3 },
    { id: 202, name: 'Ceren A. (0544 *** ** 82)', msg: 'Otopark yeri bulmakta zorlandım, konum mesajında arka sokaktaki otoparkı belirtirseniz harika olur.', date: '4 Gün Önce', stars: 3 }
  ]
};

const SERVICES_CATALOG = [
  {
    tag: 'En Çok Tercih Edilen',
    title: '4 Mevsim Buz Lazer Epilasyon',
    desc: 'Acıyı minimize eden soğutucu başlık teknolojisi ve ücretsiz kıl kökü analizi ile pürüzsüz konfor.',
    priceHint: 'Tanışma Paketi Avantajı'
  },
  {
    tag: 'Anında Canlılık',
    title: 'Hydrafacial Medikal Cilt Bakımı',
    desc: 'Vakumlu derin gözenek temizliği, siyah nokta arındırma, hyaluronik nem ve LED terapi protokolü.',
    priceHint: '%30 İlk Seans İndirimi'
  },
  {
    tag: '21 Gün Kalıcı',
    title: 'Protez Tırnak & Medikal Manikür',
    desc: 'Kırılmaya dayanıklı doğal görünüm, jel güçlendirme, nail art ve steril medikal el-ayak bakımı.',
    priceHint: 'Hızlı Randevu Mevcut'
  },
  {
    tag: 'Doğal İfade',
    title: 'İpek Kirpik, Lifting & Kaş Tasarımı',
    desc: 'Yüz hatlarınıza uygun altın oran kaş alımı, kirpik lifting, kaş laminasyonu ve microblading.',
    priceHint: 'Ücretsiz Ön Görüşme'
  },
  {
    tag: 'Sıkılaşma',
    title: 'G5 Masajı & Bölgesel İncelme',
    desc: 'Selülit görünümünü azaltmaya ve bölgesel ödem atmaya yardımcı kombine sıkılaşma kürleri.',
    priceHint: '8 Seans Kür Fırsatı'
  },
  {
    tag: 'Özel Gün',
    title: 'Kalıcı Makyaj & Dudak Renklendirme',
    desc: 'Doğal pigmentlerle uzun süre kalıcı, sabah makyaj süresini sıfırlayan profesyonel dokunuş.',
    priceHint: 'Ön Çizim Ücretsiz'
  }
];

let state = loadState();
let selectedStars = 5;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    return Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), JSON.parse(raw));
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // file:// veya gizli mod kısıtı olursa bellekte çalışmaya devam eder
  }
}

function cleanPhone(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('0')) digits = '90' + digits.slice(1);
  if (digits.length === 10 && digits.startsWith('5')) digits = '90' + digits;
  return digits || '905551234567';
}

// 1. Görünüm Değiştirme (?ekran=kalkan URL parametresini de destekler -> Banko QR için doğrudan açılır!)
function switchView(viewName) {
  document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
  document.querySelectorAll('.demo-tab').forEach(tab => tab.classList.remove('active'));

  const target = document.getElementById('view-' + viewName);
  if (target) target.classList.add('active');

  const btn = document.querySelector(`.demo-tab[data-view="${viewName}"]`);
  if (btn) btn.classList.add('active');

  const sticky = document.getElementById('sticky-bar');
  if (sticky) {
    sticky.style.display = viewName === 'vitrin' ? 'flex' : 'none';
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 2. Google Haritalar & Arama İlk 3 Sıra İçin Otomatik JSON-LD Schema (BeautySalon + FAQPage)
function updateLocalSeoAndSchema() {
  const titleText = `${state.salonName} | Lazer Epilasyon, Cilt Bakımı & Protez Tırnak (${state.district})`;
  document.title = titleText;

  const schemaData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BeautySalon',
        'name': state.salonName,
        'address': {
          '@type': 'PostalAddress',
          'streetAddress': state.district,
          'addressLocality': 'Balıkesir',
          'addressRegion': 'Balıkesir',
          'addressCountry': 'TR'
        },
        'geo': {
          '@type': 'GeoCoordinates',
          'latitude': 39.6484,
          'longitude': 27.8826
        },
        'areaServed': ['Balıkesir', 'Altıeylül', 'Karesi', 'Bahçelievler', 'Paşaalanı'],
        'telephone': '+' + cleanPhone(state.phone),
        'priceRange': '₺₺',
        'openingHours': 'Mo-Sa 09:30-19:30',
        'aggregateRating': {
          '@type': 'AggregateRating',
          'ratingValue': state.rating,
          'reviewCount': String(state.reviewCount)
        },
        'makesOffer': SERVICES_CATALOG.map(s => ({
          '@type': 'Offer',
          'itemOffered': {
            '@type': 'Service',
            'name': s.title + ' Balıkesir',
            'description': s.desc
          }
        }))
      },
      {
        '@type': 'FAQPage',
        'mainEntity': [
          {
            '@type': 'Question',
            'name': 'Balıkesir lazer epilasyon kaç seansta sonuç verir ve yazın yapılır mı?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': '4 mevsim uygulanabilen soğutmalı buz başlıklı sistemle ortalama 6-8 seansta %85-90 kalıcı azalma hedeflenir.'
            }
          },
          {
            '@type': 'Question',
            'name': 'Hydrafacial medikal cilt bakımı ne kadar sürer?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'Yaklaşık 45-60 dakika sürer, kızarıklık bırakmaz ve aynı gün sosyal hayata devam edilebilir.'
            }
          }
        ]
      }
    ]
  };

  const schemaEl = document.getElementById('dynamic-schema');
  if (schemaEl) {
    schemaEl.textContent = JSON.stringify(schemaData, null, 2);
  }
}

// 3. Arayüzü Güncelle
function renderAll() {
  document.getElementById('ui-salon-name').textContent = state.salonName;
  document.getElementById('shield-salon-name').textContent = state.salonName;
  document.getElementById('ui-salon-district').textContent = state.district;
  document.getElementById('ui-salon-rating').textContent = state.rating;
  document.getElementById('ui-salon-reviews').textContent = state.reviewCount;
  document.getElementById('ui-faq-location').textContent =
    `${state.district} lokasyonumuzda hem toplu taşımayla hem özel aracınızla kolayca ulaşabileceğiniz konumdayız. Konum linkini WhatsApp hattımızdan tek tıkla isteyebilirsiniz.`;

  // Boş Koltuk Fırsat Bandı
  const banner = document.getElementById('flash-seat-banner');
  document.getElementById('flash-seat-text').textContent = state.flashText;
  if (state.flashActive) {
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }

  // Hizmet Kartları
  const sc = document.getElementById('services-container');
  sc.innerHTML = SERVICES_CATALOG.map(s => `
    <article class="service-card">
      <div>
        <span class="service-tag">${s.tag}</span>
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
      </div>
      <div class="service-footer">
        <span class="price-hint">${s.priceHint}</span>
        <button class="btn btn-outline-dark btn-sm" onclick="askServicePrice('${s.title.replace(/'/g, '')}')">Fiyat &amp; Saat Sor →</button>
      </div>
    </article>
  `).join('');

  // Panel form alanları
  document.getElementById('cfg-name').value = state.salonName;
  document.getElementById('cfg-district').value = state.district;
  document.getElementById('cfg-phone').value = state.phone;
  document.getElementById('cfg-gmaps').value = state.gmapsUrl;
  document.getElementById('cfg-flash-active').checked = state.flashActive;
  document.getElementById('cfg-flash-text').value = state.flashText;

  // ROI Sayacı
  const multiplier = (state.roiSavedRevenue / 2500).toFixed(1);
  document.getElementById('roi-multiplier').textContent = multiplier;
  document.getElementById('roi-total-tl').textContent = state.roiSavedRevenue.toLocaleString('tr-TR') + ' TL';
  document.getElementById('roi-reminders-count').textContent = state.roiRemindersSent + ' Randevu';
  document.getElementById('roi-recalled-count').textContent = state.roiRecalledClients + ' Müşteri';
  document.getElementById('roi-shield-count').textContent = state.complaints.length + ' Koruma';

  renderAppointments();
  renderSleepingClients();
  renderComplaints();
  generateCustomerSeoReview();
  generateGoogleSeoAssets();
  updateLocalSeoAndSchema();
}

// 4. Müşteri WhatsApp Aksiyonları
function openWhatsAppWithText(text) {
  const url = `https://wa.me/${cleanPhone(state.phone)}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

function openDirectWhatsApp() {
  openWhatsAppWithText(`Merhaba ${state.salonName}, web sitenizden ulaşıyorum. Hizmetleriniz ve uygun randevu saatleriniz hakkında bilgi alabilir miyim?`);
}

function claimFlashSeat() {
  openWhatsAppWithText(`Merhaba ${state.salonName}, sitenizdeki "${state.flashText}" son dakika boş koltuk fırsatından yararlanmak istiyorum. Hâlâ müsait mi?`);
}

function askServicePrice(serviceTitle) {
  openWhatsAppWithText(`Merhaba ${state.salonName}, web sitenizden "${serviceTitle}" uygulamanız için güncel paket fiyatını ve bu haftaki uygun saatlerinizi öğrenebilir miyim?`);
}

function submitCouponBooking(e) {
  e.preventDefault();
  const name = document.getElementById('bf-name').value.trim();
  const service = document.getElementById('bf-service').value;
  const day = document.getElementById('bf-day').value;

  const msg = `Merhaba ${state.salonName} 🌸\nWeb sitenizden *TANISMA30* (%30 İlk Seans İndirimi + Ücretsiz Analiz) kuponuyla randevu oluşturmak istiyorum.\n\n• Ad Soyad: ${name}\n• İşlem: ${service}\n• Tercih: ${day}`;
  openWhatsAppWithText(msg);
}

function shareWithFriend() {
  const shareMsg = `Canım selam! Balıkesir'de ${state.salonName} çok güzel bir kampanya yapmış; birlikte gidersek ikimize de 300 TL bakım indirimi tanımlıyorlar 🌸 İncelemek istersen bilgileri burada: ${window.location.href}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(shareMsg)}`, '_blank');
}

// 5. Banko QR Yorum Kalkanı + Anahtar Kelimeli Yorum Yardımcısı
function selectShieldStar(starCount) {
  selectedStars = starCount;
  const stars = document.querySelectorAll('.star-btn');
  stars.forEach((btn, idx) => {
    btn.classList.toggle('selected', idx < starCount);
  });

  document.getElementById('star-prompt-hint').classList.add('hidden');
  const posBox = document.getElementById('shield-pos-box');
  const negBox = document.getElementById('shield-neg-box');

  if (starCount >= 4) {
    posBox.classList.remove('hidden');
    negBox.classList.add('hidden');
    generateCustomerSeoReview();
  } else {
    posBox.classList.add('hidden');
    negBox.classList.remove('hidden');
    document.getElementById('comp-saved-msg').classList.add('hidden');
  }
}

function generateCustomerSeoReview() {
  const srv = document.getElementById('seo-review-service').value;
  const shortLoc = state.district.split('•')[0].trim();
  const draft = `Balıkesir ${shortLoc} bölgesinde tertemiz ve çok ilgili bir güzellik merkezi. Bugün ${srv} işlemi için geldim, hijyen ve uzman yaklaşımlarından çok memnun kaldım. Gönül rahatlığıyla tavsiye ederim.`;
  const area = document.getElementById('seo-review-draft');
  if (area) area.value = draft;
}

function copyReviewAndGoGoogle() {
  const area = document.getElementById('seo-review-draft');
  if (area) {
    navigator.clipboard?.writeText(area.value);
  }
  window.open(state.gmapsUrl, '_blank');
}

function submitPrivateComplaint(e) {
  e.preventDefault();
  const name = document.getElementById('comp-name').value.trim();
  const msg = document.getElementById('comp-msg').value.trim();
  if (!name || !msg) return;

  state.complaints.unshift({
    id: Date.now(),
    name,
    msg,
    date: 'Az Önce',
    stars: selectedStars
  });
  saveState();
  renderComplaints();
  document.getElementById('roi-shield-count').textContent = state.complaints.length + ' Koruma';

  document.getElementById('comp-name').value = '';
  document.getElementById('comp-msg').value = '';
  document.getElementById('comp-saved-msg').classList.remove('hidden');
}

// 6. Salon Sahibi Paneli İşlemleri
function unlockOwnerPanel(e) {
  e.preventDefault();
  const pin = document.getElementById('owner-pin-input').value.trim();
  if (pin === '1010' || pin === '0000') {
    document.getElementById('panel-login-gate').classList.add('hidden');
    document.getElementById('panel-dashboard').classList.remove('hidden');
  } else {
    alert('Demo şifresi: 1010');
  }
}

function saveSalonConfig(e) {
  e.preventDefault();
  state.salonName = document.getElementById('cfg-name').value.trim();
  state.district = document.getElementById('cfg-district').value.trim();
  state.phone = document.getElementById('cfg-phone').value.trim();
  state.gmapsUrl = document.getElementById('cfg-gmaps').value.trim() || state.gmapsUrl;
  saveState();
  renderAll();
  alert(`✓ Sistem "${state.salonName}" adına güncellendi! Müşteri Vitrini ve QR Kalkanı sekmesine geçip canlı gösterebilirsiniz.`);
}

function copyCustomDemoLink() {
  const name = document.getElementById('cfg-name').value.trim() || state.salonName;
  const dist = document.getElementById('cfg-district').value.trim() || state.district;
  const phone = document.getElementById('cfg-phone').value.trim() || state.phone;
  const baseUrl = window.location.origin + window.location.pathname;
  const customUrl = `${baseUrl}?salon=${encodeURIComponent(name)}&semt=${encodeURIComponent(dist)}&tel=${encodeURIComponent(phone)}`;
  navigator.clipboard?.writeText(customUrl);
  alert(`✓ "${name}" için özel canlı demo linki kopyalandı:\n${customUrl}`);
}

function toggleFlashBanner() {
  state.flashActive = document.getElementById('cfg-flash-active').checked;
  saveState();
  renderAll();
}

function updateFlashText() {
  state.flashText = document.getElementById('cfg-flash-text').value.trim();
  state.flashActive = true;
  saveState();
  renderAll();
}

function renderAppointments() {
  const container = document.getElementById('appointments-list');
  container.innerHTML = state.appointments.map(ap => `
    <div class="list-row">
      <div class="client-meta">
        <strong>${ap.name} ${ap.reminded ? '<span class="badge-ok">Hatırlatıldı ✓</span>' : '<span class="badge-warn">Teyit Bekliyor</span>'}</strong>
        <span>${ap.detail}</span>
      </div>
      <button class="btn btn-whatsapp btn-sm" onclick="sendAppointmentReminder(${ap.id})">
        📲 Tek Tuş WhatsApp Hatırlat
      </button>
    </div>
  `).join('');
}

function addAppointment(e) {
  e.preventDefault();
  const name = document.getElementById('ap-name').value.trim();
  const phone = document.getElementById('ap-phone').value.trim();
  const detail = document.getElementById('ap-service').value.trim();
  state.appointments.unshift({
    id: Date.now(),
    name,
    phone,
    detail,
    reminded: false,
    estValue: 1500
  });
  saveState();
  document.getElementById('ap-name').value = '';
  document.getElementById('ap-phone').value = '';
  document.getElementById('ap-service').value = '';
  renderAppointments();
}

function sendAppointmentReminder(id) {
  const ap = state.appointments.find(x => x.id === id);
  if (!ap) return;
  if (!ap.reminded) {
    ap.reminded = true;
    state.roiRemindersSent += 1;
    state.roiSavedRevenue += (ap.estValue || 1500);
    saveState();
    renderAll();
  }
  const msg = `Merhaba ${ap.name} 🌸 ${state.salonName} olarak "${ap.detail}" randevunuzu sevgiyle hatırlatmak isteriz. Randevunuzda bir değişiklik olursa bize önceden haber verebilirseniz çok seviniriz. Görüşmek üzere!`;
  window.open(`https://wa.me/${cleanPhone(ap.phone)}?text=${encodeURIComponent(msg)}`, '_blank');
}

function renderSleepingClients() {
  const container = document.getElementById('sleeping-clients-list');
  container.innerHTML = state.sleepingClients.map(cl => `
    <div class="list-row">
      <div class="client-meta">
        <strong>${cl.name} <span class="badge-warn">${cl.daysAgo} Gün Geçti</span> ${cl.contacted ? '<span class="badge-ok">Davet Gönderildi ✓</span>' : ''}</strong>
        <span>Son İşlem: ${cl.lastService} • Tahmini Paket/Seans Değeri: <strong>${cl.estValue} TL</strong></span>
      </div>
      <button class="btn btn-primary btn-sm" onclick="recallSleepingClient(${cl.id})">
        💌 Bakım Yenilemeye Çağır
      </button>
    </div>
  `).join('');
}

function recallSleepingClient(id) {
  const cl = state.sleepingClients.find(x => x.id === id);
  if (!cl) return;
  if (!cl.contacted) {
    cl.contacted = true;
    state.roiRecalledClients += 1;
    state.roiSavedRevenue += cl.estValue;
    saveState();
    renderAll();
  }
  const msg = `Merhaba ${cl.name} 🌸 ${state.salonName}'den sevgiler! Son "${cl.lastService}" işleminizin üzerinden ${cl.daysAgo} gün geçtiğini fark ettik. Bakım yenileme haftanıza özel size öncelikli saat ve sadakat indirimi ayırdık. Bu hafta hangi gün sizin için uygun olur?`;
  window.open(`https://wa.me/${cleanPhone(cl.phone)}?text=${encodeURIComponent(msg)}`, '_blank');
}

function renderComplaints() {
  const container = document.getElementById('complaints-list');
  if (!state.complaints.length) {
    container.innerHTML = '<p style="font-size:0.84rem; color:var(--espresso-muted);">Henüz yakalanan olumsuz geri bildirim yok.</p>';
    return;
  }
  container.innerHTML = state.complaints.map(c => `
    <div class="list-row">
      <div class="client-meta">
        <strong>${c.name} <span class="badge-warn">${c.stars} Yıldız (Google'a Gitmedi)</span></strong>
        <span>"${c.msg}" • <em>${c.date}</em></span>
      </div>
    </div>
  `).join('');
}

// 7. Google Haritalar İlk 3 Sıra Asistanı (Haftalık Post & SEO Yorum Yanıtı)
function generateGoogleSeoAssets() {
  const topic = document.getElementById('gseo-topic').value;
  const shortLoc = state.district.split('•')[0].trim();

  const postText = `✨ Balıkesir ${shortLoc} şubemizde bu haftaya özel ${topic} randevularında ücretsiz ön analiz ve %30 tanışma fırsatı başladı! ${state.salonName} uzmanlığı ve %100 hijyen standartlarıyla tanışmak için profilimizdeki Web Sitesi linkinden 30 saniyede yerinizi ayırtabilirsiniz. 📍 Balıkesir Güzellik Merkezi`;

  const replyText = `Değerli yorumunuz ve 5 yıldızlı değerlendirmeniz için çok teşekkür ederiz 🌸 Balıkesir ${shortLoc} şubemizde ${topic} uygulamamızdan memnun kalmanıza çok sevindik. ${state.salonName} ailesi olarak bir sonraki bakım seansınızda sizi tekrar ağırlamaktan mutluluk duyarız!`;

  document.getElementById('gseo-post-out').value = postText;
  document.getElementById('gseo-reply-out').value = replyText;
}

function copyTextById(id) {
  const el = document.getElementById(id);
  if (!el) return;
  navigator.clipboard?.writeText(el.value);
  alert('✓ Metin kopyalandı! Google İşletme Profiline doğrudan yapıştırabilirsiniz.');
}

// Başlangıç (URL parametreleriyle ?salon=...&semt=...&tel=... otomatik salon kişiselleştirme destekli)
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const pSalon = params.get('salon');
  const pSemt = params.get('semt');
  const pTel = params.get('tel');

  if (pSalon) state.salonName = pSalon.trim();
  if (pSemt) state.district = pSemt.trim();
  if (pTel) state.phone = pTel.trim();
  if (pSalon && !params.get('gmaps')) {
    state.gmapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(state.salonName + ' Balıkesir')}`;
  }

  renderAll();

  const ekran = params.get('ekran');
  if (ekran === 'kalkan' || ekran === 'yorum') {
    switchView('kalkan');
  } else if (ekran === 'panel') {
    switchView('panel');
  }
});
