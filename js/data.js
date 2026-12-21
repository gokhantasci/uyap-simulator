/* UYAP Simülatörü — %100 SENTETİK / SIFIR-PII EĞİTİM VERİ SETİ (657.com.tr)
 * Not: Bu dosyadaki tüm kurum, şahıs, adres, sicil ve barkod bilgileri tamamen kurgusaldır. */
(function (window) {
  'use strict';

  const UNIT_DEFAULT = {
    code: '1000001',
    name: 'Örnek İl 1. Asliye Ceza Mahkemesi',
    user: 'ÖRNEK KULLANICI',
    abCode: 'AB100001',
    role: 'Yazı İşleri Müdürü',
    judge: 'Hâkim Emre KARAHAN',
    judgeSicil: '110001',
    prosecutor: 'C. Savcısı Selin ÖZTÜRK',
    prosecutorSicil: '120002',
    clerk: 'Zabıt Kâtibi Mert AYDIN'
  };

  // Tam 17 Menü (ekran görüntüsü sırası ve Gelen/Giden Evrak alt menüleriyle birebir)
  const MENUS = [
    {
      id: 'evrak', label: 'Gelen/Giden Evrak', items: [
        { label: 'Tarama Merkezi Evrak Kayıt', action: 'screen:evrak_olustur', args: { mode: 'gelen' } },
        { label: 'Dağıtım Planı Tanımlama', action: 'info:dagitim' },
        { label: 'Evrak Arama', action: 'tab:evrak_arama' },
        { label: 'Zimmetler', action: 'tab:is_listesi', args: { folder: 'bugun' } },
        { label: 'Giden Evrak Oluşturma', action: 'tab:evrak_olustur' },
        { label: 'Evrak Gönderme', action: 'tab:evrak_olustur' },
        { label: 'Dosya Evrak Kayıt İşlemleri', action: 'tab:evrak_arama' },
        { label: 'Evrak Tarayıcı', action: 'info:tarayici' },
        { label: 'Onay İşlemleri', action: 'tab:is_listesi', args: { folder: 'onaya' } },
        { label: 'Ek Evrak Kayıt Ekranları', action: 'tab:evrak_olustur' },
        {
          label: 'Müteferrik İşlemler', submenu: [
            { label: 'Müteferrik Evrak Kayıt', action: 'tab:evrak_olustur' },
            { label: 'Müteferrik Arama', action: 'tab:evrak_arama' }
          ]
        },
        { label: 'Muhabere Defteri İşlemleri', action: 'tab:evrak_arama' },
        {
          label: 'Düzeltme İşlemleri', submenu: [
            { label: 'Evrak Düzeltme', action: 'info:duzeltme' },
            { label: 'Tarih / Sayı Düzeltme', action: 'info:duzeltme' }
          ]
        },
        { label: 'Evrak Takibi', action: 'tab:is_listesi', args: { folder: 'tumu' } },
        { label: 'Düzeltme Talep Formu', action: 'info:duzeltme' },
        { label: 'İş Akış Şablonu Düzenleme', action: 'info:akis' },
        { label: 'E-Yazışma Arama', action: 'tab:evrak_arama' },
        { label: 'OCR Tebligat Tarama-Sonuç Bilgisi Kaydı', action: 'tab:ptt' },
        { label: 'Gelen Evrak İş Akışı Kural Tanımlama', action: 'info:akis' }
      ]
    },
    {
      id: 'hazirlik', label: 'Hazırlık', items: [
        { label: 'İddianame Değerlendirme', action: 'tab:ceza_arama' },
        { label: 'İddianame Arama', action: 'tab:evrak_arama' },
        { label: 'İade İşlemleri', action: 'tab:is_listesi', args: { folder: 'reddedilen' } },
        { label: 'Tutukluluk İnceleme', action: 'tab:durusma' }
      ]
    },
    {
      id: 'durusma', label: 'Duruşma', items: [
        { label: 'Duruşma Listesi / Celse', action: 'tab:durusma' },
        { label: 'SEGBİS Planlama', action: 'tab:durusma' },
        { label: 'Duruşma Tutanağı Taslağı', action: 'tab:evrak_olustur' },
        { label: 'Mazeret Dilekçeleri', action: 'tab:is_listesi', args: { folder: 'tumu' } }
      ]
    },
    {
      id: 'bilirkisi', label: 'Bilirkişi/Keşif', items: [
        { label: 'Bilirkişi Görevlendirme', action: 'tab:evrak_olustur' },
        { label: 'Bilirkişi Raporları', action: 'tab:evrak_arama' },
        { label: 'Keşif Planlama', action: 'tab:durusma' },
        { label: 'Sarf Kararı Oluştur', action: 'tab:evrak_olustur' }
      ]
    },
    {
      id: 'talimat', label: 'Talimat', items: [
        { label: 'Talimat Gönderme', action: 'tab:evrak_olustur' },
        { label: 'Gelen Talimat Dosyaları', action: 'tab:ceza_arama' },
        { label: 'Talimat Arama', action: 'tab:evrak_arama' }
      ]
    },
    {
      id: 'taraf', label: 'Taraf/Vekil', items: [
        { label: 'Taraf Bilgileri Görüntüle', action: 'tab:dosya_detay' },
        { label: 'Vekil / Müdafi Bilgileri', action: 'tab:dosya_detay' },
        { label: 'Adres / MERNİS Sorgulama (Sim.)', action: 'action:mernis_modal' },
        { label: 'Kısıtlı / Vasi Kayıtları', action: 'tab:dosya_detay' }
      ]
    },
    {
      id: 'karar', label: 'Karar', items: [
        { label: 'Ayrıntılı Ceza Dosya Bilgileri', action: 'tab:dosya_detay' },
        { label: 'Gerekçeli Karar Görüntüle', action: 'action:open_gerekceli' },
        { label: 'Ara Karar Oluştur', action: 'tab:evrak_olustur' },
        { label: 'Kesinleşme Şerhi Sihirbazı', action: 'tab:kesinlesme' },
        { label: 'Basit Yargılama Kararı', action: 'tab:dosya_detay' }
      ]
    },
    {
      id: 'tebligat', label: 'Tebligat', items: [
        { label: 'Tebligat Hazırlama', action: 'tab:tebligat_yeni' },
        { label: 'PTT den Tebligat/Gönderi Sorgulama', action: 'tab:ptt' },
        { label: 'UETS / E-Tebligat Sorgula', action: 'tab:ptt' },
        { label: 'İade Tebligat İşlemleri', action: 'tab:ptt' },
        { label: 'Tebligat Masraf Raporu', action: 'tab:raporlar' }
      ]
    },
    {
      id: 'raporlar', label: 'Raporlar', items: [
        { label: 'Hedef Süre ve Derdest Raporu', action: 'tab:raporlar' },
        { label: 'Tebligat Gider Özeti', action: 'tab:raporlar' },
        { label: 'İş Yükü İstatistikleri', action: 'tab:raporlar' }
      ]
    },
    {
      id: 'infaz', label: 'İnfaz', items: [
        { label: 'İlamat Oluşturma ve Takip', action: 'tab:dosya_detay' },
        { label: 'Denetimli Serbestlik Gönderimi', action: 'info:infaz' },
        { label: 'HAGB Takip Ekranı', action: 'tab:raporlar' }
      ]
    },
    {
      id: 'genel', label: 'Genel İşlemler', items: [
        { label: 'İş Listesi', action: 'tab:is_listesi' },
        { label: 'Görev / Eğitim Senaryoları', action: 'tab:senaryolar' },
        { label: 'Kullanıcı Rolü Değiştir', action: 'action:role_modal' },
        { label: 'Birim Değiştir (Sim.)', action: 'action:unit_modal' }
      ]
    },
    {
      id: 'sorgu', label: 'Sorgulamalar', items: [
        { label: 'Ceza Dosya Arama', action: 'tab:ceza_arama' },
        { label: 'Evrak Arama', action: 'tab:evrak_arama' },
        { label: 'PTT Barkod Sorgulama', action: 'tab:ptt' },
        { label: 'E-İmza Doğrulama (Sim.)', action: 'action:eimza_modal' }
      ]
    },
    {
      id: 'entegrasyon', label: 'Entegrasyonlar', items: [
        { label: 'PTT Gönderi Takip (Sentetik)', action: 'tab:ptt' },
        { label: 'MERNİS / KPS Adres Sorgu (Sentetik)', action: 'action:mernis_modal' },
        { label: 'TAKBİS / Araç Tescil (Sentetik)', action: 'info:entegrasyon' },
        { label: 'UETS E-Tebligat (Sentetik)', action: 'tab:tebligat_yeni' }
      ]
    },
    {
      id: 'yasayolu', label: 'Yasa Yolları', items: [
        { label: 'İstinaf / Temyiz / İtiraz Bilgileri', action: 'action:yasa_yolu_modal' },
        { label: 'Kanun Yararına Bozma', action: 'action:yasa_yolu_modal' },
        { label: 'İstinaftan Gelen Dosyalar', action: 'tab:is_listesi', args: { folder: 'tumu' } }
      ]
    },
    {
      id: 'uyari', label: 'Rapor-Uyarı', items: [
        { label: 'Geç Kalan İşler', action: 'tab:is_listesi', args: { folder: 'gec' } },
        { label: 'Hedef Süre Yaklaşan Dosyalar', action: 'tab:raporlar' },
        { label: 'Onay Bekleyen Evraklar', action: 'tab:is_listesi', args: { folder: 'onaya' } }
      ]
    },
    {
      id: 'ortak', label: 'Genel-Ortak(X)', items: [
        { label: 'Eğitim Senaryoları (5 Görev)', action: 'tab:senaryolar' },
        { label: 'UYAP Kelime İşlemci (udf.657.com.tr)', action: 'ext:https://udf.657.com.tr/' },
        { label: 'Klavye Kısayolları', action: 'action:help_modal' },
        { label: 'Simülatör Hakkında', action: 'action:about_modal' }
      ]
    },
    {
      id: 'gorunum', label: 'Görünüm', red: true, items: [
        { label: 'Yazı Boyutu: Normal / Büyük', action: 'action:toggle_font' },
        { label: 'Tema: Klasik / Yüksek Kontrast', action: 'action:toggle_theme' },
        { label: 'Demo Verilerini Sıfırla', action: 'action:reset_demo' },
        { label: 'Hakkında / Sürüm Bilgisi', action: 'action:about_modal' }
      ]
    },
    {
      id: 'arac657', label: '657 Araçları', plugin: true, items: [
        { label: 'Kesinleşme Zaman Hesaplayıcı', shortcut: 'Ctrl+Alt+K', action: 'action:plugin_kesinlesme' },
        { label: 'Dosya Hatırlatmaları & Notlar', action: 'action:plugin_hatirlatmalar' },
        { label: 'Hızlı Yargı Süreleri Tablosu', action: 'action:plugin_sureler' },
        { sep: true },
        { label: 'UYAP Eklenti Haritası (CEZAWeb)', action: 'action:plugin_harita' }
      ]
    }
  ];

  const CASES = [
    {
      id: '2026/1',
      esasYil: '2026', esasNo: '1',
      kararYil: '2026', kararNo: '97',
      cbsYil: '2025', cbsNo: '6492',
      talikTarihi: '',
      kararTarihi: '06/02/2026',
      acilisTarihi: '02/01/2026',
      statu: 'Kapalı',
      tur: 'Ceza Dava Dosyası (Basit Yargılama Usulü)',
      turKisa: 'Ceza Dava Dosyası',
      acilisTuru: 'İddianamenin Değerlendirilmesi Sonrası Açılış',
      birlesme: '',
      temyizNo: '', istinafNo: '', kyb: 'YOK',
      gecenGun: 35, hedefGun: 360, kararaCikti: true,
      savcilikGoruldusu: 'Nihai Karar Görüldü. - C. Savcısı Selin ÖZTÜRK',
      tumKarar: 'Mahkumiyet (Basit Yargılama Usulü)',
      yargitayBilgi: 'Dosya Yargıtay\'da Bulunamadı',
      suc: 'Alkol veya Uyuşturucu Maddenin Etkisi Altındayken Araç Kullanma',
      sevk: 'TCK 179/3',
      parties: [
        {
          sifat: 'Sanık', ad: 'ALİ YILMAZ', vekil: '',
          uygulama: 'Alkol veya Uyuşturucu Maddenin Etkisi...', sevk: '179/3',
          destek: 'Ceza Muhakemesi Kanunu 251/3...',
          kararTuru: 'Mahkumiyet', ceza: '4 AY 15 GÜN HAPİS',
          tecil: '', kesinlesmeTarihi: '12/03/2026',
          kesinlesmeTuru: 'İtiraz Edilmeden Kesinleşm...',
          ilamat: '2026/849 (CBS Denetimli Ser...)',
          adres: 'ATATÜRK MAH. ÖRNEK SK. NO: 12 İÇ KAPI NO: 3 ÖRNEK İL'
        }
      ],
      tree: [
        {
          name: 'Son Eklenen Evraklar (10)', type: 'bell', color: 'red', expanded: false,
          children: [
            { name: 'Kesinleşme Şerhi (12/03/2026)', docId: 'd-2026-1-ks' },
            { name: 'Tebligat Mazbatası - Kapalı Tebligat (26/02/2026)', docId: 'd-2026-1-tb' },
            { name: 'Gerekçeli Karar (06/02/2026)', docId: 'd-2026-1-gk' }
          ]
        },
        {
          name: 'Dosya : 2026/1', type: 'root', expanded: true,
          children: [
            {
              name: '2026/1 (Ceza Dava Dosyası) (24)', type: 'folder', color: 'blue', expanded: false,
              children: [
                { name: 'Gerekçeli Karar (06/02/2026)', docId: 'd-2026-1-gk' },
                { name: 'Basit Yargılama Tensip Zaptı (05/01/2026)', docId: 'd-2026-1-tn' },
                { name: 'Kesinleşme Şerhi (12/03/2026)', docId: 'd-2026-1-ks' },
                { name: 'Tebligat Zarfı / Barkod 4000000001001', docId: 'd-2026-1-tb' }
              ]
            },
            {
              name: '2025/18268 (CBS Soruşturma Dosyası) (12)', type: 'folder', expanded: false,
              children: [
                { name: 'İddianame (29/12/2025)', docId: 'd-2026-1-id' },
                { name: 'Olay Yeri ve Alkol Ölçüm Tutanağı', docId: 'd-2026-1-ol' }
              ]
            },
            {
              name: '2025/25040 (Talimat Dosyası) (9)', type: 'folder', expanded: false,
              children: [
                { name: 'Talimat İfade Tutanağı', docId: 'd-2026-1-tl' }
              ]
            },
            {
              name: '2025/736 (İddianamenin Değerlendirilmesi Dosyası) (1)', type: 'folder', expanded: false,
              children: [
                { name: 'İddianame Kabul Kararı (02/01/2026)', docId: 'd-2026-1-ik' }
              ]
            }
          ]
        }
      ],
      safahat: [
        { tarih: '29/12/2025', islem: 'CBS İddianame Düzenlendi (2025/18268)', birim: 'Örnek İl Cumhuriyet Başsavcılığı' },
        { tarih: '02/01/2026', islem: 'İddianame Kabul Edildi ve Esasa Kayıt (2026/1)', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' },
        { tarih: '05/01/2026', islem: 'Basit Yargılama Tensip Zaptı Hazırlandı', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' },
        { tarih: '06/01/2026', islem: 'İddianame/Tensip Tebligatı Çıkarıldı (4000000001003)', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' },
        { tarih: '06/02/2026', islem: 'Gerekçeli Karar Verildi — Karar No: 2026/97', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' },
        { tarih: '19/02/2026', islem: 'Gerekçeli Karar Tebligatı Gönderildi (4000000001001)', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' },
        { tarih: '12/03/2026', islem: 'Karar İtiraz Edilmeden Kesinleşti — İlamat 2026/849', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' }
      ],
      docs: {
        'd-2026-1-gk': {
          title: 'GEREKÇELİ KARAR (SENTETİK ÖRNEK)',
          date: '06/02/2026',
          type: 'Gerekçeli Karar',
          body: 'T.C.\nÖRNEK İL 1. ASLİYE CEZA MAHKEMESİ\n\nDOSYA NO : 2026/1 Esas\nKARAR NO : 2026/97\nC.B.S. NO : 2025/6492\n\nSANIK : ALİ YILMAZ\nSUÇ : Trafik Güvenliğini Tehlikeye Sokma (TCK m. 179/3)\nKARAR TARİHİ : 06/02/2026\n\nYAPILAN YARGILAMA VE TOPLANAN DELİLLER:\n5271 sayılı CMK m. 251 uyarınca basit yargılama usulü uygulanmakla dosya üzerinden yapılan inceleme sonucunda, sentetik eğitim kaydında yer alan ölçüm ve beyanlar değerlendirilmiştir.\n\nHÜKÜM:\n1- Sanığın TCK m. 179/3 maddesi uyarınca 6 AY HAPİS CEZASI İLE CEZALANDIRILMASINA,\n2- CMK m. 251/3 uyarınca 1/4 oranında indirim yapılarak 4 AY 15 GÜN HAPİS CEZASI İLE CEZALANDIRILMASINA,\n3- İki hafta içinde itiraz yolu açık olmak üzere karar verilmiştir.\n\n(Bu belge eğitim amaçlı sentetik örnektir; gerçek bir yargı kararı değildir.)'
        },
        'd-2026-1-id': {
          title: 'İDDİANAME (SENTETİK ÖRNEK)',
          date: '29/12/2025',
          type: 'İddianame',
          body: 'T.C. ÖRNEK İL CUMHURİYET BAŞSAVCILIĞI\nSoruşturma No: 2025/18268\n\nŞÜPHELİ : ALİ YILMAZ\nSUÇ : TCK 179/3\n\nSentetik eğitim senaryosu kapsamında hazırlanan örnek iddianamedir. Kamu davası açılmasına yeterli şüphe oluşturduğu değerlendirilerek mahkemenize sunulmuştur.'
        },
        'd-2026-1-tn': {
          title: 'BASİT YARGILAMA TENSİP ZAPTI',
          date: '05/01/2026',
          type: 'Tensip Zaptı',
          body: 'Dosya incelendi. 5271 sayılı CMK m. 251 uyarınca basit yargılama usulünün uygulanmasına, iddianame ve tensip zaptının sanığa tebliği ile 15 gün içinde savunma sunmasının istenilmesine karar verildi.'
        },
        'd-2026-1-ks': {
          title: 'KESİNLEŞME ŞERHİ',
          date: '12/03/2026',
          type: 'Kesinleşme Şerhi',
          body: '2026/1 Esas, 2026/97 Karar sayılı hükmün 12/03/2026 tarihinde itiraz edilmeksizin kesinleştiği tasdik olunur.\nİlamat No: 2026/849 (CBS Denetimli Serbestlik)'
        },
        'd-2026-1-tb': {
          title: 'TEBLİGAT MAZBATASI (BARKOD 4000000001001)',
          date: '26/02/2026',
          type: 'Tebligat',
          body: 'Barkod: 4000000001001\nMuhatap: ALİ YILMAZ\nTebliğ Edilen Evrak: Gerekçeli Karar\nDurum: Sentetik teslim kaydı'
        },
        'd-2026-1-ol': { title: 'OLAY YERİ VE ÖLÇÜM TUTANAĞI (SENTETİK)', date: '10/11/2025', type: 'Tutanak', body: 'Sentetik trafik kontrolü tutanağı. Eğitim simülasyonu için oluşturulmuştur.' },
        'd-2026-1-tl': { title: 'TALİMAT İFADE TUTANAĞI (SENTETİK)', date: '14/12/2025', type: 'Tutanak', body: 'Sentetik talimat ifade kaydı.' },
        'd-2026-1-ik': { title: 'İDDİANAME KABUL KARARI', date: '02/01/2026', type: 'Karar', body: 'CMK m. 175 uyarınca iddianamenin kabulüne ve dosyanın esasa kaydedilmesine karar verildi.' }
      }
    },
    {
      id: '2026/42',
      esasYil: '2026', esasNo: '42',
      kararYil: '', kararNo: '',
      cbsYil: '2025', cbsNo: '9104',
      talikTarihi: '14/01/2027',
      kararTarihi: '',
      acilisTarihi: '19/02/2026',
      statu: 'Açık',
      tur: 'Ceza Dava Dosyası (Genel Hükümler)',
      turKisa: 'Ceza Dava Dosyası',
      acilisTuru: 'İddianamenin Değerlendirilmesi Sonrası Açılış',
      birlesme: '',
      temyizNo: '', istinafNo: '', kyb: 'YOK',
      gecenGun: 145, hedefGun: 360, kararaCikti: false,
      savcilikGoruldusu: 'Beklemede',
      tumKarar: '',
      yargitayBilgi: 'Dosya Yargıtay\'da Bulunamadı',
      suc: 'Basit Yaralama (TCK m. 86/2)',
      sevk: 'TCK 86/2, 53',
      parties: [
        { sifat: 'Sanık', ad: 'MEHMET KAYA', vekil: 'Av. DENİZ ARSLAN', uygulama: 'TCK 86/2', sevk: '86/2', destek: '53', kararTuru: '', ceza: '', tecil: '', kesinlesmeTarihi: '', kesinlesmeTuru: '', ilamat: '', adres: 'CUMHURİYET MAH. LALE CAD. NO: 44 D: 7 ÖRNEK İL' },
        { sifat: 'Müşteki', ad: 'AYŞE DEMİR', vekil: 'Av. BURAK YILDIZ', uygulama: '', sevk: '', destek: '', kararTuru: '', ceza: '', tecil: '', kesinlesmeTarihi: '', kesinlesmeTuru: '', ilamat: '', adres: 'YEŞİL MAH. PARK SK. NO: 8 D: 2 ÖRNEK İL' }
      ],
      tree: [
        { name: 'Son Eklenen Evraklar (4)', type: 'bell', color: 'red', expanded: false, children: [{ name: 'Bilirkişi Raporu (18/12/2026)', docId: 'd-2026-42-br' }, { name: '2. Celse Duruşma Zaptı (03/11/2026)', docId: 'd-2026-42-dz' }] },
        { name: 'Dosya : 2026/42', type: 'root', expanded: true, children: [{ name: '2026/42 (Ceza Dava Dosyası) (11)', type: 'folder', color: 'blue', expanded: true, children: [{ name: 'İddianame (12/02/2026)', docId: 'd-2026-42-id' }, { name: '2. Celse Duruşma Zaptı (03/11/2026)', docId: 'd-2026-42-dz' }, { name: 'Bilirkişi Raporu (18/12/2026)', docId: 'd-2026-42-br' }] }] }
      ],
      safahat: [
        { tarih: '19/02/2026', islem: 'Esasa Kayıt Yapıldı (2026/42)', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' },
        { tarih: '14/05/2026', islem: '1. Celse Yapıldı — Adli Rapor İstendi', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' },
        { tarih: '03/11/2026', islem: '2. Celse Yapıldı — Duruşma 14/01/2027 Tarihine Bırakıldı', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' },
        { tarih: '18/12/2026', islem: 'Bilirkişi Raporu Dosyaya Sunuldu', birim: 'Dış Birim (Bilirkişi)' }
      ],
      docs: {
        'd-2026-42-id': { title: 'İDDİANAME (2026/42 - SENTETİK)', date: '12/02/2026', type: 'İddianame', body: 'Sentetik TCK m. 86/2 basit yaralama iddianamesi.' },
        'd-2026-42-dz': { title: '2. CELSE DURUŞMA ZAPTI', date: '03/11/2026', type: 'Duruşma Zaptı', body: 'Sanık müdafii hazır. Bilirkişi raporunun dönüşünün beklenmesine ve duruşmanın 14/01/2027 saat 09:40\'a bırakılmasına karar verildi.' },
        'd-2026-42-br': { title: 'BİLİRKİŞİ RAPORU (SENTETİK)', date: '18/12/2026', type: 'Bilirkişi Raporu', body: 'Eğitim amaçlı örnek bilirkişi değerlendirme raporudur.' }
      }
    },
    {
      id: '2025/551',
      esasYil: '2025', esasNo: '551',
      kararYil: '', kararNo: '',
      cbsYil: '2025', cbsNo: '4210',
      talikTarihi: '22/01/2027',
      kararTarihi: '',
      acilisTarihi: '11/09/2025',
      statu: 'Açık',
      tur: 'Ceza Dava Dosyası (Uzlaştırma Aşaması)',
      turKisa: 'Ceza Dava Dosyası',
      acilisTuru: 'İddianamenin Değerlendirilmesi Sonrası Açılış',
      birlesme: '', temyizNo: '', istinafNo: '', kyb: 'YOK',
      gecenGun: 292, hedefGun: 360, kararaCikti: false,
      savcilikGoruldusu: 'Beklemede',
      tumKarar: '', yargitayBilgi: 'Dosya Yargıtay\'da Bulunamadı',
      suc: 'Hakaret (TCK m. 125/1)', sevk: 'TCK 125/1',
      parties: [
        { sifat: 'Sanık', ad: 'FATMA ÖZ', vekil: '', uygulama: '', sevk: '125/1', destek: '', kararTuru: '', ceza: '', tecil: '', kesinlesmeTarihi: '', kesinlesmeTuru: '', ilamat: '', adres: 'BAHAR MAH. ÇİÇEK SK. NO: 5 D: 1 ÖRNEK İL' },
        { sifat: 'Müşteki', ad: 'HASAN ÇELİK', vekil: '', uygulama: '', sevk: '', destek: '', kararTuru: '', ceza: '', tecil: '', kesinlesmeTarihi: '', kesinlesmeTuru: '', ilamat: '', adres: 'DENİZ MAH. SAHİL CAD. NO: 9 ÖRNEK İL' }
      ],
      tree: [{ name: 'Dosya : 2025/551', type: 'root', expanded: true, children: [{ name: '2025/551 (Ceza Dava Dosyası) (8)', type: 'folder', color: 'blue', expanded: true, children: [{ name: 'Uzlaştırmacı Raporu (21/12/2026)', docId: 'd-2025-551-uz' }] }] }],
      safahat: [
        { tarih: '11/09/2025', islem: 'Esasa Kayıt (2025/551)', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' },
        { tarih: '01/10/2025', islem: 'Uzlaştırma Bürosuna Gönderildi', birim: 'Örnek İl Uzlaştırma Bürosu' },
        { tarih: '21/12/2026', islem: 'Uzlaştırmacı Raporu Dosyaya Geldi', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' }
      ],
      docs: { 'd-2025-551-uz': { title: 'UZLAŞTIRMACI RAPORU (SENTETİK)', date: '21/12/2026', type: 'Uzlaştırma Raporu', body: 'Uzlaştırma görevlisi tarafından sunulan sentetik sonuç raporudur. Taraflar edimsiz uzlaşma yönünde anlaşmaya varmışlardır.' } }
    },
    {
      id: '2025/318',
      esasYil: '2025', esasNo: '318',
      kararYil: '2026', kararNo: '44',
      cbsYil: '2024', cbsNo: '8820',
      talikTarihi: '', kararTarihi: '14/04/2026',
      acilisTarihi: '15/05/2025',
      statu: 'İstinafta',
      tur: 'Ceza Dava Dosyası (İstinaf Gönderilen)',
      turKisa: 'Ceza Dava Dosyası',
      acilisTuru: 'İddianamenin Değerlendirilmesi Sonrası Açılış',
      birlesme: '', temyizNo: '', istinafNo: '2026/1422', kyb: 'YOK',
      gecenGun: 334, hedefGun: 360, kararaCikti: true,
      savcilikGoruldusu: 'Nihai Karar Görüldü.',
      tumKarar: 'Mahkumiyet — İstinaf İncelemesinde',
      yargitayBilgi: 'Dosya Yargıtay\'da Bulunamadı',
      suc: 'Hırsızlık (TCK m. 141/1)', sevk: 'TCK 141/1',
      parties: [
        { sifat: 'Sanık', ad: 'CANER ŞAHİN', vekil: 'Av. ELİF YILDIRIM', uygulama: 'TCK 141/1', sevk: '141/1', destek: '62', kararTuru: 'Mahkumiyet', ceza: '1 YIL 8 AY HAPİS', tecil: 'HAGB Yok', kesinlesmeTarihi: '', kesinlesmeTuru: 'İstinaf Aşamasında', ilamat: '', adres: 'YILDIZ MAH. GÜNEŞ CAD. NO: 21 ÖRNEK İL' }
      ],
      tree: [{ name: 'Dosya : 2025/318', type: 'root', expanded: true, children: [{ name: '2025/318 (Ceza Dava Dosyası) (19)', type: 'folder', color: 'blue', expanded: true, children: [{ name: 'İstinaf Gönderme Yazısı (05/05/2026)', docId: 'd-2025-318-is' }] }] }],
      safahat: [
        { tarih: '15/05/2025', islem: 'Esasa Kayıt (2025/318)', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' },
        { tarih: '14/04/2026', islem: 'Gerekçeli Karar Verildi (2026/44)', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' },
        { tarih: '05/05/2026', islem: 'İstinaf İncelemesi İçin BAM\'a Gönderildi (2026/1422)', birim: 'Örnek Bölge Adliye Mahkemesi 4. Ceza Dairesi' }
      ],
      docs: { 'd-2025-318-is': { title: 'İSTİNAF GÖNDERME ÜST YAZISI', date: '05/05/2026', type: 'Üst Yazı', body: 'Sentetik istinaf gönderme yazısıdır. Bölge Adliye Mahkemesi ilgili ceza dairesine sunulmuştur.' } }
    },
    {
      id: '2026/105',
      esasYil: '2026', esasNo: '105',
      kararYil: '', kararNo: '',
      cbsYil: '2026', cbsNo: '1155',
      talikTarihi: '28/12/2026',
      kararTarihi: '', acilisTarihi: '02/06/2026',
      statu: 'Açık (Tutuklu)',
      tur: 'Ceza Dava Dosyası (Tutuklu İş)',
      turKisa: 'Ceza Dava Dosyası',
      acilisTuru: 'İddianamenin Değerlendirilmesi Sonrası Açılış',
      birlesme: '', temyizNo: '', istinafNo: '', kyb: 'YOK',
      gecenGun: 202, hedefGun: 300, kararaCikti: false,
      savcilikGoruldusu: 'Beklemede',
      tumKarar: '', yargitayBilgi: 'Dosya Yargıtay\'da Bulunamadı',
      suc: 'Tehdit ve Mala Zarar Verme', sevk: 'TCK 106/1, 151/1',
      parties: [
        { sifat: 'Sanık (Tutuklu)', ad: 'MURAT KOÇ', vekil: 'Av. ZEYNEP ACAR', uygulama: '', sevk: '106/1, 151/1', destek: '', kararTuru: '', ceza: '', tecil: '', kesinlesmeTarihi: '', kesinlesmeTuru: '', ilamat: '', adres: 'Örnek İl 1 Nolu Kapalı Ceza İnfaz Kurumu' }
      ],
      tree: [{ name: 'Dosya : 2026/105', type: 'root', expanded: true, children: [{ name: '2026/105 (Tutuklu Dosya) (14)', type: 'folder', color: 'blue', expanded: true, children: [{ name: 'Tutukluluk Gözden Geçirme Tutanağı', docId: 'd-2026-105-tk' }] }] }],
      safahat: [
        { tarih: '02/06/2026', islem: 'Esasa Kayıt (Tutuklu İş)', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' },
        { tarih: '12/12/2026', islem: 'Tutukluluk İncelemesi Yapıldı (CMK m. 108)', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' }
      ],
      docs: { 'd-2026-105-tk': { title: 'TUTUKLULUK GÖZDEN GEÇİRME TUTANAĞI', date: '12/12/2026', type: 'Ara Karar', body: 'CMK m. 108 uyarınca dosya üzerinden yapılan sentetik tutukluluk incelemesidir. Bir sonraki duruşma 28/12/2026 tarihindedir.' } }
    },
    {
      id: '2024/890',
      esasYil: '2024', esasNo: '890',
      kararYil: '2025', kararNo: '215',
      cbsYil: '2024', cbsNo: '2102',
      talikTarihi: '', kararTarihi: '09/03/2025',
      acilisTarihi: '22/08/2024',
      statu: 'Kapalı',
      tur: 'Ceza Dava Dosyası (Genel Hükümler)',
      turKisa: 'Ceza Dava Dosyası',
      acilisTuru: 'İddianamenin Değerlendirilmesi Sonrası Açılış',
      birlesme: '', temyizNo: '2025/4810', istinafNo: '2025/991', kyb: 'YOK',
      gecenGun: 199, hedefGun: 360, kararaCikti: true,
      savcilikGoruldusu: 'Nihai Karar Görüldü.',
      tumKarar: 'Beraat (Kesinleşti)',
      yargitayBilgi: 'Onama — Dosya Mahkemesine İade Edildi',
      suc: 'Güveni Kötüye Kullanma (TCK m. 155/1)', sevk: 'TCK 155/1',
      parties: [
        { sifat: 'Sanık', ad: 'HAKAN BULUT', vekil: 'Av. DENİZ ARSLAN', uygulama: 'CMK 223/2-e', sevk: '155/1', destek: '', kararTuru: 'Beraat', ceza: 'BERAAT', tecil: '', kesinlesmeTarihi: '08/12/2026', kesinlesmeTuru: 'Onanarak Kesinleşme', ilamat: '', adres: 'KÜLTÜR MAH. MİMAR SK. NO: 17 ÖRNEK İL' }
      ],
      tree: [{ name: 'Dosya : 2024/890', type: 'root', expanded: true, children: [{ name: '2024/890 (Ceza Dava Dosyası) (31)', type: 'folder', color: 'blue', expanded: true, children: [{ name: 'Yargıtay Onama İlamı (08/12/2026)', docId: 'd-2024-890-yg' }] }] }],
      safahat: [
        { tarih: '22/08/2024', islem: 'Esasa Kayıt (2024/890)', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' },
        { tarih: '09/03/2025', islem: 'Beraat Kararı Verildi (2025/215)', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi' },
        { tarih: '08/12/2026', islem: 'Yargıtay Onama İlamı Geldi — Kesinleşti', birim: 'Yargıtay 5. Ceza Dairesi' }
      ],
      docs: { 'd-2024-890-yg': { title: 'YARGITAY ONAMA İLAMI (SENTETİK)', date: '08/12/2026', type: 'Yargıtay İlamı', body: 'Sentetik eğitim örneğidir. Hükmün onanmasına ve dosyanın mahalline iadesine karar verilmiştir.' } }
    }
  ];

  // 24 Sentetik İş Listesi Kaydı (ekran görüntüsü #4 çeşitliliğine birebir!)
  const WORK_ITEMS = [
    { id: 'w-01', caseId: '2025/551', dosya: '2025/551', baslatanKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', baslatanKisi: 'Kâtip Mert AYDIN', gonderenKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', gonderenKisi: 'Hâkim Emre KARAHAN', tarih: '21-12-2026 11:25', tarihGun: 'Bugün', baslik: '2025/551 Ceza Dava Dosyası İçin Uzlaştırmacı Raporu, Dosyasına Geldi', detay: 'Uzlaştırma Görevlisi CEMİL TUNÇ tarafından uzlaştırmacı raporu gönderilmiştir.', prio: 'normal', bucket: 'bugun', status: 'pending', docType: 'Uzlaştırmacı Raporu' },
    { id: 'w-02', caseId: '2026/105', dosya: 'Gönderen Dosya No =>\n2026/1400/110002', baslatanKurum: 'Örnek İl 1 Nolu Kapalı Ceza İnfaz Kurumu', baslatanKisi: 'Kurum İdare Memuru', gonderenKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', gonderenKisi: 'Kâtip Mert AYDIN', tarih: '21-12-2026 11:19', tarihGun: 'Bugün', baslik: 'Gelen Evrak Kabul', detay: 'Gönderen Yer Evrak Türü => Dilekçe Gönderme Üst Yazısı (Tutuklu) KONU: TAHLİYE TALEBİ', prio: 'ribbon', bucket: 'bugun', status: 'pending', docType: 'Gelen Dilekçe' },
    { id: 'w-03', caseId: '2026/42', dosya: '2026/42', baslatanKurum: 'Dış Birim (Avukat)', baslatanKisi: 'Av. BURAK YILDIZ', gonderenKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', gonderenKisi: 'Kâtip Mert AYDIN', tarih: '21-12-2026 11:12', tarihGun: 'Bugün', baslik: 'Avukat Evrak Kaydı (Şikâyetçi Beyanı)', detay: 'Av. BURAK YILDIZ tarafından internet yoluyla gönderilmiş evrak.', prio: 'ribbon', bucket: 'bugun', status: 'pending', docType: 'Avukat Evrakı' },
    { id: 'w-04', caseId: '2025/318', dosya: '2025/318', baslatanKurum: 'Örnek İlçe Ceza Mahkemeleri Ön Bürosu', baslatanKisi: 'Ön Büro Görevlisi', gonderenKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', gonderenKisi: 'Kâtip Mert AYDIN', tarih: '21-12-2026 11:03', tarihGun: 'Bugün', baslik: 'Taşra İstinaf Evrakı Kaydedilmesi', detay: 'Taşra İstinaf Evrakı Kaydedilmesi — Onay Bekliyor', prio: 'normal', bucket: 'onaya', status: 'pending', docType: 'İstinaf Evrakı' },
    { id: 'w-05', caseId: '2026/42', dosya: '2026/42', baslatanKurum: 'Dış Birim (Avukat)', baslatanKisi: 'Av. DENİZ ARSLAN', gonderenKurum: 'Dış Birim (Avukat)', gonderenKisi: 'Av. DENİZ ARSLAN', tarih: '21-12-2026 10:43', tarihGun: 'Bugün', baslik: 'Avukat Evrak Kaydı (Bilirkişi Raporuna İtiraz)', detay: 'Av. DENİZ ARSLAN tarafından internet yoluyla gönderilmiş evrak.', prio: 'ribbon', bucket: 'onaya', status: 'pending', docType: 'İtiraz Dilekçesi' },
    { id: 'w-06', caseId: '2026/105', dosya: '2026/105', baslatanKurum: 'Dış Birim (Avukat)', baslatanKisi: 'Av. ZEYNEP ACAR', gonderenKurum: 'Dış Birim (Avukat)', gonderenKisi: 'Av. ZEYNEP ACAR', tarih: '21-12-2026 00:24', tarihGun: 'Bugün', baslik: 'Avukat Evrak Kaydı (İstinaf Başvuru Dilekçesi)', detay: 'Av. ZEYNEP ACAR tarafından internet yoluyla gönderilmiş evrak.', prio: 'ribbon', bucket: 'bugun', status: 'pending', docType: 'İstinaf Başvurusu' },
    { id: 'w-07', caseId: '2026/42', dosya: '2026/42', baslatanKurum: 'Dış Birim (Bilirkişi)', baslatanKisi: 'Bilirkişi K. YALÇIN', gonderenKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', gonderenKisi: 'Kâtip İpek DOĞAN', tarih: '20-12-2026 16:40', tarihGun: '1 Gün', baslik: 'Bilirkişi Raporu Dosyaya Sunuldu', detay: 'Teknik inceleme bilirkişi raporu ve sarf talebi ektedir.', prio: 'flag', bucket: 'bugun', status: 'pending', docType: 'Bilirkişi Raporu' },
    { id: 'w-08', caseId: '2025/318', dosya: '2025/318', baslatanKurum: 'Örnek Bölge Adliye Mahkemesi 4. Ceza Dairesi', baslatanKisi: 'Otomatik İşlem', gonderenKurum: 'Örnek Bölge Adliye Mahkemesi 4. Ceza Dairesi', gonderenKisi: 'Otomatik İşlem', tarih: '17-12-2026 15:45', tarihGun: '4 Gün', baslik: 'İstinaftan Gelen Dosyalar (CZM_ISTNF_0030)', detay: 'Örnek BAM 4. Ceza Dairesi bozma/onama işlem bildirimi.', prio: 'normal', bucket: 'gec', status: 'pending', docType: 'İstinaf İlamı' },
    { id: 'w-09', caseId: '2024/890', dosya: '2024/890', baslatanKurum: 'Yargıtay 5. Ceza Dairesi', baslatanKisi: 'Otomatik İşlem', gonderenKurum: 'Yargıtay 5. Ceza Dairesi', gonderenKisi: 'Otomatik İşlem', tarih: '11-12-2026 10:08', tarihGun: '10 Gün', baslik: 'Yargıtay Kararı', detay: 'Örnek İl 1. Asliye Ceza Mahkemesi 2024/890 nolu dosya hakkında Yargıtay onama ilamı.', prio: 'flag', bucket: 'gec', status: 'pending', docType: 'Yargıtay Kararı' },
    { id: 'w-10', caseId: '2026/1', dosya: '2026/1', baslatanKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', baslatanKisi: 'Kâtip Mert AYDIN', gonderenKurum: 'PTT Entegrasyon Servisi', gonderenKisi: 'Otomatik İşlem', tarih: '16-12-2026 16:34', tarihGun: '5 Gün', baslik: 'Tebligat Sonuç Bilgisi (4000000001001)', detay: 'PTT gönderi sonuç kaydı işlenmek üzere hazır.', prio: 'normal', bucket: 'gec', status: 'pending', docType: 'Tebligat Sonuç' },
    { id: 'w-11', caseId: '2026/105', dosya: '2026/105', baslatanKurum: 'Örnek İl Emniyet Müdürlüğü', baslatanKisi: 'Adli Yazışma', gonderenKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', gonderenKisi: 'Ön Büro', tarih: '14-12-2026 14:13', tarihGun: '7 Gün', baslik: 'Araştırma Tutanağı Cevabı', detay: 'Adres ve kamera inceleme müzekkeresine cevabi yazı.', prio: 'clock', bucket: 'gec', status: 'pending', docType: 'Müzekkere Cevabı' },
    { id: 'w-12', caseId: '2025/551', dosya: '2025/551', baslatanKurum: 'Örnek İl Uzlaştırma Bürosu', baslatanKisi: 'Büro Kâtibi', gonderenKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', gonderenKisi: 'Kâtip Mert AYDIN', tarih: '13-12-2026 09:50', tarihGun: '8 Gün', baslik: 'Ek Süre Talebi Onayı', detay: 'Uzlaştırmacı ek süre talebi yazısı (İncelenmedi).', prio: 'normal', bucket: 'onaya', status: 'pending', docType: 'Talep Yazısı' },
    { id: 'w-13', caseId: '2026/42', dosya: '2026/42', baslatanKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', baslatanKisi: 'Kâtip İpek DOĞAN', gonderenKurum: 'Hâkim Emre KARAHAN', gonderenKisi: 'Hâkim Emre KARAHAN', tarih: '12-12-2026 11:30', tarihGun: '9 Gün', baslik: 'Eksik İmza Nedeniyle İade Edilen Müzekkere', detay: 'Ek numarası hatalı olduğu için geri çevrildi.', prio: 'clock', bucket: 'reddedilen', status: 'rejected', docType: 'Müzekkere' },
    { id: 'w-14', caseId: '2026/1', dosya: '2026/1', baslatanKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', baslatanKisi: 'Kâtip Mert AYDIN', gonderenKurum: 'C. Savcısı Selin ÖZTÜRK', gonderenKisi: 'C. Savcısı Selin ÖZTÜRK', tarih: '09-12-2026 15:36', tarihGun: '12 Gün', baslik: 'Savcılık Görüldüsü Onaylandı', detay: '2026/1 Esas sayılı dosyanın nihai karar görüldüsü tamamlandı.', prio: 'normal', bucket: 'onayladiklarim', status: 'approved', docType: 'Görüldü' },
    { id: 'w-15', caseId: '2024/890', dosya: '2024/890', baslatanKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', baslatanKisi: 'Kâtip Mert AYDIN', gonderenKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', gonderenKisi: 'Hâkim Emre KARAHAN', tarih: '08-12-2026 17:22', tarihGun: '13 Gün', baslik: 'Kesinleşme Şerhi İmzalandı', detay: 'Yargıtay onaması sonrası kesinleşme şerhi onaylandı.', prio: 'normal', bucket: 'onayladiklarim', status: 'approved', docType: 'Kesinleşme Şerhi' },
    { id: 'w-16', caseId: '2025/318', dosya: '2025/318', baslatanKurum: 'Dış Birim (Avukat)', baslatanKisi: 'Av. ELİF YILDIRIM', gonderenKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', gonderenKisi: 'Kâtip İpek DOĞAN', tarih: '06-12-2026 14:18', tarihGun: '15 Gün', baslik: 'İstinaf Harç Eksikliği — Reddedilen', detay: 'Sentetik red işlemi: eksik belge nedeniyle iade edildi.', prio: 'normal', bucket: 'reddettiklerim', status: 'rejected', docType: 'İade Kaydı' },
    { id: 'w-17', caseId: '2026/105', dosya: '2026/105', baslatanKurum: 'SEGBİS Yönetim Merkezi', baslatanKisi: 'Otomatik İşlem', gonderenKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', gonderenKisi: 'Kâtip Mert AYDIN', tarih: '18-12-2026 09:05', tarihGun: '3 Gün', baslik: 'SEGBİS Salon Rezervasyon Onayı', detay: '28/12/2026 tarihli duruşma için 2 Nolu SEGBİS salonu ayrıldı.', prio: 'flag', bucket: 'onaya', status: 'pending', docType: 'SEGBİS Onayı' },
    { id: 'w-18', caseId: '2026/42', dosya: '2026/42', baslatanKurum: 'Örnek İl Adli Tıp Şube Müdürlüğü', baslatanKisi: 'Evrak Birimi', gonderenKurum: 'Örnek İl 1. Asliye Ceza Mahkemesi', gonderenKisi: 'Ön Büro', tarih: '15-12-2026 13:10', tarihGun: '6 Gün', baslik: 'Kati Hekim Raporu Geldi', detay: 'İstenen sağlık değerlendirme raporu UYAP üzerinden ulaştı.', prio: 'normal', bucket: 'gec', status: 'pending', docType: 'Adli Tıp Raporu' }
  ];

  // PTT Tebligat Kayıtları (2026/1 -> 3 kayıt × 300,00 TL = 900,00 TL birebir!)
  const PTT_RECORDS = [
    {
      id: 't-1', caseId: '2026/1', dosyaNo: '2026/1', kisi: 'SANIK ALİ YILMAZ', gonderiTipi: 'NORMAL', tebligatTuru: 'Kapalı Tebligat', tebligatTipi: 'Normal Tebligat',
      adres: 'ATATÜRK MAH. ÖRNEK SK. NO: 12 İÇ KAPI NO: 3', sonuc: 'Tebliğ Edildi', barkod: '4000000001001', iliskili: '', tutar: 300.00,
      tarih: '19/02/2026', evrakTuru: 'Gerekçeli Karar', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi',
      hareketler: [
        { tarih: '19/02/2026 14:10', yer: 'Örnek İl Adliye PTT Şubesi', aciklama: 'Gönderi Kabul Edildi (Sentetik Kayıt)' },
        { tarih: '20/02/2026 07:35', yer: 'Örnek İl PDM', aciklama: 'Dağıtıcıya Teslim Edildi' },
        { tarih: '26/02/2026 11:20', yer: 'Örnek İl PDM', aciklama: 'Muhataba / Bizzat Tebliğ Edildi' }
      ]
    },
    {
      id: 't-2', caseId: '2026/1', dosyaNo: '2026/1', kisi: 'SANIK ALİ YILMAZ', gonderiTipi: 'NORMAL', tebligatTuru: 'Kapalı Tebligat', tebligatTipi: 'Normal Tebligat',
      adres: 'ATATÜRK MAH. ÖRNEK SK. NO: 12 İÇ KAPI NO: 3', sonuc: 'Diğer', barkod: '4000000001002', iliskili: '', tutar: 300.00,
      tarih: '09/02/2026', evrakTuru: 'Gerekçeli Karar', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi',
      hareketler: [
        { tarih: '09/02/2026 15:02', yer: 'Örnek İl Adliye PTT Şubesi', aciklama: 'Gönderi Kabul Edildi (Sentetik Kayıt)' },
        { tarih: '11/02/2026 09:40', yer: 'Örnek İl PDM', aciklama: 'Adres Yetersizliği — İade Sürecine Alındı' }
      ]
    },
    {
      id: 't-3', caseId: '2026/1', dosyaNo: '2026/1', kisi: 'SANIK ALİ YILMAZ', gonderiTipi: 'NORMAL', tebligatTuru: 'Kapalı Tebligat', tebligatTipi: 'Normal Tebligat',
      adres: 'ATATÜRK MAH. ÖRNEK SK. NO: 12 İÇ KAPI NO: 3', sonuc: '', barkod: '4000000001003', iliskili: '', tutar: 300.00,
      tarih: '06/01/2026', evrakTuru: 'İddianame-Genel Karar/Müzekkere', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi',
      hareketler: [
        { tarih: '06/01/2026 16:05', yer: 'Örnek İl Adliye PTT Şubesi', aciklama: 'Gönderi Kabul Edildi (Sentetik Kayıt)' },
        { tarih: '08/01/2026 10:15', yer: 'Örnek İl PDM', aciklama: 'Tebligat Kanunu m. 21/1 Uyarınca Muhtara Teslim' }
      ]
    },
    {
      id: 't-4', caseId: '2026/42', dosyaNo: '2026/42', kisi: 'SANIK MEHMET KAYA', gonderiTipi: 'E-TEBLİGAT', tebligatTuru: 'UETS', tebligatTipi: 'Elektronik Tebligat',
      adres: 'UETS: 10000-20000-30001 (Vekil)', sonuc: 'Tebliğ Edildi', barkod: 'UETS00004201', iliskili: '', tutar: 15.00,
      tarih: '04/11/2026', evrakTuru: 'Duruşma Zaptı', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi',
      hareketler: [
        { tarih: '04/11/2026 10:00', yer: 'UETS Merkezi', aciklama: 'Elektronik adrese ulaştırıldı (Sentetik)' },
        { tarih: '09/11/2026 23:59', yer: 'UETS Merkezi', aciklama: 'TebK m. 7/a uyarınca 5. gün sonunda tebliğ edilmiş sayıldı' }
      ]
    },
    {
      id: 't-5', caseId: '2026/42', dosyaNo: '2026/42', kisi: 'MÜŞTEKİ AYŞE DEMİR', gonderiTipi: 'NORMAL', tebligatTuru: 'Kapalı Tebligat', tebligatTipi: 'Normal Tebligat',
      adres: 'YEŞİL MAH. PARK SK. NO: 8 D: 2', sonuc: 'Yolda/Beklemede', barkod: '4000000004202', iliskili: '', tutar: 300.00,
      tarih: '19/12/2026', evrakTuru: 'Bilirkişi Raporu', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi',
      hareketler: [
        { tarih: '19/12/2026 11:45', yer: 'Örnek İl Adliye PTT Şubesi', aciklama: 'Gönderi Kabul Edildi — Dağıtım Merkezine Sevk' }
      ]
    },
    {
      id: 't-6', caseId: '2025/551', dosyaNo: '2025/551', kisi: 'SANIK FATMA ÖZ', gonderiTipi: 'NORMAL', tebligatTuru: 'Kapalı Tebligat', tebligatTipi: 'Normal Tebligat',
      adres: 'BAHAR MAH. ÇİÇEK SK. NO: 5 D: 1', sonuc: 'İade', barkod: '4000000005511', iliskili: '', tutar: 300.00,
      tarih: '02/10/2025', evrakTuru: 'İddianame-Genel Karar/Müzekkere', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi',
      hareketler: [
        { tarih: '02/10/2025 14:20', yer: 'Örnek İl Adliye PTT Şubesi', aciklama: 'Gönderi Kabul Edildi' },
        { tarih: '06/10/2025 13:00', yer: 'Örnek İl PDM', aciklama: 'Taşınmış — İade Olarak Mahkemeye Sevk' }
      ]
    },
    {
      id: 't-7', caseId: '2025/318', dosyaNo: '2025/318', kisi: 'SANIK CANER ŞAHİN', gonderiTipi: 'E-TEBLİGAT', tebligatTuru: 'UETS', tebligatTipi: 'Elektronik Tebligat',
      adres: 'UETS: 10000-20000-30318 (Vekil)', sonuc: 'Tebliğ Edildi', barkod: 'UETS00031801', iliskili: '', tutar: 15.00,
      tarih: '16/04/2026', evrakTuru: 'Gerekçeli Karar', birim: 'Örnek İl 1. Asliye Ceza Mahkemesi',
      hareketler: [
        { tarih: '16/04/2026 09:12', yer: 'UETS Merkezi', aciklama: 'Elektronik adrese teslim edildi' },
        { tarih: '21/04/2026 23:59', yer: 'UETS Merkezi', aciklama: 'Kanuni 5. gün sonunda tebliğ sayıldı' }
      ]
    }
  ];

  const HEARINGS = [
    { tarih: '28/12/2026', saat: '09:30', caseId: '2026/105', celse: '3. Celse', sifat: 'Tutuklu İş', segbis: 'VAR (Salon 2)', aciklama: 'Sanık savunması ve tutukluluk incelemesi' },
    { tarih: '14/01/2027', saat: '09:40', caseId: '2026/42', celse: '3. Celse', sifat: 'Genel Hükümler', segbis: 'YOK', aciklama: 'Bilirkişi raporuna karşı beyanların alınması' },
    { tarih: '22/01/2027', saat: '10:15', caseId: '2025/551', celse: '2. Celse', sifat: 'Uzlaştırma Sonrası', segbis: 'YOK', aciklama: 'Uzlaştırmacı raporunun değerlendirilmesi' },
    { tarih: '04/02/2027', saat: '11:00', caseId: '2026/42', celse: '4. Celse (Planlı)', sifat: 'Genel Hükümler', segbis: 'VAR (Salon 1)', aciklama: 'Tanık dinlenmesi (yedek planlama)' }
  ];

  const TRAINING_QUESTS = [
    { id: 'q-approve', title: '1. İş Listesi\'nden Bir Evrakı Onayla veya Reddet', desc: 'İş Listesi\'nde bir satıra çift tıklayıp önizlemeden "Onayla" veya "Reddet" işlemi yapın.' },
    { id: 'q-case', title: '2. 2026/1 Dosyasını ve Gerekçeli Kararı Aç', desc: 'Ayrıntılı Ceza Dosya Bilgileri sekmesini açıp 35/360 gün hedef süre grafiğini ve Gerekçeli Karar belgesini görüntüleyin.' },
    { id: 'q-ptt', title: '3. PTT Ekranında Barkod Sorgulaması Yap', desc: 'PTT den Tebligat/Gönderi Sorgulama ekranında bir satır seçip "PTT den Sorgula" butonuna basın.' },
    { id: 'q-tebligat', title: '4. Yeni Bir Sentetik Tebligat Oluştur', desc: 'Tebligat menüsünden "Tebligat Hazırlama" ekranına gidip bir dosyaya yeni gönderi/barkod ekleyin.' },
    { id: 'q-evrak', title: '5. Giden Evrak Oluştur ve Onaya Gönder', desc: 'Gelen/Giden Evrak → "Giden Evrak Oluşturma" ekranından bir müzekkere/üst yazı hazırlayıp İş Listesi\'ne gönderin.' }
  ];

  const DOC_TEMPLATES = {
    'Müzekkere': 'T.C.\nÖRNEK İL 1. ASLİYE CEZA MAHKEMESİ\n\nDOSYA NO : {{DOSYA}}\nKONU     : Araştırma / Bilgi Talebi (Sentetik)\n\nİLGİLİ MAKAMA,\n\nMahkememizde görülmekte olan {{DOSYA}} Esas sayılı kamu davası kapsamında gereğinin yapılmasını rica ederim.\n\n(Eğitim Simülatörü Taslağı)',
    'Ara Karar': 'T.C.\nÖRNEK İL 1. ASLİYE CEZA MAHKEMESİ\n\nDOSYA NO : {{DOSYA}}\nARA KARAR\n\n1- Eksik hususların ikmali için ilgili kuruma müzekkere yazılmasına,\n2- Dosyanın duruşma gününde ele alınmasına karar verildi.',
    'İstinaf Gönderme Üst Yazısı': 'T.C.\nÖRNEK İL 1. ASLİYE CEZA MAHKEMESİ\n\nÖRNEK BÖLGE ADLİYE MAHKEMESİ İLGİLİ CEZA DAİRESİNE\n\nDOSYA NO : {{DOSYA}}\n\nİstinaf başvurusu yapılan dosyamızın incelenmek üzere gönderildiği arz olunur.',
    'Gerekçeli Karar Taslağı': 'T.C.\nÖRNEK İL 1. ASLİYE CEZA MAHKEMESİ\n\nDOSYA NO : {{DOSYA}}\n\nGEREĞİ DÜŞÜNÜLDÜ:\nSentetik eğitim çalışması için oluşturulan gerekçeli karar taslağıdır.'
  };

  window.UYAP_SEED = { UNIT_DEFAULT, MENUS, CASES, WORK_ITEMS, PTT_RECORDS, HEARINGS, TRAINING_QUESTS, DOC_TEMPLATES };
})(window);
