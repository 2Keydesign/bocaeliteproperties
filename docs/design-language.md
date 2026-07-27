---
tags: [design-system, design-language]
project: BOCA ELITE PROPERTIES (Florida Super-Luxury Real Estate)
version: 1.0
created: 2026-07-23
---

# BOCA ELITE PROPERTIES — Tasarım Dili Dokümanı

## Konumlandırma

**BOCA ELITE PROPERTIES**, Florida'nın süper lüks emlak pazarı için kurulan bir editoryal-mimari markadır. İsim, markanın çalıştığı coğrafyayı doğrudan adlandırır: Boca Raton ve çevresindeki Güneydoğu Florida sahil şeridi. Görsel kimliğin çekirdeğinde ise alacakaranlık (dusk / blue-hour) anı durur — gökyüzünün gündüzden geceye geçtiği, sıcak iç mekân ışığının soğuk lacivert-mor gökyüzüne karşı ilk kez görünür olduğu o tek an. Pinterest panosundaki dusk/blue-hour estetiği burada tek bir donmuş fotoğraf anı değil, sitenin kendisinin **yaşadığı bir zaman döngüsüdür**: kullanıcı kaydırdıkça gün ışığı gerçekten değişir. Marka, rakiplerin ortak diline (gece havuzu + altın serif + tarayıcı mockup) bilinçli olarak sırtını döner: kategori klişesi haline gelmiş "gold-on-black villa photo" formülünü, Florida'ya özgü, tarihsel olarak doğrulanabilir bir renk kimliğine (Horowitz Tropical Deco), editoryal-dergi tipografi hiyerarşisine ve mülkü "satılık ürün" değil "yaşanacak coğrafya" olarak sunan sinematik bir anlatı yapısına dönüştürür. Site, emlak sitesi değil; **Florida ışığının kendisini konu alan bir kısa film / dergi** gibi hissettirmelidir. Marka sesi: sıfat değil, sayı; süsleme değil, hassasiyet ("180 derece kesintisiz Atlantik ufku" — "muhteşem manzara" değil).

## Renk

**Dusk Ink** `#14121C` — birincil karanlık zemin; gerçek Miami alacakaranlık gökyüzünden alınan lacivert-mor tonlu neredeyse-siyah. Fotoğraf üstü overlay'lerde ve karanlık bölümlerde ana zemin.
**Ivory Sand** `#F4EEE4` — sıcak nötr; aydınlık/editoryal bölümlerin zemini, karanlık zeminde birincil metin rengi.
**Boca Gold** `#C9A468` — lüks noktalama aksanı; yalnızca CTA, fiyat açılışları, ince ayraç çizgileri ve logoda — kompozisyonun asla %8'ini geçmez.
**Horowitz Coral** `#C97B63` — yerel-otantik ikinci aksan; Leonard Horowitz'in Miami Tropical Deco paletinden desatüre edilmiş gün batımı tonu; hover/underline ve bölge hikâyesi bölümünde kullanılır. Gold ile asla aynı kompozisyonda baskın şekilde bir arada durmaz.
**Intracoastal Teal** `#1B4A47` — üçüncü, çok nadir kullanılan derin destek tonu; su/dock temalı bölüm geçişlerinde arka plan gradyanı.

Metin katmanları (karanlık zemin üstü): Birincil `#F4EEE4` @ %92 · İkincil `#B7AFA0` @ %70 · Üçüncül/etiket `#8B8577` @ %50, uppercase, geniş tracking.
Metin katmanları (aydınlık zemin üstü): Birincil `#14121C` · İkincil `#4A4640` · Üçüncül `#8B8577`.

Kural: Bir kompozisyonda asla ikiden fazla doygun renk aynı anda baskın olmaz; fotoğrafın kendi dusk/blue-hour tonu her zaman en büyük renk alanıdır, UI renkleri yalnızca onu çerçeveler.

## Tipografi

Başlık: **Fraunces** (variable, opsz yüksek, SOFT düşük, WONK 0), ağırlık 300 hero başlıklarda, 500–600 vurgularda. Playfair Display kesinlikle kullanılmaz.
UI/etiket/gövde: **Hanken Grotesk** 400/500, sıfır tracking gövdede.

Ölçek: Hero başlık `clamp(3rem, 8vw, 9rem)`, ağırlık 300, satır yüksekliği 0.95–1.05, harf aralığı −0.01em – −0.03em. Alt başlık/deck 18–20px italik, satır yüksekliği 1.2. Gövde metni 16–18px, satır yüksekliği 1.5–1.6×. Uppercase nav/etiket/fiyat-şeridi 11–13px, ağırlık 500, harf aralığı 0.08–0.14em (mikro etiketlerde 0.2em'e kadar).

Kural: Her mülk sayfasının başlığı dergi kapağı gibi tam ekran fotoğrafın üstüne tek satır ya da 2–3 kısa yığılmış satır halinde bindirilir.

## Boşluk / Ritim

4px temel birim: 4·8·16·24·32·48·64·96·128·192·256. Masaüstü bölüm dikey boşluğu 120–180px. Editoryal bölümlerde 12 kolonlu asimetrik grid, 48–80px gutter; fotoğraf sütunu her zaman metin sütunundan geniş.

## Derinlik ve Hareket

Gölge yerine **ışık**: elevation, box-shadow ile değil `screen`/`soft-light` blend-mode amber glow katmanlarıyla ve `filter: drop-shadow()` ile sağlanır. Köşe dili ikiye ayrılır — mimari paneller/fotoğraf kırpmaları keskin/düz köşeli (0–4px), buton ve etiketler tam pill (999px).

Zamanlama: Mikro etkileşim 200–300ms `power2.out`. Bölüm/foto reveal 900–1400ms `power4.out`, clip-path perde açılışı ile. Bölüm/kanal geçişleri 1200ms `power3.inOut`. Idle ken-burns döngüleri 40–60sn, lineer, ölçek 1.0→1.08. Smooth-scroll temeli: Lenis `lerp:0.1`. `prefers-reduced-motion` altında: shader/parallax/magnetik imleç tamamen kapanır, statik dusk hero + 400ms opacity fade.

## İkonografi ve Görsel Yön

Çizgi ikonlar 1px hairline, dolgu yok. "Gelgit çizgisi" (tide-mark) glif seti: yatay ince çizgiler + tek nokta. Fotoğrafçılık yönü: gerçek Florida alacakaranlığı, drone/hava açıları, palmiye silüetleri, su yüzeyinde yansıma — gün döngüsünün bir anı olarak.

## Bileşen Hissi

Navigasyon: yalnızca logo + tek menü ikonu, fotoğraf üstünde şeffaf, scroll'da kararır. Butonlar: hairline gold kenarlıklı pill, magnetik imleç takibi. Kartlar yok — hairline ayraç çizgisi kullanılır. İmleç: çift katman (nokta + geciken halka/glow).

## Marka İşareti Konsepti

Wordmark: "BOCA ELITE PROPERTIES", Fraunces 300, geniş tracking, tamamı büyük harf, gold; üç kelime tek satırda kalır — dar ekranlarda sarmak yerine orantılı küçülür. İşaret: tek bir ince yatay çizgi (ufuk) ve hemen altında onun daha soluk yansıması — batan güneş anını ve infinity pool/okyanus yüzeyindeki yansımayı temsil eder. Yükleme ekranında üstteki çizgi 0'dan 100'e dolar; yansıma yalnızca çizgi tam dolduğunda belirir.

## Kaynaklar & Araştırma

Tam araştırma bulguları (Awwwards teknikleri, motion implementasyonu, Florida pazar/terminoloji, tipografi-renk sistemleri) — bkz. [research-findings.md](./research-findings.md).
