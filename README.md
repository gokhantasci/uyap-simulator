# UYAP Simülatörü (`uyap.657.com.tr`)

Klasik UYAP masaüstü (`MHKYIM` Java Swing) arayüzünün **%100 sentetik veri** ile çalışan, sıfır kişisel veri içeren etkileşimli eğitim simülatörü.

## Özellikler
- 17 menülü üst çubuk (`Menu Arama` + klavye ve popover gezintisi)
- `İş Listesi (GNL_IS_001)` — klasör filtreleri, sıralama, onay/iade, CSV dışa aktarım
- `Ayrıntılı Ceza Dosya Bilgileri` — belge ağacı, `35 / 360` hedef süre göstergesi, gerekçeli karar / iddianame önizleme, safahat
- `PTT den Tebligat/Gönderi Sorgulama (TBL_PTT_0011)` — barkod/durum filtresi, toplam tutar hesabı, canlı sentetik hareket sorgulama, yeni tebligat ekleme
- Ek modüller: `Ceza Dosya Arama`, `Evrak Arama`, `Giden Evrak Oluşturma`, `Duruşma Listesi`, `Kesinleşme Şerhi Sihirbazı`, `Raporlar / Hedef Süre`, `Eğitim Senaryoları (5 görev)`
- Tarayıcı içi `localStorage` kalıcılığı ve sıfırlama

## Test
```powershell
node tests/smoke.cjs
```
`tests/smoke.cjs` önce sıfır-PII statik kontrolünü çalıştırır, ardından `playwright-core` (Microsoft Edge / Chrome) ile tüm etkileşimli akışları, yerleşim çakışmalarını ve `localStorage` kalıcılığını doğrular.
