# BOCA ELITE PROPERTIES — Site Akışı (10 Bölüm)

Klasik "hero + kart grid + footer" emlak sitesi kalıbını kıran, tek sinematik yolculuk olarak kurgulanmış akış. Her bölüm ayrı bir "kanal" (chapter) — sağda ince bir wayfinding ray ile takip edilebilir.

## 01 — Eşik (The Threshold)
**Amaç:** Statik bir hero yerine, ziyaretçinin bilinçli olarak "girdiği" sinematik bir davet ritüeli; marka işaretini (ufuk çizgisi + yansıması) yükleme barının kendisiyle birleştirir.
**Animasyon:** Ekranın altında ince bir yatay çizgi 0→100% dolarken arka planda çok yavaş bir drone alçalışı (bulanık, düşük kontrast) oynar; çizgi dolduğunda yansıması belirir ve wordmark BOCA ELITE PROPERTIES açılır. "Deneyime Gir" / "Sessiz Gir" seçimi (ambiyans sesi varsayılan kapalı). Tıklamayla clip-path perde açılışı (~1.4s, power4.inOut) tam ekran video-flythrough'a döner.

## 02 — Alacakaranlık Anı (The Dusk Moment) — Hero
**Amaç:** Statik dusk fotoğrafı yerine, günün kendisini interaktif hale getiren imza an.
**Animasyon:** Hafif OGL/WebGL shader katmanı gökyüzü gradyanını ve havuz yansımasını scroll pozisyonuna bağlı olarak sabah→öğle→altın saat→mavi saat taşır; imleç su yüzeyinde bulge/ripple distorsiyonu yaratır. Fraunces 300 başlık SplitText ile karakter karakter maskeden yukarı kayarak belirir (power4.out, stagger 0.02).

## 03 — Manifesto (Konumlandırma)
**Amaç:** Marka felsefesini jenerik sıfatlarla değil, editoryal metin ve somut sayılarla anlatır.
**Animasyon:** Asimetrik 12-kolon grid; geniş sütunda ufuk-motifi ince çizginin SVG stroke-dashoffset ile sağa doğru çizilmesi (2000ms, linear); arka plan Dusk Ink'ten Ivory Sand'a yumuşak geçiş.

## 04 — Amiral Mülk Sineması (Flagship Reveal)
**Amaç:** Tek bir amiral mülkü, statik galeri yerine kesintisiz kamera hareketiyle "tur eder gibi" tanıtır.
**Animasyon:** ScrollTrigger `scrub:0.6` ile sürülen dizi: kıyı havadan görünüm → malikane dış cephe → infinity pool kenarı → cam salon → mermer/ahşap makro doku. Çok katmanlı paralaks (gökyüzü 0.7, malikane 1.0, palmiye 1.3). Sağda bölüm rayı (01 Varış / 02 Sonsuzluk Kenarı / 03 Büyük Salon / 04 Doku).

## 05 — Kıyı Atlası (Property Discovery)
**Amaç:** Portföyü kart-grid yerine bağlı bir coğrafya olarak sunar; Miami → Palm Beach → Naples arası canlı kıyı haritası + yaşam tarzı fayanslarıyla (Su Kenarı, Golf Cephesi, Korumalı Ada, Mimari Miras) tarama.
**Animasyon:** WebGL kıyı haritası; pin hover'da fotoğraf+fiyat kabarcığı; tıklamada kamera 0.9–1.2s scale+crossfade ile mülk sayfasına "uçar" (View Transitions API ile kart→hero morph, sayfa yenilenmeden).

## 06 — Anatomi (Exploded Floor Plan + Amenities Şeridi)
**Amaç:** Düz 2D kat planı yerine katmanların ayrılıp birleştiği "patlamış aksonometri"; ardından yatay eksene geçen bağımsız "dergi çevirme" olanaklar bölümü.
**Animasyon:** Kat planı katmanları (çatı, üst kat, alt kat, havuz terası) scroll ile dikeyde ayrılır (3D transform), yeniden birleşir. Ardından yatay pinlenen ScrollTrigger track'i: her olanak (havuz, dock, şarap mahzeni, spa) tam ekran bir "sayfa", %15–20 hız farkıyla paralaks.

## 07 — Randevudan Anahtara (Süreç/Hizmet)
**Amaç:** Satış sürecini spec-sheet yerine zaman akışı olarak anlatır: özel görüntüleme → müzakere → kapanış → concierge teslim.
**Animasyon:** Dikey zaman çizelgesi; arka plan gradyanı ilerledikçe gündüzden geceye kayar; aktif adım gold drop-shadow glow (sine.inOut yoyo).

## 08 — Işığın Coğrafyası (Bölge/Lokasyon Hikâyesi)
**Amaç:** Florida'nın gerçek mikro-coğrafyasını (Star Island, Indian Creek, Palm Beach Estate Section, Port Royal, Las Olas Isles) erişim/mahremiyet gerçekleriyle anlatan editoryal atlas.
**Animasyon:** Yatay kaydırmalı atlas şeridi; harita pin'i scroll ile fotoğrafa shape-morph; her bölge kendi erişim faktını uppercase mikro etiketle açar; altta istatistik şeridi sayaç animasyonuyla sayılır (361 satış $10M+, 2025).

## 09 — Köken ve Prestij (Sosyal Kanıt)
**Amaç:** Testimonial kartları yerine mimari/malzeme kökenini ve basın izini "provenance" modülü olarak sunar.
**Animasyon:** Yavaş yatay marquee/ticker (mimarî isim, yıl, malzeme kaynağı, basın logosu), 60–90s döngü; hover'da durur ve height-auto ile editoryal paragraf açar.

## 10 — Özel Görüntüleme Talebi (İletişim/Randevu)
**Amaç:** Standart form yerine günün kapanışını (alacakaranlık anını) tekrar sahneye taşıyan tam ekran davet; döngüyü eşik bölümüne bağlayarak kapatır.
**Animasyon:** Arka plan Dusk Ink'e tam kararır, eşik bölümündeki ufuk çizgisi yeniden belirir (döngü kapanır). Form alanları hairline/magnetik. Gönderim sonrası çizgi 0→100 yeniden dolar, ambiyans sesi söner.
