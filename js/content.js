/* =====================================================================
   BOYER GLOBAL — content.js
   ---------------------------------------------------------------------
   Bu dosya sitenin "ayar ve içerik" dosyasıdır. Kod bilmeden düzenlenebilir:
   tırnak içindeki metinleri değiştirin, virgüllere ve parantezlere dokunmayın.

   İÇİNDEKİLER
   1. CONFIG    — alan adı, WhatsApp, form gönderim adresi, küre hızı
   2. SEO       — dil değişince sekmede görünen başlık ve açıklama
   3. GLOBE     — 3D küre üzerindeki şehirler
   4. MATCHER   — "ABD Vize Türleri Bilgilendirme Aracı" konuları ve bilgi kartları
   5. PASSPORT  — 3D pasaporttaki sekiz sayfa

   Sayfadaki diğer tüm metinler doğrudan index.html içindedir:
   Türkçe metin etiketin içinde, İngilizcesi aynı etiketin data-en="..." özelliğinde.
   ===================================================================== */
var BG = window.BG = {};

/* ---------------------------------------------------------------------
   1. CONFIG
   --------------------------------------------------------------------- */
BG.config = {
  siteUrl: 'https://boyerglobal.com/',

  /* Form gönderim adresi ayarlanmamışsa talepler bu adrese e-postayla hazırlanır */
  email: 'info@boyerglobal.com',

  /* WhatsApp numarası: ülke koduyla, yalnızca rakam. Örn. '905321234567'
     Boş bırakılırsa buton iletişim formuna kaydırır. */
  whatsapp: '905326150150',
  whatsappText: { tr: 'Merhaba, ABD vize süreçleri hakkında bilgi almak istiyorum.',
                  en: 'Hello, I would like information about US visa processes.' },

  /* Form gönderim adresi. Formspree, Getform, Basin veya kendi sunucunuz olabilir.
     Örn. 'https://formspree.io/f/abcdwxyz'. Boş bırakılırsa form, ziyaretçinin
     e-posta uygulamasını yukarıdaki adrese doldurulmuş bir mesajla açar. */
  formEndpoint: 'https://formspree.io/f/xrpqpjrd',

  /* Varsayılan dil ve kullanıcının seçimini hatırlama */
  defaultLang: 'tr',
  rememberLang: true,

  /* 3D küre: bir tam turun kaç saniye sürdüğü (küçük sayı = daha hızlı) */
  globeSecondsPerTurn: 28,

  /* 3D efektlerin dokunmatik cihazlarda kaydırmayla hareket etmesi */
  touchTilt: true
};

/* ---------------------------------------------------------------------
   2. SEO — dil değişince güncellenen sekme başlığı ve açıklama
   (Türkçe değerler index.html <head> içindekilerle aynı tutulmalı)
   --------------------------------------------------------------------- */
BG.seo = {
  tr: {
    title: 'ABD Vize Süreçleri Hakkında Bilgilendirme | Boyer Global',
    description: 'Boyer Global ile ABD vize süreçlerine ilişkin genel bilgiler, belge organizasyonu, çeviri koordinasyonu ve Türkçe idari destek hizmetlerini inceleyin.'
  },
  en: {
    title: 'Information on US Visa Processes | Boyer Global',
    description: 'Explore general information on US visa processes, document organisation, translation coordination and administrative support in Turkish with Boyer Global.'
  }
};

/* ---------------------------------------------------------------------
   3. GLOBE — 3D küredeki şehirler (la = enlem, lo = boylam)
   hub: merkez şehir (bağlantılar buradan çıkar) · label: adı yazılsın mı
   --------------------------------------------------------------------- */
BG.globe = {
  cities: [
    { tr: 'İstanbul',     en: 'Istanbul',     la: 41.01, lo:  28.98, hub: true, label: true },
    { tr: 'Jacksonville', en: 'Jacksonville', la: 30.33, lo: -81.66, label: true },
    { tr: 'Miami',        en: 'Miami',        la: 25.76, lo: -80.19, label: true },
    { tr: 'Orlando',      en: 'Orlando',      la: 28.54, lo: -81.38 },
    { tr: 'Tampa',        en: 'Tampa',        la: 27.95, lo: -82.46 },
    { tr: 'Boca Raton',   en: 'Boca Raton',   la: 26.37, lo: -80.10 },
    { tr: 'New York',     en: 'New York',     la: 40.71, lo: -74.01, label: true },
    { tr: 'Mobile',       en: 'Mobile',       la: 30.69, lo: -88.04 }
  ]
};

/* ---------------------------------------------------------------------
   4. MATCHER — "ABD Vize Türleri Bilgilendirme Aracı"
   questions: sorular (when: sorunun yalnızca belirli bir cevaptan sonra
              sorulması için koşul)
   results:   sonuç kartları. Hangi cevabın hangi sonuca gittiği
              js/main.js içindeki decide() fonksiyonundadır.
   --------------------------------------------------------------------- */
BG.matcher = {
  /* Bu araç yalnızca genel bilgi sunar: kişiye özel kategori belirlemez,
     uygunluk değerlendirmesi yapmaz. Seçilen konu doğrudan ilgili bilgi kartını açar. */
  questions: [
    { tr:'Hangi konu hakkında genel bilgi almak istersiniz?', en:'Which topic would you like general information about?',
      opts:[
        {k:'A', tr:'Yatırım ve iş kurma ile ilgili kategoriler', en:'Categories related to investment and starting a business', v:'invest'},
        {k:'B', tr:'Şirket içi transfer ile ilgili kategoriler', en:'Categories related to intracompany transfer', v:'corp'},
        {k:'C', tr:'Çalışma ve mesleki yetenek ile ilgili kategoriler', en:'Categories related to work and professional ability', v:'work'},
        {k:'D', tr:'Aile bağına dayalı kategoriler', en:'Family-based categories', v:'family'},
        {k:'E', tr:'Ziyaret, iş seyahati ve eğitim ile ilgili kategoriler', en:'Categories related to visits, business travel and study', v:'temp'}
      ]}
  ],

  /* Her kartın altında gösterilen ortak not ve resmi kaynaklar */
  note: { tr:'Hangi kategorinin uygulanabileceği kişisel koşullara, güncel mevzuata ve resmi makamların değerlendirmesine bağlıdır. Bu bilgi kişiye özel hukuki görüş değildir.',
          en:'Whether any category applies depends on personal circumstances, current law and review by the official authorities. This is not personalised legal advice.' },
  sources: [
    { label:'travel.state.gov', href:'https://travel.state.gov/content/travel/en/us-visas.html' },
    { label:'uscis.gov', href:'https://www.uscis.gov/' }
  ],

  results: {
    invest:{ tag:{tr:'Genel bilgi',en:'General information'}, title:{tr:'Yatırım ve iş kurma ile ilgili kategoriler',en:'Investment and business categories'},
      why:{tr:'E-2 (ticaret anlaşması yatırımcısı) ve E-1 (ticaret anlaşması tüccarı), Türkiye\'nin ABD ile ticaret ve yatırım anlaşması bulunduğu için Türk vatandaşlarının başvurabildiği göçmen olmayan statülerdir; uzatma, koşulların devamına ve makam onayına bağlıdır. EB-5 ise gerekli koşullar karşılandığında şartlı daimi ikamet ve sonraki aşamada şartların kaldırılması süreçlerini içerebilen yatırımcı göçmenlik kategorisidir.',
           en:'E-2 (treaty investor) and E-1 (treaty trader) are non-immigrant statuses Turkish nationals can apply for because Turkey has a trade and investment treaty with the US; extension depends on the conditions continuing and on official approval. EB-5 is an investor immigration category that, where the requirements are met, may involve conditional permanent residence and later removal of the conditions.'} },
    corp:{ tag:{tr:'Genel bilgi',en:'General information'}, title:{tr:'Şirket içi transfer ile ilgili kategoriler',en:'Intracompany transfer categories'},
      why:{tr:'L-1, yurt dışındaki bir şirketin ABD\'deki bağlı şirketine yönetici veya uzman bilgi sahibi personel transferiyle ilgili göçmen olmayan bir kategoridir. Yeni ofis kurulumunda ilk onay süresi sınırlıdır. Belirli yönetici profilleri için EB-1C göçmenlik kategorisi de bulunmaktadır.',
           en:'L-1 is a non-immigrant category for transferring managers or specialised-knowledge staff from a company abroad to its related US entity. For a new office the initial approval period is limited. An EB-1C immigrant category also exists for certain executive profiles.'} },
    work:{ tag:{tr:'Genel bilgi',en:'General information'}, title:{tr:'Çalışma ve mesleki yetenek ile ilgili kategoriler',en:'Work and professional ability categories'},
      why:{tr:'H-1B, üniversite derecesi gerektiren pozisyonlarda ABD\'li işveren sponsorluğuyla ilgili bir kategoridir ve yıllık kota ile kayıt takvimine tabidir. O-1 olağanüstü yetenek için göçmen olmayan, EB-1A ise göçmenlik kategorisidir. EB-2 NIW, ulusal çıkar muafiyetiyle işveren sponsorluğu olmadan yapılan başvuruları; EB-2 / EB-3 ise işveren sponsorluğu ve çalışma sertifikasyonu (PERM) yoluyla yapılan başvuruları kapsar.',
           en:'H-1B relates to US employer sponsorship for roles that require a degree and is subject to an annual cap and registration calendar. O-1 is a non-immigrant category for extraordinary ability; EB-1A is an immigrant category. EB-2 NIW covers petitions filed without an employer sponsor under the national interest waiver; EB-2 / EB-3 cover employer-sponsored petitions through labor certification (PERM).'} },
    family:{ tag:{tr:'Genel bilgi',en:'General information'}, title:{tr:'Aile bağına dayalı kategoriler',en:'Family-based categories'},
      why:{tr:'I-130 aileye dayalı göçmenlik dilekçesidir; bekleme süresi akrabalık derecesine ve sponsorun vatandaş ya da yeşil kart sahibi olmasına göre değişir. K-1 nişanlı vizesi, I-485 ABD içinden statü değişikliği, I-751 evlilik yoluyla alınan şartlı yeşil kartta şartların kaldırılması, N-400 ise vatandaşlığa kabul başvurusudur.',
           en:'I-130 is the family-based immigration petition; waiting times vary with the degree of relationship and whether the sponsor is a citizen or a green card holder. K-1 is the fiancé(e) visa, I-485 is adjustment of status from within the US, I-751 removes the conditions on a marriage-based conditional green card, and N-400 is the naturalization application.'} },
    temp:{ tag:{tr:'Genel bilgi',en:'General information'}, title:{tr:'Ziyaret, iş seyahati ve eğitim ile ilgili kategoriler',en:'Visit, business travel and study categories'},
      why:{tr:'B-1/B-2 kısa süreli iş görüşmesi, fuar, ziyaret ve tedavi amaçlı seyahatlerle ilgilidir ve çalışma izni vermez. F-1 öğrenci, J-1 değişim programı vizesidir. Türkiye, ABD Vize Muafiyeti Programı\'na dahil değildir; Türk pasaportuyla ESTA yoluyla seyahat genellikle mümkün değildir. Geçerli ve uygun bir ABD vizesi bulunan kişiler ise koşullarına göre bu vizeyi birden fazla seyahatte kullanabilir.',
           en:'B-1/B-2 relates to short business meetings, trade fairs, visits and medical treatment, and grants no work authorization. F-1 is the student visa and J-1 the exchange visitor visa. Turkey is not part of the US Visa Waiver Program, so travel on a Turkish passport via ESTA is generally not possible. People holding a valid and appropriate US visa may, depending on its terms, use it for more than one trip.'} }
  }
};

/* ---------------------------------------------------------------------
   5. PASSPORT — 3D pasaportun sayfaları
   Sayfa eklemek için bir { code: ... } bloğunu kopyalayıp düzenleyin;
   noktalar ve sayfa numaraları kendiliğinden güncellenir.
   --------------------------------------------------------------------- */
BG.passport = [
  { code:'E-2',
    tr:{ stamp:'Ticaret Anlaşması Yatırımcısı', kicker:'Yatırımcı yolu · Türkiye anlaşma tarafı',
      title:'Ticaret Anlaşması Yatırımcı Vizesi', sub:'Göçmen olmayan statü — yeşil kart değil',
      facts:[['Ne sağlar','ABD\'deki işletmeyi geliştirme ve yönetme amacıyla bulunma; koşullar sürdükçe ve makam onayıyla uzatılabilir'],
              ['İlgili olduğu durum','ABD\'de işletme kuran veya satın alan girişimciler'],
              ['Türkiye','Anlaşma tarafı ülke — Türk vatandaşları başvurabilir'],
              ['Dikkat','İşi bizzat geliştirip yönetmeniz beklenir; pasif yatırım kabul edilmez']],
      note:'E-2 Yatırımcı Vizesine Genel Bakış. Uzatma otomatik veya garantili değildir; değerlendirme ilgili makamlara aittir.' },
    en:{ stamp:'Treaty Investor', kicker:'Investor route · Turkey is a treaty country',
      title:'Treaty Investor Visa', sub:'Non-immigrant status — not a green card',
      facts:[['What it provides','Presence in the US to develop and direct the business; may be extended while conditions continue and with the authorities\' approval'],
              ['Relates to','Founders starting or buying a business in the US'],
              ['Turkey','A treaty country — Turkish nationals are eligible'],
              ['Watch for','You must develop and direct the business yourself; passive investment does not qualify']],
      note:'An overview of the E-2 investor visa. Extension is neither automatic nor guaranteed; the decision rests with the authorities.' } },

  { code:'EB-5',
    tr:{ stamp:'Yatırımcı Yeşil Kartı', kicker:'Yatırımcı yolu · daimi ikamet',
      title:'EB-5 Yatırımcı Göçmenlik Kategorisi', sub:'Koşullara bağlı daimi ikamet süreci',
      facts:[['Ne içerir','Koşullar karşılandığında şartlı daimi ikamet ve sonraki aşamada şartların kaldırılması süreci'],
              ['İlgili olduğu durum','Kanunla belirlenmiş asgari tutarda yatırım yapan yatırımcılar'],
              ['Uygunluk','Her ülke vatandaşı başvurabilir'],
              ['Dikkat','Kanunla belirlenmiş asgari tutar yüksektir; süreç genelde yıllar alır']],
      note:'Sonuç, koşulların sağlanmasına ve resmi değerlendirmeye bağlıdır.' },
    en:{ stamp:'Investor Green Card', kicker:'Investor route · permanent residence',
      title:'EB-5 Investor Immigration Category', sub:'A conditional permanent residence process',
      facts:[['What it involves','Where requirements are met, conditional permanent residence and later removal of the conditions'],
              ['Relates to','Investors making an investment at the statutory minimum'],
              ['Eligibility','Open to any nationality'],
              ['Watch for','The statutory minimum is high and the process usually takes years']],
      note:'The outcome depends on meeting the requirements and on official review.' } },

  { code:'L-1',
    tr:{ stamp:'Şirket İçi Transfer', kicker:'Kurumsal yol · şirketiniz sizi taşır',
      title:'L-1 Şirket İçi Transfer Vizesi', sub:'Türkiye\'deki şirketinizden ABD\'ye transfer',
      facts:[['Ne verir','ABD\'de kurulan bağlı şirkete yönetici veya uzman olarak transfer'],
              ['Kim için','Türkiye\'deki şirketini ABD\'ye açan işletme sahibi ve yöneticiler'],
              ['Sonraki adım','İleride EB-1C yeşil kart yolunu açabilir'],
              ['Dikkat','Yeni ofis kurulumunda ilk onay bir yılla sınırlıdır; iş planı belirleyicidir']],
      note:'Türkiye\'de faal bir şirketiniz varsa, sermayenizi ABD\'de yeniden kurmadan taşınmanın yolu budur.' },
    en:{ stamp:'Intracompany Transfer', kicker:'Corporate route · your company moves you',
      title:'L-1 Intracompany Transfer Visa', sub:'Transfer from your Turkish company to the US',
      facts:[['What it gives','Transfer to a related US entity as a manager or specialised-knowledge employee'],
              ['Who it suits','Owners and executives expanding a Turkish company into the US'],
              ['Next step','It can later open the EB-1C green card route'],
              ['Watch for','A new-office L-1 is approved for one year first; the business plan decides it']],
      note:'If you already run a company in Turkey, this is how you move without rebuilding your capital in the US.' } },

  { code:'O-1',
    tr:{ stamp:'Olağanüstü Yetenek', kicker:'Yetenek yolu · O-1 ve EB-1A',
      title:'O-1 / EB-1A Olağanüstü Yetenek', sub:'Başarınızın kendisi başvurunuzdur',
      facts:[['Ne içerir','O-1 göçmen olmayan çalışma statüsü; EB-1A göçmenlik (yeşil kart) kategorisi'],
              ['Kim için','Alanında uluslararası ödül, yayın veya basın ilgisi olanlar'],
              ['Kanıt','Belgelenmiş başarı dosyası — ödüller, yayınlar, hakemlikler, medya'],
              ['Dikkat','Genelde ikisi birlikte planlanır: O-1 ile gidilir, EB-1A ile kalınır']],
      note:'Kanıt dosyasının değerlendirmesi ilgili makamlara aittir.' },
    en:{ stamp:'Extraordinary Ability', kicker:'Talent route · O-1 and EB-1A',
      title:'O-1 / EB-1A Extraordinary Ability', sub:'Your record is the petition',
      facts:[['What it involves','O-1 is a non-immigrant work status; EB-1A is an immigrant (green card) category'],
              ['Who it suits','Those with international awards, publications or press coverage in their field'],
              ['Evidence','A documented record — awards, publications, judging, media'],
              ['Watch for','Usually planned together: you arrive on O-1 and stay on EB-1A']],
      note:'Review of the evidence rests with the relevant authorities.' } },

  { code:'NIW',
    tr:{ stamp:'Ulusal Çıkar Muafiyeti', kicker:'Yetenek yolu · işveren gerekmez',
      title:'EB-2 Ulusal Çıkar Muafiyeti', sub:'Kendi adınıza yeşil kart başvurusu',
      facts:[['Ne verir','İşveren sponsorluğu olmadan kendi adınıza yeşil kart başvurusu'],
              ['Kim için','Lisansüstü derece ve alanında kanıtlanabilir katkı sahipleri'],
              ['Türk profili','Akademisyen, mühendis, sağlık profesyonelleri ve araştırmacılar'],
              ['Dikkat','Katkının ulusal çıkara hizmet ettiğini ikna edici biçimde kurmak gerekir']],
      note:'İşveren sponsorluğu gerektirmeyen bir göçmenlik kategorisidir; değerlendirme ilgili makamlara aittir.' },
    en:{ stamp:'National Interest Waiver', kicker:'Talent route · no employer needed',
      title:'EB-2 National Interest Waiver', sub:'You petition for yourself',
      facts:[['What it gives','A green card petition filed on your own behalf, with no employer sponsor'],
              ['Who it suits','Holders of an advanced degree with a demonstrable record'],
              ['Turkish profile','Academics, engineers, healthcare professionals and researchers'],
              ['Watch for','You must build a persuasive case that the work serves the national interest']],
      note:'An immigrant category that does not require an employer sponsor; review rests with the relevant authorities.' } },

  { code:'H-1B',
    tr:{ stamp:'Uzmanlık Gerektiren Meslek', kicker:'Çalışma yolu · işveren sponsorluğu',
      title:'H-1B Uzmanlık Meslek Vizesi', sub:'Üniversite derecesi gerektiren pozisyon',
      facts:[['Ne verir','ABD\'li işveren sponsorluğunda üç yıl, uzatmayla altı yıla kadar çalışma statüsü'],
              ['Kim için','Üniversite mezunu; yazılım, mühendislik, finans, sağlık ve akademi alanlarında çalışanlar'],
              ['Takvim','Yıllık kota ile mart ayındaki elektronik kayıt ve seçim süreci belirleyicidir'],
              ['Dikkat','Kotaya takılırsanız O-1, EB-2 NIW ve L-1 alternatifleri paralel değerlendirilmelidir']],
      note:'Türk profesyonellerin en sık denediği yol, ama tek yol değil. Kayıt takvimini kaçırmamak için hazırlığa sonbaharda başlanır.' },
    en:{ stamp:'Specialty Occupation', kicker:'Work route · employer sponsored',
      title:'H-1B Specialty Occupation Visa', sub:'A role that requires a degree',
      facts:[['What it gives','Three years of work status under a US employer, extendable to six'],
              ['Who it suits','Graduates in software, engineering, finance, healthcare and academia'],
              ['Timing','The annual cap and the March electronic registration and selection decide it'],
              ['Watch for','If the cap blocks you, O-1, EB-2 NIW and L-1 should be assessed in parallel']],
      note:'The route Turkish professionals try most often, but not the only one. Preparation starts in the autumn so the registration window is not missed.' } },

  { code:'N-400',
    tr:{ stamp:'Vatandaşlığa Kabul', kicker:'Son adım · yeşil karttan sonra',
      title:'Vatandaşlığa Kabul (N-400)', sub:'Yeşil kart sahibinin son adımı',
      facts:[['Ne verir','ABD vatandaşlığı, pasaport ve oy hakkı; ailenizi sponsor etme imkânı genişler'],
              ['Kim için','Genel kural olarak beş yıl (ABD vatandaşı eşle üç yıl) yeşil kart sahibi olanlar'],
              ['Sınav','İngilizce okuma-yazma-konuşma ve vatandaşlık (civics) sınavı; belirli yaş ve süre şartlarında muafiyet vardır'],
              ['Türkiye','Türk vatandaşlığından çıkmanız gerekmez; çifte vatandaşlık mümkündür']],
      note:'Fiziki bulunma günlerinin kaydı en sık gözden kaçan noktadır. Seyahat kayıtlarınızı baştan derli toplu tutmanız süreci kısaltır.' },
    en:{ stamp:'Naturalization', kicker:'The last step · after the green card',
      title:'Naturalization (N-400)', sub:'The green card holder\'s final step',
      facts:[['What it gives','US citizenship, a passport and the vote; your ability to sponsor family widens'],
              ['Who it suits','As a general rule, green card holders of five years (three with a US citizen spouse)'],
              ['The tests','English reading, writing and speaking, plus the civics test; exemptions apply at certain ages and durations'],
              ['Turkey','You do not have to renounce Turkish citizenship; dual nationality is possible']],
      note:'The record of physical presence days is what applicants overlook most. Keeping your travel history in order from the outset shortens the process.' } },

  { code:'I-130',
    tr:{ stamp:'Aileye Dayalı Göçmenlik', kicker:'Aile yolu · bağ belirleyicidir',
      title:'Aileye Dayalı Göçmenlik (I-130)', sub:'Yeşil kart, aile bağı üzerinden',
      facts:[['Ne verir','ABD\'deki yakınınız üzerinden yeşil kart'],
              ['Kim için','ABD vatandaşı veya yeşil kart sahibi yakını olanlar'],
              ['Bekleme yok','Vatandaşın eşi, 21 yaş altı bekâr çocuğu ve (vatandaş 21 yaşını doldurmuşsa) ebeveyni için sıra beklenmez'],
              ['Dikkat','Kardeş ve yetişkin çocuk kategorilerinde sıra yıllar alabilir']],
      note:'Belirleyici iki soru: akrabalık derecesi ne, sponsor vatandaş mı yoksa yeşil kart sahibi mi?' },
    en:{ stamp:'Family-Based Immigration', kicker:'Family route · the relationship decides it',
      title:'Family-Based Immigration (I-130)', sub:'A green card through a family tie',
      facts:[['What it gives','A green card through your relative in the United States'],
              ['Who it suits','Those with a US citizen or green card holder relative'],
              ['No queue','A citizen\'s spouse, unmarried children under 21 and (if the citizen is 21+) parents wait in no queue'],
              ['Watch for','Sibling and adult-child categories can take years on the Visa Bulletin']],
      note:'Two questions decide it: what is the degree of relationship, and is the sponsor a citizen or a green card holder?' } }
];
