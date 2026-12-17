/* =====================================================================
   BOYER GLOBAL — main.js
   ---------------------------------------------------------------------
   Sitenin davranışları. Metin ve ayarlar için bu dosyaya değil,
   js/content.js dosyasına bakın.

   BÖLÜMLER (dosyada "==== N." diye arayın)
    1. Dil (TR / EN)            9. 3D pasaport
    2. Canlı saat               10. 3D küre (canvas)
    3. Vize eşleştirici         11. Dokunmatik ekranda 3D (kaydırmayla eğim)
    4. İletişim formu           12. Mobil menü
    5. Bölüm geçişleri          13. Menüde aktif bölüm
    6. Okuma ilerleme çubuğu    14. SSS → arama motoru verisi
    7. Sayaçlar                 15. WhatsApp + yıl
    8. 3D plaket ve mühür
   ===================================================================== */
(function () {
  'use strict';

  var BG = window.BG || {};
  var CFG = BG.config || {};
  var REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HOVER = window.matchMedia('(hover: hover)').matches;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  /* Her modül kendi hatasını yutar: biri bozulsa bile diğerleri çalışır. */
  function safe(name, fn) { try { fn(); } catch (e) { if (window.console) console.warn('[' + name + ']', e); } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ==== 1. DİL (TR / EN) ============================================
     Türkçe metin HTML'de etiketin içindedir, İngilizcesi data-en'dedir.
     Sayfa açılınca Türkçe hâller hafızaya alınır; dil değişince yer değiştirir. */
  var I18N = {
    lang: 'tr',
    fns: [],
    on: function (fn) { this.fns.push(fn); },
    t: function (o) { return (o && o[this.lang] != null) ? o[this.lang] : (o ? o.tr : ''); }
  };

  safe('i18n-capture', function () {
    $$('[data-en-html]').forEach(function (el) { el.__tr = { html: el.innerHTML }; });
    $$('[data-en]').forEach(function (el) { if (!el.__tr) el.__tr = { text: el.textContent }; });
    $$('[data-en-aria]').forEach(function (el) { el.__trAria = el.getAttribute('aria-label'); });
    $$('[data-en-placeholder]').forEach(function (el) { el.__trPh = el.getAttribute('placeholder'); });
    $$('[data-en-alt]').forEach(function (el) { el.__trAlt = el.getAttribute('alt'); });
  });

  function applyLang(l, opts) {
    opts = opts || {};
    if (l !== 'tr' && l !== 'en') l = 'tr';
    I18N.lang = l;
    var en = (l === 'en');

    $$('[data-en-html]').forEach(function (el) {
      el.innerHTML = en ? el.getAttribute('data-en-html') : el.__tr.html;
    });
    $$('[data-en]').forEach(function (el) {
      if (el.hasAttribute('data-en-html') || !el.__tr) return;
      el.textContent = en ? el.getAttribute('data-en') : el.__tr.text;
    });
    $$('[data-en-aria]').forEach(function (el) {
      el.setAttribute('aria-label', en ? el.getAttribute('data-en-aria') : el.__trAria);
    });
    $$('[data-en-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', en ? el.getAttribute('data-en-placeholder') : el.__trPh);
    });
    $$('[data-en-alt]').forEach(function (el) {
      el.setAttribute('alt', en ? el.getAttribute('data-en-alt') : el.__trAlt);
    });
    $$('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l));
    });

    document.documentElement.lang = l;
    var seo = BG.seo && BG.seo[l];
    if (seo) {
      document.title = seo.title;
      var md = $('meta[name="description"]');
      if (md) md.setAttribute('content', seo.description);
    }

    /* Paylaşılabilir adres: İngilizce görünüm ?lang=en olur.
       canonical etiketi her zaman Türkçe ana sayfayı gösterir (çift içerik oluşmaz). */
    if (!opts.silent) {
      try {
        var u = new URL(window.location.href);
        if (en) u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang');
        history.replaceState(null, '', u.toString());
      } catch (e) { /* file:// gibi ortamlarda sessizce geç */ }
    }
    if (CFG.rememberLang) { try { localStorage.setItem('bg-lang', l); } catch (e) {} }

    I18N.fns.forEach(function (fn) { safe('lang-listener', fn); });
  }

  safe('i18n-buttons', function () {
    $$('.lang button').forEach(function (b) {
      b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang')); });
    });
    $$('[data-lang-link]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        applyLang(a.getAttribute('data-lang-link'));
        window.scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' });
      });
    });
  });

  /* ==== 2. CANLI SAAT ===============================================
     ABD ofisleri 09:00–17:00 ET açık. Pencereyi Türkiye saatine çevirir. */
  safe('clock', function () {
    function hm(tz, d) {
      return new Intl.DateTimeFormat('tr-TR', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
    }
    function partsIn(tz, d) {
      var f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false }).formatToParts(d);
      var o = {}; f.forEach(function (p) { o[p.type] = p.value; });
      return { h: +o.hour % 24, m: +o.minute, wd: o.weekday };
    }
    function tick() {
      var d = new Date(), L = I18N.lang;
      var ist = partsIn('Europe/Istanbul', d), et = partsIn('America/New_York', d);
      var eI = $('#tIst'), eF = $('#tFla');
      if (eI) eI.textContent = hm('Europe/Istanbul', d);
      if (eF) eF.textContent = hm('America/New_York', d);

      var offset = ist.h - et.h; if (offset < 0) offset += 24;
      var winStart = (9 + offset) % 24, winEnd = (17 + offset) % 24;
      var bar = $('#winBar');
      if (bar) {
        var s = winStart / 24 * 100, e = winEnd / 24 * 100;
        bar.style.left = s + '%';
        bar.style.width = (e > s ? (e - s) : (100 - s)) + '%';
      }
      var mk = $('#nowMark');
      if (mk) mk.style.left = ((ist.h + ist.m / 60) / 24 * 100) + '%';

      var weekend = (et.wd === 'Sat' || et.wd === 'Sun');
      var open = !weekend && et.h >= 9 && et.h < 17;
      var soon = !weekend && et.h >= 7 && et.h < 9;
      var pip = $('#pip'), vd = $('#verdict');
      if (pip) pip.style.background = open ? '#3F6B4A' : (soon ? '#9A6B22' : '#8A2F35');
      var w = pad(winStart) + ':00–' + pad(winEnd) + ':00';
      var msg;
      if (L === 'tr') {
        msg = open ? 'ABD ofislerimiz şu anda açık — hemen arayabilirsiniz. Türkiye saatiyle görüşme penceresi ' + w + '.'
          : (weekend ? 'Hafta sonu. Formu bırakın; ilk iş günü Türkçe dönüş yapılır. Türkiye saatiyle pencere ' + w + '.'
            : 'ABD ofisleri şu anda kapalı. Türkiye saatiyle uygun görüşme penceresi ' + w + ' — ya da İstanbul hattını arayın.');
      } else {
        msg = open ? 'Our US offices are open now — you can call straight away. The window in Turkish time is ' + w + '.'
          : (weekend ? 'It is the weekend. Leave the form and we reply in Turkish on the next business day. Turkish-time window: ' + w + '.'
            : 'Our US offices are closed. The workable window in Turkish time is ' + w + ' — or call the Istanbul line.');
      }
      if (vd) vd.textContent = msg;

      var hero = $('#heroClock');
      if (hero) {
        hero.textContent = (L === 'tr')
          ? 'İstanbul ' + hm('Europe/Istanbul', d) + ' · Florida ' + hm('America/New_York', d) + ' — ' + (open ? 'ofislerimiz açık' : 'ofis dışı, form 24 saat açık')
          : 'Istanbul ' + hm('Europe/Istanbul', d) + ' · Florida ' + hm('America/New_York', d) + ' — ' + (open ? 'offices open' : 'after hours, the form is always open');
      }
    }
    I18N.on(tick);
    tick();
    setInterval(tick, 20000);
  });

  /* ==== 3. VİZE EŞLEŞTİRİCİ =========================================
     Sorular ve sonuç metinleri: js/content.js → BG.matcher
     Hangi cevabın hangi sonuca gittiği: aşağıdaki decide() */
  safe('matcher', function () {
    var body = $('#mBody');
    if (!body || !BG.matcher) return;
    var MQ = BG.matcher.questions, MRES = BG.matcher.results;
    var ans = [], idx = 0;

    function queue() { return MQ.filter(function (q) { return !q.when || q.when(ans.slice()); }); }

    /* Kişiye özel değerlendirme yok: seçilen konu doğrudan ilgili bilgi kartını açar */
    function decide() { return ans[0]; }

    function el(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    }

    function render() {
      var L = I18N.lang, qs = queue();
      var stepEl = $('#mStep'), fill = $('#mFill'), crumb = $('#mCrumb');
      body.innerHTML = '';

      if (idx >= qs.length) {
        var r = MRES[decide()];
        stepEl.textContent = L === 'tr' ? 'Genel bilgi' : 'General information';
        fill.style.width = '100%';
        crumb.textContent = '';
        var box = el('div', 'm-res');
        box.appendChild(el('span', 'm-tag', r.tag[L]));
        box.appendChild(el('h3', null, r.title[L]));
        box.appendChild(el('p', 'm-why', r.why[L]));
        if (BG.matcher.sources) {
          var src = el('p', 'm-why', L === 'tr' ? 'Resmi kaynaklar: ' : 'Official sources: ');
          BG.matcher.sources.forEach(function (sObj, i) {
            if (i) src.appendChild(document.createTextNode(' · '));
            var lk = el('a', 'link', sObj.label);
            lk.href = sObj.href; lk.target = '_blank'; lk.rel = 'noopener noreferrer';
            src.appendChild(lk);
          });
          box.appendChild(src);
        }
        var acts = el('div', 'm-actions');
        var a1 = el('a', 'btn btn--gold', L === 'tr' ? 'Bilgilendirme görüşmesi talep et' : 'Request an information call');
        a1.href = '#contact';
        a1.addEventListener('click', function () {
          var msg = $('#leadForm textarea[name="msg"]');
          if (msg && !msg.value) msg.value = (L === 'tr' ? 'Bilgi almak istediğim konu: ' : 'Topic I would like information on: ') + r.title[L];
        });
        acts.appendChild(a1);
        var a2 = el('button', 'btn btn--ghost btn--ghost-dark', L === 'tr' ? 'Başka bir konu seç' : 'Choose another topic');
        a2.type = 'button';
        a2.addEventListener('click', function () { ans = []; idx = 0; render(); });
        acts.appendChild(a2);
        box.appendChild(acts);
        box.appendChild(el('p', 'm-dis', BG.matcher.note ? BG.matcher.note[L] : ''));
        body.appendChild(box);
        return;
      }

      var q = qs[idx];
      stepEl.textContent = L === 'tr' ? 'Konu seçin' : 'Choose a topic';
      fill.style.width = '50%';
      crumb.textContent = L === 'tr' ? 'Yalnızca genel bilgi' : 'General information only';
      body.appendChild(el('p', 'm-q', q[L]));
      var wrap = el('div', 'm-opts');
      q.opts.forEach(function (o) {
        var b = el('button', 'm-opt');
        b.type = 'button';
        b.appendChild(el('b', null, o.k));
        b.appendChild(el('span', null, o[L]));
        b.addEventListener('click', function () {
          ans[idx] = o.v; idx++; render();
          var first = body.querySelector('button, a');
          if (first) first.focus({ preventScroll: true });
          var m = $('#matcher');
          if (m && m.getBoundingClientRect().top < -40) m.scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth', block: 'start' });
        });
        wrap.appendChild(b);
      });
      body.appendChild(wrap);
    }
    I18N.on(render);
    render();
  });

  /* ==== 4. İLETİŞİM FORMU ===========================================
     CFG.formEndpoint doluysa oraya gönderir; boşsa e-posta uygulamasını açar. */
  safe('form', function () {
    var f = $('#leadForm');
    if (!f) return;
    var out = $('#formOut');
    var btn = f.querySelector('button[type="submit"]');

    function say(text, isError) {
      out.hidden = false;
      out.className = 'sent' + (isError ? ' is-error' : '');
      out.textContent = text;
    }
    function T(tr, en) { return I18N.lang === 'tr' ? tr : en; }

    /* ---- Alan doğrulama: tüm alanlar zorunlu, telefon ülke kodu ile ---- */
    function digitsOf(v) { return v.replace(/\D/g, ''); }
    /* Yazılan numarayı +ÜLKE... biçimine çevirir; 00 ile başlayanı + kabul eder. */
    function normPhone(v) {
      v = v.trim().replace(/[\s().\-\/]/g, '');
      if (/^00\d/.test(v)) v = '+' + v.slice(2);
      return v;
    }
    /* Hata metni döner; numara geçerliyse '' döner. */
    function phoneError(raw) {
      var v = normPhone(raw);
      if (!v) return T('Telefon numarası zorunludur.', 'Phone number is required.');
      if (!/^\+?\d+$/.test(v)) return T('Telefon numarasında yalnızca rakam ve + kullanın.', 'Use only digits and + in the phone number.');
      if (v.charAt(0) !== '+') {
        if (/^0?5\d{9}$/.test(v)) return T('Lütfen ülke kodunu ekleyin: Türkiye için +90 ile başlayın (ör. +90 532 123 45 67).', 'Please add the country code: for Turkey start with +90 (e.g. +90 532 123 45 67).');
        return T('Lütfen numarayı ülke kodu ile, + işaretiyle başlayarak yazın (ör. +90 532 123 45 67 veya +1 904 236 5317).', 'Please write the number with its country code, starting with + (e.g. +90 532 123 45 67 or +1 904 236 5317).');
      }
      var d = digitsOf(v);
      if (d.indexOf('90') === 0) {
        var n = d.slice(2);
        if (n.charAt(0) === '0') return T('+90\'dan sonra başta 0 olmadan yazın (ör. +90 532 123 45 67).', 'After +90, drop the leading 0 (e.g. +90 532 123 45 67).');
        if (n.length !== 10) return T('Türkiye numarası +90\'dan sonra 10 haneli olmalı; şu an ' + n.length + ' hane girdiniz.', 'A Turkish number needs 10 digits after +90; you entered ' + n.length + '.');
        if (!/^[2-5]/.test(n)) return T('Türkiye numarası 5 (cep) veya 2, 3, 4 (sabit hat) ile başlamalı.', 'A Turkish number should start with 5 (mobile) or 2, 3, 4 (landline).');
        return '';
      }
      if (d.charAt(0) === '1') {
        var u = d.slice(1);
        if (u.length !== 10) return T('ABD/Kanada numarası +1\'den sonra 10 haneli olmalı (alan kodu + numara); şu an ' + u.length + ' hane girdiniz.', 'A US/Canada number needs 10 digits after +1 (area code + number); you entered ' + u.length + '.');
        if (!/^[2-9]\d{2}[2-9]/.test(u)) return T('Geçerli bir ABD alan kodu yazın (ör. +1 904 236 5317).', 'Enter a valid US area code (e.g. +1 904 236 5317).');
        return '';
      }
      if (d.indexOf('994') === 0) {
        if (d.slice(3).length !== 9) return T('Azerbaycan numarası +994\'ten sonra 9 haneli olmalı.', 'An Azerbaijan number needs 9 digits after +994.');
        return '';
      }
      if (d.length < 8 || d.length > 15) return T('Numara ülke kodu dahil 8–15 hane olmalı. Lütfen kontrol edin.', 'The number should be 8–15 digits including the country code. Please check it.');
      return '';
    }
    function fieldError(el) {
      var v = (el.value || '').trim();
      switch (el.name) {
        case 'name':
          if (!v) return T('Ad soyad zorunludur.', 'Full name is required.');
          if (v.split(/\s+/).length < 2 || v.replace(/[^A-Za-zÇĞİÖŞÜçğıöşüƏəÂâÎîÛû]/g, '').length < 4) return T('Lütfen adınızı ve soyadınızı birlikte yazın.', 'Please enter your first and last name.');
          return '';
        case 'phone': return phoneError(el.value || '');
        case 'email':
          if (!v) return T('E-posta zorunludur.', 'Email is required.');
          if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v)) return T('Geçerli bir e-posta adresi yazın (ör. ad@ornek.com).', 'Enter a valid email address (e.g. name@example.com).');
          return '';
        case 'topic': return v ? '' : T('Lütfen bir konu seçin.', 'Please select a subject.');
        case 'msg':
          if (!v) return T('Lütfen konunuzu kısaca yazın.', 'Please describe your matter briefly.');
          if (v.length < 10) return T('Biraz daha ayrıntı yazın (en az 10 karakter).', 'Please add a little more detail (at least 10 characters).');
          return '';
      }
      return '';
    }
    function showErr(el, msg) {
      var box = document.getElementById('err-' + el.name);
      if (msg) { el.setAttribute('aria-invalid', 'true'); } else { el.removeAttribute('aria-invalid'); }
      if (box) { box.textContent = msg; box.hidden = !msg; }
      return !msg;
    }
    var FIELDS = ['name', 'phone', 'email', 'topic', 'msg'];
    FIELDS.forEach(function (k) {
      var el = f.elements[k];
      if (!el) return;
      /* Ayrılınca kontrol et; hata görünüyorsa yazarken anında güncelle */
      el.addEventListener('blur', function (ev) {
        /* Gönder'e basılırken hata metni butonu kaydırıp tıklamayı boşa düşürmesin: o durumda kontrolü submit yapar */
        if (ev.relatedTarget && ev.relatedTarget.type === 'submit') return;
        if (el.value.trim() || el.getAttribute('aria-invalid')) showErr(el, fieldError(el));
      });
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () {
        if (el.getAttribute('aria-invalid') === 'true') showErr(el, fieldError(el));
      });
    });
    var ph = f.elements.phone;
    if (ph) ph.addEventListener('blur', function (ev) { if (ev.relatedTarget && ev.relatedTarget.type === 'submit') return; if (ph.value.trim() && !phoneError(ph.value)) ph.value = normPhone(ph.value); });
    f.addEventListener('change', function (e) {
      if (e.target.name === 'yurtdisi' && e.target.checked) { e.target.removeAttribute('aria-invalid'); out.hidden = true; }
    });

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = f.elements.name, email = f.elements.email;
      var bad = [];
      FIELDS.forEach(function (k) { var el = f.elements[k]; if (el && !showErr(el, fieldError(el))) bad.push(el); });
      if (bad.length) {
        bad[0].focus();
        say(T('Lütfen işaretli ' + (bad.length > 1 ? bad.length + ' alanı' : 'alanı') + ' düzeltin; tüm alanlar zorunludur.',
              'Please fix the highlighted field' + (bad.length > 1 ? 's' : '') + '; all fields are required.'), true);
        return;
      }
      f.elements.phone.value = normPhone(f.elements.phone.value);
      var yd = f.elements.yurtdisi;
      if (yd && !yd.checked) {
        yd.setAttribute('aria-invalid', 'true');
        yd.focus();
        say(T('Form ile gönderim için bu onay gereklidir. Dilerseniz bize ' + (CFG.email || 'e-posta') + ' adresinden veya telefonla da ulaşabilirsiniz.',
              'This consent is required to send the form. You can also reach us at ' + (CFG.email || 'our email') + ' or by phone.'), true);
        return;
      }
      /* bot tuzağı: görünmez alan doluysa sessizce "başarılı" de */
      if (f.elements.website && f.elements.website.value) {
        say(T('Teşekkürler.', 'Thank you.')); f.reset(); return;
      }

      var first = name.value.trim().split(/\s+/)[0];
      if (CFG.formEndpoint) {
        btn.disabled = true;
        /* E-postada okunaklı görünsün diye alanlar Türkçe adlarla gönderilir */
        var parts = name.value.trim().split(/\s+/);
        var soyad = parts.length > 1 ? parts.pop() : '';
        var ad = parts.join(' ');
        var tsel = f.elements.topic;
        var konu = tsel ? tsel.options[tsel.selectedIndex].text : '';
        var payload = new URLSearchParams();
        payload.set('_subject', 'Bilgilendirme görüşmesi talebi: ' + name.value.trim() + (konu ? ' — ' + konu : ''));
        payload.set('_replyto', email.value.trim());
        payload.set('Ad', ad);
        payload.set('Soyad', soyad || '-');
        payload.set('Telefon', f.elements.phone.value.trim());
        payload.set('E-posta', email.value.trim());
        payload.set('Konu', konu);
        payload.set('Mesaj', f.elements.msg.value.trim());
        payload.set('Yurt dışı aktarım açık rızası', 'Evet');
        payload.set('Ticari ileti izni', f.elements.ticari && f.elements.ticari.checked ? 'Evet' : 'Hayır');
        fetch(CFG.formEndpoint, { method: 'POST', body: payload.toString(), headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' } })
          .then(function (r) {
            if (!r.ok) throw new Error(r.status);
            say(T(first + ', talebiniz alındı. İş günlerinde 24 saat içinde Türkçe dönüş yapacağız.',
                  first + ', your request has been received. We will reply in Turkish within 24 hours on business days.'));
            if (window.bgTrack) window.bgTrack('form');
            f.reset();
          })
          .catch(function () {
            say(T('Gönderim tamamlanamadı. Lütfen ' + (CFG.email || '') + ' adresine yazın ya da bizi arayın.',
                  'The request could not be sent. Please email ' + (CFG.email || '') + ' or call us.'), true);
          })
          .then(function () { btn.disabled = false; });
      } else {
        var sel = f.elements.topic;
        var subject = T('Bilgilendirme görüşmesi talebi', 'Information call request') + ' — ' + (sel ? sel.options[sel.selectedIndex].text : '');
        var lines = [
          T('Ad Soyad', 'Name') + ': ' + name.value.trim(),
          T('Telefon', 'Phone') + ': ' + (f.elements.phone.value || '-'),
          T('E-posta', 'Email') + ': ' + email.value.trim(),
          '',
          f.elements.msg.value || ''
        ];
        window.location.href = 'mailto:' + (CFG.email || '') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
        say(T(first + ', e-posta uygulamanız açıldı. Mesajı gönderdiğinizde talebiniz bize ulaşır.',
              first + ', your email app has opened. Your request reaches us once you send that message.'));
      }
    });
  });

  /* ==== 5. BÖLÜM GEÇİŞLERİ + 3D KART EĞİMİ ========================== */
  safe('reveal', function () {
    var els = $$('.rv');
    if (REDUCE || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.remove('pending'); });
    } else {
      document.documentElement.classList.add('rv-on');
      var io = new IntersectionObserver(function (rows) {
        rows.forEach(function (r) {
          if (r.isIntersecting) { r.target.classList.remove('pending'); io.unobserve(r.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      els.forEach(function (el) { io.observe(el); });
      setTimeout(function () {
        els.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.remove('pending'); });
      }, 60);
      /* bağlantıyla doğrudan bir bölüme gelindiğinde içerik gizli kalmasın */
      window.addEventListener('hashchange', function () {
        var t = document.getElementById(location.hash.slice(1));
        if (t) $$('.rv.pending', t).forEach(function (el) { el.classList.remove('pending'); });
      });
    }

    if (!REDUCE && HOVER) {
      $$('.vcard, .office').forEach(function (card) {
        card.addEventListener('pointermove', function (e) {
          var r = card.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = 'perspective(900px) rotateX(' + (-py * 3.4) + 'deg) rotateY(' + (px * 4.2) + 'deg) translateZ(3px)';
        });
        card.addEventListener('pointerleave', function () { card.style.transform = ''; });
      });
    }
  });

  /* ==== 6. OKUMA İLERLEME ÇUBUĞU ==================================== */
  safe('progress', function () {
    var bar = $('#prog');
    if (!bar) return;
    var queued = false;
    function upd() {
      queued = false;
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, window.scrollY / h * 100) : 0) + '%';
    }
    function req() { if (!queued) { queued = true; requestAnimationFrame(upd); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    upd();
  });

  /* ==== 7. SAYAÇLAR (18 · 9 · 24 · 4) =============================== */
  safe('counters', function () {
    var els = $$('[data-count]');
    if (!els.length || REDUCE || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (rows) {
      rows.forEach(function (r) {
        if (!r.isIntersecting) return;
        io.unobserve(r.target);
        var el = r.target, to = parseInt(el.getAttribute('data-count'), 10);
        if (!(to > 0)) return;
        var t0 = performance.now(), dur = 850;
        (function step(now) {
          var f = Math.min(1, (now - t0) / dur);
          el.textContent = String(Math.round(to * (1 - Math.pow(1 - f, 3))));
          if (f < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.4 });
    els.forEach(function (el) { io.observe(el); });
  });

  /* ==== 8. 3D PLAKET VE MÜHÜR (fareyle eğim + ışık yansıması) ======= */
  function pointerTilt(wrapId, innerId, sheenId, calc, rest) {
    var wrap = document.getElementById(wrapId), inner = document.getElementById(innerId), sheen = document.getElementById(sheenId);
    if (!wrap || !inner || REDUCE || !HOVER) return;
    wrap.addEventListener('pointermove', function (e) {
      var r = wrap.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      inner.style.transform = calc(px, py);
      if (sheen) {
        sheen.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        sheen.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      }
    });
    wrap.addEventListener('pointerleave', function () {
      inner.style.transform = '';
      if (sheen) { sheen.style.setProperty('--mx', rest[0]); sheen.style.setProperty('--my', rest[1]); }
    });
  }
  safe('plaque', function () {
    pointerTilt('plaque', 'plaqueIn', 'plaqueSheen', function (px, py) {
      return 'rotateX(' + (9 + (0.5 - py) * 11).toFixed(2) + 'deg) rotateY(' + (-11 + (px - 0.5) * 20).toFixed(2) + 'deg)';
    }, ['26%', '20%']);
  });
  safe('seal', function () {
    pointerTilt('seal', 'sealIn', 'sealSheen', function (px, py) {
      return 'rotateX(' + ((0.5 - py) * 15).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 17).toFixed(2) + 'deg)';
    }, ['30%', '24%']);
  });

  /* ==== 9. 3D PASAPORT ==============================================
     Sayfa içerikleri: js/content.js → BG.passport
     Çevirme: oklar, noktalar, klavye ← →, dokunmatikte kaydırma */
  safe('passport', function () {
    var book = $('#ppBook'), PP = BG.passport;
    if (!book || !PP || !PP.length) return;
    var els = {
      kicker: $('#ppKicker'), title: $('#ppTitle'), sub: $('#ppSub'), facts: $('#ppFacts'),
      code: $('#ppCode'), stamp: $('#ppStampSub'), note: $('#ppNote'),
      folL: $('#ppFolL'), folR: $('#ppFolR'), dots: $('#ppDots'), turn: $('#ppTurn')
    };
    var i = 0, busy = false;

    function render() {
      var r = PP[i], d = r[I18N.lang] || r.tr;
      els.kicker.textContent = d.kicker;
      els.title.textContent = d.title;
      els.sub.textContent = d.sub;
      els.code.textContent = r.code;
      els.stamp.textContent = d.stamp;
      els.note.textContent = d.note;
      els.folL.textContent = pad(i * 2 + 1);
      els.folR.textContent = pad(i * 2 + 2);
      els.facts.innerHTML = '';
      d.facts.forEach(function (f) {
        var row = document.createElement('div');
        var dt = document.createElement('dt'); dt.textContent = f[0];
        var dd = document.createElement('dd'); dd.textContent = f[1];
        row.appendChild(dt); row.appendChild(dd); els.facts.appendChild(row);
      });
      $$('button', els.dots).forEach(function (b, n) { b.setAttribute('aria-current', String(n === i)); });
    }

    function show(n, dir) {
      n = (n + PP.length) % PP.length;
      if (n === i || busy) return;
      if (!dir || REDUCE) { i = n; render(); return; }
      busy = true;
      var t = els.turn;
      t.className = 'pp-turn ' + dir;
      void t.offsetWidth;
      t.classList.add('go');
      setTimeout(function () { i = n; render(); }, 300);
      setTimeout(function () { t.className = 'pp-turn'; busy = false; }, 650);
    }

    els.dots.innerHTML = '';
    PP.forEach(function (r, n) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pp-dot';
      b.setAttribute('aria-label', r.code);
      b.addEventListener('click', function () { show(n, n > i ? 'fwd' : 'back'); });
      els.dots.appendChild(b);
    });
    $('#ppNext').addEventListener('click', function () { show(i + 1, 'fwd'); });
    $('#ppPrev').addEventListener('click', function () { show(i - 1, 'back'); });

    var pp = $('#pp');
    pp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1, 'fwd'); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1, 'back'); }
    });

    var sx = null, sy = null;
    pp.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    pp.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) show(dx < 0 ? i + 1 : i - 1, dx < 0 ? 'fwd' : 'back');
      sx = sy = null;
    }, { passive: true });

    if (!REDUCE && HOVER) {
      pp.addEventListener('pointermove', function (e) {
        var r = pp.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        book.style.transform = 'rotateX(' + (7 - py * 7).toFixed(2) + 'deg) rotateY(' + (-8 + px * 11).toFixed(2) + 'deg)';
      });
      pp.addEventListener('pointerleave', function () { book.style.transform = ''; });
    }

    I18N.on(render);
    render();
  });

  /* ==== 10. 3D KÜRE ==================================================
     Kendi kendine döner; fareyle/parmakla sürüklenebilir. Ekranda değilken
     ve sekme arka plandayken durur (pil ve hız için). Şehirler: content.js */
  safe('globe', function () {
    var cv = $('#globe'), shell = $('#globeShell');
    if (!cv || !shell || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var DPR = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, R = 0, cx = 0, cy = 0;
    var CITIES = (BG.globe && BG.globe.cities) || [];
    if (!CITIES.length) return;
    var HUB = CITIES.filter(function (c) { return c.hub; })[0] || CITIES[0];

    var TURKEY = [[26.0,40.1],[27.0,40.6],[28.0,41.0],[29.1,41.2],[31.0,41.9],[33.2,42.0],[35.2,42.0],[36.3,41.4],[38.4,41.0],[40.2,41.4],[41.6,41.5],[43.5,41.1],[44.8,39.7],[44.3,37.9],[42.4,37.2],[40.0,37.1],[37.2,36.8],[36.2,36.0],[35.6,36.6],[34.0,36.3],[32.5,36.3],[31.0,36.8],[30.1,36.2],[29.0,36.7],[28.0,36.6],[27.3,37.1],[26.4,38.3],[26.9,38.6],[26.4,39.0],[26.2,39.7],[26.0,40.1]];
    var USEAST = [[-88.1,30.4],[-86.0,30.3],[-84.3,30.1],[-83.2,29.5],[-82.8,28.6],[-82.6,27.6],[-82.1,26.6],[-81.4,25.6],[-80.6,25.2],[-80.1,26.3],[-80.4,27.4],[-80.8,28.3],[-81.2,29.4],[-81.4,30.4],[-81.1,31.6],[-80.3,32.4],[-79.1,33.4],[-77.6,34.4],[-76.2,35.1],[-75.6,36.0],[-75.9,37.2],[-74.6,38.9],[-74.0,40.0],[-73.8,40.9]];

    function size() {
      var r = cv.getBoundingClientRect();
      W = Math.max(240, r.width); H = Math.max(240, r.height);
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      R = Math.min(W, H) * 0.40; cx = W / 2; cy = H / 2;
    }

    var TILT = -14 * Math.PI / 180;
    function toXYZ(la, lo, rot) {
      var p = la * Math.PI / 180, t = (lo + rot) * Math.PI / 180;
      var x = Math.cos(p) * Math.sin(t), y = Math.sin(p), z = Math.cos(p) * Math.cos(t);
      return { x: cx + x * R, y: cy - (y * Math.cos(TILT) - z * Math.sin(TILT)) * R, z: y * Math.sin(TILT) + z * Math.cos(TILT) };
    }
    function poly(pts, rot, stroke, width, close) {
      var started = false;
      ctx.lineWidth = width; ctx.strokeStyle = stroke;
      ctx.beginPath();
      for (var i = 0; i < pts.length; i++) {
        var p = toXYZ(pts[i][1], pts[i][0], rot);
        if (p.z <= 0.02) { started = false; continue; }
        if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y);
      }
      if (close && started) ctx.closePath();
      ctx.stroke();
    }

    var DOTS = (function () {
      var n = 620, out = [], ga = Math.PI * (3 - Math.sqrt(5));
      for (var i = 0; i < n; i++) {
        var y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(Math.max(0, 1 - y * y)), th = ga * i;
        out.push([Math.atan2(Math.sin(th) * r, Math.cos(th) * r) * 180 / Math.PI, Math.asin(y) * 180 / Math.PI]);
      }
      return out;
    })();

    function vec(la, lo) {
      var p = la * Math.PI / 180, t = lo * Math.PI / 180;
      return [Math.cos(p) * Math.sin(t), Math.sin(p), Math.cos(p) * Math.cos(t)];
    }
    function arcPts(a, b) {
      var v1 = vec(a.la, a.lo), v2 = vec(b.la, b.lo);
      var d = Math.acos(Math.max(-1, Math.min(1, v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2])));
      var out = [], N = 54, s = Math.sin(d);
      for (var i = 0; i <= N; i++) {
        var f = i / N;
        var w1 = s < 1e-6 ? 1 - f : Math.sin((1 - f) * d) / s;
        var w2 = s < 1e-6 ? f : Math.sin(f * d) / s;
        var x = v1[0] * w1 + v2[0] * w2, y = v1[1] * w1 + v2[1] * w2, z = v1[2] * w1 + v2[2] * w2;
        var m = Math.sqrt(x * x + y * y + z * z), lift = 1 + 0.20 * Math.sin(Math.PI * f);
        out.push([x / m * lift, y / m * lift, z / m * lift]);
      }
      return out;
    }
    var ARCS = CITIES.filter(function (c) { return c !== HUB; }).map(function (c) { return arcPts(HUB, c); });

    function proj(v, rot) {
      var t = rot * Math.PI / 180;
      var x = v[0] * Math.cos(t) + v[2] * Math.sin(t);
      var z = -v[0] * Math.sin(t) + v[2] * Math.cos(t);
      var y = v[1];
      return { x: cx + x * R, y: cy - (y * Math.cos(TILT) - z * Math.sin(TILT)) * R, z: y * Math.sin(TILT) + z * Math.cos(TILT) };
    }

    var ROT_START = 22;
    var DEG_PER_MS = 360 / ((CFG.globeSecondsPerTurn || 28) * 1000);
    var clock = 0, last = null;          /* yalnızca görünürken ilerleyen zaman */
    var drag = 0, vel = 0, dragging = false, lastX = 0, lastT = 0;
    var painted = false, raf = null, visible = true;

    function draw(now) {
      var dt = last === null ? 16 : Math.min(50, now - last);
      last = now;
      if (!REDUCE) clock += dt;
      if (!dragging && Math.abs(vel) > 0.001) { drag += vel * dt; vel *= Math.pow(0.94, dt / 16); }
      var rot = ROT_START + clock * DEG_PER_MS + drag;
      rot = ((rot + 180) % 360 + 360) % 360 - 180;

      ctx.clearRect(0, 0, W, H);

      var g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R * 1.5);
      g.addColorStop(0, 'rgba(138,47,53,.34)'); g.addColorStop(0.55, 'rgba(95,8,15,.14)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.5, 0, 6.284); ctx.fill();

      var sg = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.05, cx, cy, R);
      sg.addColorStop(0, 'rgba(74,10,17,.92)'); sg.addColorStop(1, 'rgba(20,3,5,.96)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.284); ctx.fill();

      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(205,173,125,.42)';
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.284); ctx.stroke();

      for (var i = 0; i < DOTS.length; i++) {
        var p = toXYZ(DOTS[i][1], DOTS[i][0], rot);
        if (p.z <= 0.03) continue;
        ctx.fillStyle = 'rgba(205,173,125,' + (0.05 + p.z * 0.20).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, 0.9 + p.z * 0.7, 0, 6.284); ctx.fill();
      }

      for (var la = -60; la <= 60; la += 30) {
        var pts = []; for (var a2 = -180; a2 <= 180; a2 += 4) pts.push([a2, la]);
        poly(pts, rot, 'rgba(205,173,125,.16)', 1, false);
      }
      for (var lo = -180; lo < 180; lo += 30) {
        var mp = []; for (var b2 = -88; b2 <= 88; b2 += 4) mp.push([lo, b2]);
        poly(mp, rot, 'rgba(205,173,125,.12)', 1, false);
      }

      poly(TURKEY, rot, 'rgba(233,214,190,.92)', 1.5, true);
      poly(USEAST, rot, 'rgba(233,214,190,.92)', 1.5, false);

      for (var k = 0; k < ARCS.length; k++) {
        var seg = ARCS[k], started = false;
        ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(205,173,125,.62)';
        ctx.beginPath();
        for (var j = 0; j < seg.length; j++) {
          var q = proj(seg[j], rot);
          if (q.z <= -0.06) { started = false; continue; }
          if (!started) { ctx.moveTo(q.x, q.y); started = true; } else ctx.lineTo(q.x, q.y);
        }
        ctx.stroke();
        if (!REDUCE) {
          var ph = (clock / 2600 + k * 0.13) % 1;
          var pp = proj(seg[Math.min(seg.length - 1, Math.floor(ph * (seg.length - 1)))], rot);
          if (pp.z > -0.04) {
            ctx.fillStyle = 'rgba(247,232,208,.95)';
            ctx.beginPath(); ctx.arc(pp.x, pp.y, 2.1, 0, 6.284); ctx.fill();
            ctx.fillStyle = 'rgba(205,173,125,.22)';
            ctx.beginPath(); ctx.arc(pp.x, pp.y, 5.4, 0, 6.284); ctx.fill();
          }
        }
      }

      ctx.font = '600 10.5px Archivo, Arial, sans-serif';
      for (var c = 0; c < CITIES.length; c++) {
        var C = CITIES[c], m = toXYZ(C.la, C.lo, rot);
        if (m.z <= 0.05) continue;
        var big = !!C.hub;
        ctx.fillStyle = big ? 'rgba(250,238,220,.98)' : 'rgba(205,173,125,' + (0.45 + m.z * 0.5).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(m.x, m.y, big ? 3.4 : 2.1, 0, 6.284); ctx.fill();
        if (big && !REDUCE) {
          var ph2 = (clock / 1600) % 1;
          ctx.strokeStyle = 'rgba(250,238,220,.4)'; ctx.lineWidth = 1;
          ctx.globalAlpha = Math.max(0, 1 - ph2);
          ctx.beginPath(); ctx.arc(m.x, m.y, 3.4 + ph2 * 11, 0, 6.284); ctx.stroke();
          ctx.globalAlpha = 1;
        }
        if (C.label) {
          ctx.fillStyle = 'rgba(240,226,208,' + (big ? 0.96 : 0.66) + ')';
          ctx.fillText(I18N.t(C), m.x + 11, m.y + 3.6);
        }
      }

      /* Gerçek bir çizim oluştuğunda yedek SVG küreyi gizle */
      if (!painted && cv.width > 40) { painted = true; shell.classList.add('js-globe'); }
    }

    function loop(now) {
      try { draw(now); }
      catch (err) { if (window.console) console.warn('globe', err); shell.classList.remove('js-globe'); raf = null; return; }
      raf = (visible && !document.hidden && (!REDUCE || dragging || Math.abs(vel) > 0.001)) ? requestAnimationFrame(loop) : null;
    }
    function start() { if (!raf) { last = null; raf = requestAnimationFrame(loop); } }

    /* sürükleyerek çevirme */
    shell.addEventListener('pointerdown', function (e) {
      dragging = true; vel = 0; lastX = e.clientX; lastT = performance.now();
      shell.classList.add('is-dragging');
      try { shell.setPointerCapture(e.pointerId); } catch (x) {}
      start();
    });
    shell.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var now = performance.now(), dx = e.clientX - lastX, dt = Math.max(1, now - lastT);
      var deg = dx * (180 / Math.max(200, R * 2));
      drag += deg; vel = deg / dt;
      lastX = e.clientX; lastT = now;
    });
    function end() { if (dragging) { dragging = false; shell.classList.remove('is-dragging'); start(); } }
    shell.addEventListener('pointerup', end);
    shell.addEventListener('pointercancel', end);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (rows) {
        visible = rows[0].isIntersecting;
        if (visible) start();
      }).observe(shell);
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });

    function resize() { size(); if (!raf) draw(performance.now()); }
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(shell);
    else window.addEventListener('resize', resize);
    I18N.on(function () { if (!raf) draw(performance.now()); });

    size();
    start();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize).catch(function () {});
  });

  /* ==== 11. DOKUNMATİK EKRANDA 3D ====================================
     Telefonda fare olmadığı için plaket, mühür, portre ve pasaport
     sayfa kaydırıldıkça hafifçe döner. Kapatmak: content.js → touchTilt:false */
  safe('touch-tilt', function () {
    if (HOVER || REDUCE || CFG.touchTilt === false) return;
    var items = [
      { el: $('#plaqueIn'), sheen: $('#plaqueSheen'), f: function (p) { return 'rotateX(' + (9 - p * 9).toFixed(2) + 'deg) rotateY(' + (-11 + p * 14).toFixed(2) + 'deg)'; } },
      { el: $('#sealIn'), sheen: $('#sealSheen'), f: function (p) { return 'rotateX(' + (-p * 8).toFixed(2) + 'deg) rotateY(' + (p * 24).toFixed(2) + 'deg)'; } },
      { el: $('.portrait-frame'), f: function (p) { return 'rotateX(' + (p * 4).toFixed(2) + 'deg) rotateY(' + (-p * 7).toFixed(2) + 'deg)'; } },
      { el: $('#ppBook'), wide: true, f: function (p) { return 'rotateX(' + (5 - p * 5).toFixed(2) + 'deg) rotateY(' + (-6 + p * 9).toFixed(2) + 'deg)'; } }
    ].filter(function (it) { return it.el; });
    if (!items.length) return;
    var queued = false;
    function upd() {
      queued = false;
      var vh = window.innerHeight;
      items.forEach(function (it) {
        if (it.wide && window.innerWidth <= 640) { it.el.style.transform = ''; return; }
        var r = it.el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = Math.max(-1, Math.min(1, ((r.top + r.height / 2) - vh / 2) / (vh / 2)));
        it.el.style.transform = it.f(p);
        if (it.sheen) {
          it.sheen.style.setProperty('--mx', (50 - p * 35).toFixed(1) + '%');
          it.sheen.style.setProperty('--my', (40 + p * 25).toFixed(1) + '%');
        }
      });
    }
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  });

  /* ==== 12. MOBİL MENÜ ============================================== */
  safe('mobile-nav', function () {
    var btn = $('.nav-toggle'), nav = $('#mainNav');
    if (!btn || !nav) return;
    function set(open) {
      btn.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    }
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { set(false); btn.focus(); }
    });
  });

  /* ==== 13. MENÜDE AKTİF BÖLÜM ====================================== */
  safe('active-nav', function () {
    if (!('IntersectionObserver' in window)) return;
    var links = $$('nav.main a[href^="#"]');
    var map = {};
    links.forEach(function (a) { var s = document.getElementById(a.getAttribute('href').slice(1)); if (s) map[s.id] = a; });
    var io = new IntersectionObserver(function (rows) {
      rows.forEach(function (r) {
        if (!r.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        if (map[r.target.id]) map[r.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  });

  /* ==== 14. SSS → ARAMA MOTORU VERİSİ (FAQPage) ======================
     index.html'deki #sss sorularından otomatik üretilir; ayrıca düzenlemeyin. */
  /* SSS yapısal verisi artık <head> içindeki JSON-LD'de sabit olarak yer alır
     (JavaScript çalıştırmayan tarayıcılar ve yapay zekâ botları da görebilsin diye).
     SSS'de bir soruyu değiştirirseniz oradaki FAQPage bölümünü de güncelleyin. */

  /* ==== 15. WHATSAPP + YIL ========================================== */
  safe('whatsapp', function () {
    var a = $('#waLink');
    if (!a || !CFG.whatsapp) return;
    function upd() {
      var text = CFG.whatsappText ? I18N.t(CFG.whatsappText) : '';
      a.href = 'https://wa.me/' + String(CFG.whatsapp).replace(/\D/g, '') + (text ? '?text=' + encodeURIComponent(text) : '');
      a.target = '_blank';
      a.rel = 'noopener';
    }
    I18N.on(upd);
    upd();
  });
  safe('year', function () { var y = $('#year'); if (y) y.textContent = String(new Date().getFullYear()); });

  /* ---- Başlangıç dili: ?lang=en → kayıtlı tercih → varsayılan ---- */
  safe('i18n-start', function () {
    var l = null;
    try { l = new URL(window.location.href).searchParams.get('lang'); } catch (e) {}
    if (!l && CFG.rememberLang) { try { l = localStorage.getItem('bg-lang'); } catch (e) {} }
    l = l || CFG.defaultLang || 'tr';
    if (l !== 'tr') applyLang(l, { silent: true });
  });
})();
