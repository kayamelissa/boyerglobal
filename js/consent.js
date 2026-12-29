/* =====================================================================
   BOYER GLOBAL — consent.js
   ---------------------------------------------------------------------
   Çerez onayı + Google Ads dönüşüm takibi (Google Consent Mode v2).
   - Etiket her ziyarette varsayılan olarak "reddedildi" durumunda
     yüklenir: çerez yazılmaz, yalnızca çerezsiz sinyal gönderilir.
   - "Kabul et" seçilirse izinler "verildi" olarak güncellenir ve
     çerezler kullanılır. Şu tıklamalar / gönderimler dönüşüm sayılır:
       form     : iletişim formu başarıyla gönderildiğinde (main.js çağırır)
       telefon  : tel: bağlantılarına tıklama
       whatsapp : wa.me / WhatsApp bağlantılarına tıklama
   - Tercih tarayıcıda "bg-consent" anahtarıyla saklanır; KVKK sayfasındaki
     "Çerez tercihlerini değiştir" bağlantısı paneli yeniden açar.
   ===================================================================== */
(function () {
  'use strict';

  var ADS_ID = 'AW-18555943520';
  var LABELS = {
    form: 'AW-18555943520/2N05CMSvmskdEOD0lJBF',
    whatsapp: 'AW-18555943520/7ZqUCMevmskdEOD0lJBF',
    telefon: 'AW-18555943520/rV1zCKyum8kdEOD0lJBF'
  };
  var KEY = 'bg-consent';
  var loaded = false;

  function store(v) { try { if (v === undefined) return localStorage.getItem(KEY); localStorage.setItem(KEY, v); } catch (e) { return null; } }
  function lang() {
    var l = null;
    try { l = localStorage.getItem('bg-lang'); } catch (e) {}
    if (!l && /[?&]lang=en/.test(location.search)) l = 'en';
    return l === 'en' ? 'en' : 'tr';
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function loadAds() {
    if (loaded) return;
    loaded = true;
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500 });
    gtag('set', 'ads_data_redaction', true);
    gtag('set', 'url_passthrough', true);
    gtag('js', new Date());
    gtag('config', ADS_ID);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ADS_ID;
    document.head.appendChild(s);
  }
  function grant() { gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' }); }
  function deny() { gtag('consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }); }

  /* Dönüşüm bildir: onay yoksa çerezsiz sinyal olarak gider. */
  window.bgTrack = function (type) {
    if (!loaded || !LABELS[type]) return;
    gtag('event', 'conversion', { send_to: LABELS[type] });
  };

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/^tel:/i.test(h)) window.bgTrack('telefon');
    else if (/wa\.me|whatsapp/i.test(h)) window.bgTrack('whatsapp');
  }, true);

  /* ---- Onay paneli ---- */
  var TXT = {
    tr: {
      msg: 'Reklamlarımızın etkisini ölçmek için, onay verirseniz Google Ads çerezlerini kullanırız. Onay vermezseniz site normal şekilde çalışır.',
      more: 'Çerez Politikası', yes: 'Kabul et', no: 'Reddet'
    },
    en: {
      msg: 'With your consent, we use Google Ads cookies to measure the effect of our ads. If you decline, the site works as normal.',
      more: 'Cookie Policy', yes: 'Accept', no: 'Decline'
    }
  };

  function closeBanner() { var b = document.getElementById('bgConsent'); if (b) b.parentNode.removeChild(b); }

  function openBanner() {
    if (document.getElementById('bgConsent')) return;
    var t = TXT[lang()];
    var b = document.createElement('div');
    b.id = 'bgConsent';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-live', 'polite');
    b.setAttribute('aria-label', t.more);
    b.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;background:#1b0b0d;color:#f3ece4;border:1px solid rgba(212,175,106,.45);border-radius:10px;padding:16px 18px;font:15px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)';
    b.innerHTML = '<p style="margin:0 0 12px">' + t.msg + ' <a href="kvkk.html#cerez" style="color:#d4af6a">' + t.more + '</a></p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end">' +
      '<button type="button" data-c="no" style="padding:9px 16px;border-radius:6px;border:1px solid #d4af6a;background:transparent;color:#f3ece4;font:inherit;cursor:pointer">' + t.no + '</button>' +
      '<button type="button" data-c="yes" style="padding:9px 16px;border-radius:6px;border:1px solid #d4af6a;background:#d4af6a;color:#1b0b0d;font:inherit;font-weight:600;cursor:pointer">' + t.yes + '</button></div>';
    b.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c');
      if (!c) return;
      if (c === 'yes') { store('granted'); grant(); }
      else { store('denied'); deny(); }
      closeBanner();
    });
    document.body.appendChild(b);
  }

  window.bgConsentOpen = function () { closeBanner(); openBanner(); };

  loadAds();
  var saved = store();
  if (saved === 'granted') grant();
  else if (saved !== 'denied') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', openBanner);
    else openBanner();
  }
})();
