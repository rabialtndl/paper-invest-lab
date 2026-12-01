# Ürün Mimarisi v1 — Diyagramlar

Bu dosyadaki diyagramlar GitHub'da doğrudan görüntülenir (Mermaid). Düzenlenebilir FigJam sürümü:
[Ürün Mimarisi v1 – Sanal Borsa ve Öğrenme](https://www.figma.com/board/cgUL91F4NiHFuhXZsWDBMj)

İçindekiler: [0 Lejant](#0--lejant) · [1 Site haritası](#1--site-haritası) · [2 Sayfa hiyerarşisi](#2--sayfa-hiyerarşisi) · [3 Kullanıcı akışları](#3--kullanıcı-akışları) · [Öğrenme döngüsü](#öğrenme-döngüsü) · [4 Önceliklendirme](#4--önceliklendirme)

## 0 · Lejant

```mermaid
flowchart LR
  scr["Ekran (sayfa)"]
  stp["Alt akış adımı (nav dışı)"]
  act[/"Kullanıcı eylemi"/]
  dat[("Kaydedilen veri")]
  cmp("Sayfa bileşeni")
  ext(["Başka alana veya akışa geçiş"])
  chk{"Kontrol noktası"}
  nos["Kayıt yok (salt okuma)"]
  scr --- cmp
  scr -->|"eylem"| act
  act --> stp
  stp --> chk
  chk -->|"kaydeder"| dat
  scr -.->|"ilişki"| ext
  scr --- nos
  classDef screen fill:#C2E5FF,stroke:#3DADFF
  classDef step fill:#DCCCFF,stroke:#874FFF
  classDef action fill:#FFECBD,stroke:#FFC943
  classDef save fill:#CDF4D3,stroke:#66D575
  classDef comp fill:#F5F5F5,stroke:#B3B3B3
  classDef extl fill:#D9D9D9,stroke:#B3B3B3
  classDef ro fill:#FFFFFF,stroke:#B3B3B3
  class scr screen
  class stp step
  class act action
  class dat save
  class cmp comp
  class ext extl
  class nos ro
```

## 1 · Site haritası

Renk = öncelik: mavi P0, sarı P1, gri P2. Mor çerçeve: ana menüde olmayan Sanal İşlem alt akışı.

```mermaid
flowchart TD
  entry(["Uygulama açılışı"])
  onb["Onboarding (3 ekran)"]
  tabs{{"Alt menü: 4 sekme"}}
  entry -->|"ilk kez"| onb
  entry -->|"oturum açık"| tabs
  onb --> tabs
  subgraph aHome ["1 · Ana Sayfa"]
    home["Ana Sayfa"]
    notif["Bildirimler"]
    prof["Profil ve Ayarlar"]
    legal["Hakkında, Veri Kaynağı ve Uyarılar"]
  end
  subgraph aMarket ["2 · Piyasalar"]
    mkt["Piyasalar"]
    srch["Arama katmanı"]
    stock["Hisse Detay"]
    alarm["Fiyat Alarmı"]
  end
  subgraph aTrade ["Sanal İşlem alt akışı (nav dışı, tam ekran)"]
    order["1 Emir"]
    why["2 Gerekçe"]
    done["3 Onay ve Özet"]
  end
  subgraph aPort ["3 · Portföy"]
    pos["Pozisyonlar sekmesi"]
    dec["Kararlar sekmesi"]
    decd["Karar Detayı ve Değerlendirme"]
    report["Aylık Karar Özeti"]
  end
  subgraph aLearn ["4 · Öğren"]
    lhome["Öğren"]
    lesson["Ders"]
    gloss["Sözlük"]
  end
  tabs --> home & mkt & pos & lhome
  home --> notif
  home --> prof
  prof --> legal
  mkt --> srch
  srch --> stock
  mkt --> stock
  stock -.-> alarm
  stock -->|"Sanal al veya sat"| order
  order --> why
  why --> done
  done -.->|"pozisyon güncellenir"| pos
  pos --> stock
  pos --> dec
  dec --> decd
  dec -.-> report
  stock -.->|"alım gerekçesi"| decd
  home -.->|"değerlendirme hazır"| decd
  notif -.-> decd
  decd -->|"ilgili konu"| lesson
  lhome --> lesson
  lhome --> gloss
  stock -.->|"terim"| gloss
  lesson -.->|"kontrol maddesi"| why
  classDef p0 fill:#C2E5FF,stroke:#3DADFF
  classDef p1 fill:#FFECBD,stroke:#FFC943
  classDef p2 fill:#D9D9D9,stroke:#B3B3B3
  class onb,home,legal,mkt,srch,stock,order,why,done,pos,dec,decd,lhome,lesson p0
  class notif,prof,gloss p1
  class alarm,report p2
  style aTrade fill:#F3EEFF,stroke:#874FFF
```

## 2 · Sayfa hiyerarşisi

### 2a · Ana Sayfa

```mermaid
flowchart LR
  purp>"Amaç: Günün özeti. Portföy durumu, bekleyen değerlendirme, sıradaki ders"]
  home["Ana Sayfa"]
  purp --- home
  c1("Sanal portföy değeri, günlük ve toplam değişim")
  c2("Hızlı eylemler: Sanal al-sat, Kararlarım, Öğren")
  c3("Yatırımlar: ilk 3 pozisyon")
  c4("Kararların: değerlendirmesi hazır olanlar")
  c5("Öğrenme ilerlemesi")
  c6("Veri zamanı ve sanal para uyarısı")
  home --- c1 & c2 & c3 & c4 & c5 & c6
  a1[/"Pozisyona dokun"/]
  a2[/"Değerlendirmeyi aç"/]
  a3[/"Derse devam et"/]
  a4[/"Sanal al-sat"/]
  c3 --> a1
  c4 --> a2
  c5 --> a3
  c2 --> a4
  x1(["Piyasalar: Hisse Detay"])
  x2(["Portföy: Karar Detayı"])
  x3(["Öğren: Ders"])
  x4(["Piyasalar: Arama katmanı"])
  a1 --> x1
  a2 --> x2
  a3 --> x3
  a4 --> x4
  notif["Bildirimler"]
  prof["Profil ve Ayarlar"]
  legal["Hakkında, Veri Kaynağı ve Uyarılar"]
  home -->|"zil"| notif
  home -->|"profil"| prof
  prof --> legal
  cn("Değerlendirme hazır, ders hatırlatması. Fiyat sinyali yok")
  cp("Hesap, bildirim tercihleri, öğrenme seviyesi, çıkış")
  cl("Veri kaynağı ve gecikme, sanal para, tavsiye değildir")
  notif --- cn
  prof --- cp
  legal --- cl
  notif -.-> x2
  classDef screen fill:#C2E5FF,stroke:#3DADFF
  classDef action fill:#FFECBD,stroke:#FFC943
  classDef comp fill:#F5F5F5,stroke:#B3B3B3
  classDef extl fill:#D9D9D9,stroke:#B3B3B3
  class home,notif,prof,legal screen
  class a1,a2,a3,a4 action
  class c1,c2,c3,c4,c5,c6,cn,cp,cl comp
  class x1,x2,x3,x4 extl
```

### 2b · Piyasalar

```mermaid
flowchart LR
  purp>"Amaç: Gerçek piyasa verisiyle keşif. Her karar burada başlar"]
  mkt["Piyasalar"]
  purp --- mkt
  m1("Arama çubuğu")
  m2("Endeks özeti: XU100")
  m3("BIST hisse listesi, sıralama sekmeleri")
  m4("İzlediklerin bölümü (P1)")
  m5("Veri kaynağı ve gecikme notu")
  mkt --- m1 & m2 & m3 & m4 & m5
  srch["Arama katmanı"]
  s1("Son aramalar, sonuç listesi")
  srch --- s1
  stock["Hisse Detay"]
  h1("Fiyat, grafik, ortalama maliyet çizgisi (pozisyon varsa)")
  h2("Sanal pozisyonum: lot, maliyet, K-Z")
  h3("Alım gerekçelerin: tarihli kartlar")
  h4("Şirket hakkında: terim bilgileri")
  h5("Yapışkan çubuk: Sanal sat, Sanal al")
  stock --- h1 & h2 & h3 & h4 & h5
  a1[/"Hisse ara"/]
  a2[/"Satıra dokun"/]
  a3[/"Sanal al veya sat"/]
  a4[/"Değerlendirme bağlantısı"/]
  a5[/"Terime dokun"/]
  m1 --> a1
  a1 --> srch
  m3 --> a2
  s1 --> a2
  a2 --> stock
  h5 --> a3
  h3 --> a4
  h4 --> a5
  x1(["Sanal İşlem alt akışı"])
  x2(["Portföy: Karar Detayı"])
  x3(["Öğren: Sözlük"])
  a3 --> x1
  a4 --> x2
  a5 --> x3
  d1[("Son aramalar")]
  srch -.-> d1
  classDef screen fill:#C2E5FF,stroke:#3DADFF
  classDef action fill:#FFECBD,stroke:#FFC943
  classDef save fill:#CDF4D3,stroke:#66D575
  classDef comp fill:#F5F5F5,stroke:#B3B3B3
  classDef extl fill:#D9D9D9,stroke:#B3B3B3
  class mkt,srch,stock screen
  class a1,a2,a3,a4,a5 action
  class d1 save
  class m1,m2,m3,m4,m5,s1,h1,h2,h3,h4,h5 comp
  class x1,x2,x3 extl
```

### 2c · Sanal İşlem alt akışı (nav dışı)

```mermaid
flowchart LR
  purp>"Amaç: Her sanal işlemi gerekçesiyle birlikte kaydetmek. Gerekçesiz işlem yok"]
  src(["Hisse Detay: Sanal al veya Sanal sat"])
  o["1 Emir"]
  purp --- o
  src --> o
  o1("Al veya Sat, adet veya tutar")
  o2("Güncel fiyat ve veri zamanı")
  o3("Kullanılabilir sanal nakit, eldeki lot")
  o --- o1 & o2 & o3
  w["2 Gerekçe"]
  w1("Gerekçe türü: Haber, Şirket verisi, Fiyat hareketi, Duyum, Diğer")
  w2("Kendi cümlenle gerekçe (zorunlu)")
  w3("Kaynak bağlantısı (isteğe bağlı)")
  w4("Değerlendirme vadesi: 1 hafta, 1 ay, 3 ay")
  w5("Güven düzeyi 1-5")
  w6("Satışta: bağlı alımlar ve satış nedeni")
  w7("Aktif kontrol maddesi (dersten)")
  w --- w1 & w2 & w3 & w4 & w5 & w6 & w7
  c["3 Onay ve Özet"]
  c1("Emir ve gerekçe özeti")
  c2("Uyarı: gerekçe sonradan değiştirilemez, not eklenebilir")
  c3("Değerlendirme tarihi")
  c --- c1 & c2 & c3
  o -->|"Devam"| w
  w -->|"Devam"| c
  d1[("Taslak emir")]
  d2[("Karar kaydı taslağı")]
  d3[("İşlem, pozisyon, nakit, kilitli karar kaydı")]
  o -.-> d1
  w -.-> d2
  c -->|"Onayla"| d3
  classDef step fill:#DCCCFF,stroke:#874FFF
  classDef save fill:#CDF4D3,stroke:#66D575
  classDef comp fill:#F5F5F5,stroke:#B3B3B3
  classDef extl fill:#D9D9D9,stroke:#B3B3B3
  class o,w,c step
  class d1,d2,d3 save
  class o1,o2,o3,w1,w2,w3,w4,w5,w6,w7,c1,c2,c3 comp
  class src extl
```

### 2d · Portföy

```mermaid
flowchart LR
  purp>"Amaç: Ne var, ne yaptım, neden yaptım, nasıl sonuçlandı"]
  pos["Pozisyonlar sekmesi"]
  purp --- pos
  p1("Toplam değer, sanal nakit, yatırılan")
  p2("Pozisyon listesi: lot, ortalama maliyet, K-Z")
  p3("Dağılım (P1)")
  pos --- p1 & p2 & p3
  dec["Kararlar sekmesi (işlem geçmişi dahil)"]
  k1("Filtre: Tümü, Değerlendirme hazır, Bekleyen, Satışlar")
  k2("Karar satırı: tarih, hisse, al-sat, gerekçe özeti, durum")
  dec --- k1 & k2
  decd["Karar Detayı ve Değerlendirme"]
  e1("İşlem bilgisi ve veri zamanı")
  e2("Kayıtlı gerekçe (kilitli)")
  e3("Finansal sonuç bloğu")
  e4("Karar kalitesi bloğu")
  e5("Öz değerlendirme soruları")
  e6("İlgili ders kartı")
  decd --- e1 & e2 & e3 & e4 & e5 & e6
  pos -->|"sekme"| dec
  a1[/"Pozisyona dokun"/]
  a2[/"Karara dokun"/]
  a3[/"Öz değerlendirmeyi yanıtla"/]
  a4[/"Not ekle"/]
  a5[/"İlgili derse git"/]
  p2 --> a1
  k2 --> a2
  a2 --> decd
  e5 --> a3
  e2 --> a4
  e6 --> a5
  d1[("Öz değerlendirme yanıtları")]
  d2[("Karar notu (zaman damgalı)")]
  a3 --> d1
  a4 --> d2
  x1(["Piyasalar: Hisse Detay"])
  x2(["Öğren: Ders"])
  a1 --> x1
  a5 --> x2
  classDef screen fill:#C2E5FF,stroke:#3DADFF
  classDef action fill:#FFECBD,stroke:#FFC943
  classDef save fill:#CDF4D3,stroke:#66D575
  classDef comp fill:#F5F5F5,stroke:#B3B3B3
  classDef extl fill:#D9D9D9,stroke:#B3B3B3
  class pos,dec,decd screen
  class a1,a2,a3,a4,a5 action
  class d1,d2 save
  class p1,p2,p3,k1,k2,e1,e2,e3,e4,e5,e6 comp
  class x1,x2 extl
```

### 2e · Öğren

```mermaid
flowchart LR
  purp>"Amaç: Kendi kararlarından çıkan konuları öğrenmek ve bir sonraki karara taşımak"]
  lh["Öğren"]
  purp --- lh
  l1("Öğrenme yolu ilerlemesi")
  l2("Kararlarından çıkan konular")
  l3("Tüm konular")
  l4("Sözlük girişi")
  lh --- l1 & l2 & l3 & l4
  ls["Ders"]
  d1c("Kısa görsel anlatım")
  d2c("Kurgusal örnek (etiketli)")
  d3c("Mini kontrol sorusu (P1)")
  d4c("Bir sonraki kararın için kontrol maddesi")
  d5c("Kaynak karara dön bağlantısı")
  ls --- d1c & d2c & d3c & d4c & d5c
  gl["Sözlük (P1)"]
  g1("Terim listesi, terim kartı")
  gl --- g1
  a1[/"Konuya dokun"/]
  a2[/"Dersi bitir"/]
  a3[/"Kontrol maddesini kaydet"/]
  a4[/"Karara dön"/]
  l2 --> a1
  l3 --> a1
  a1 --> ls
  l4 --> gl
  d1c --> a2
  d4c --> a3
  d5c --> a4
  s1[("Ders ilerlemesi")]
  s2[("Aktif kontrol maddesi")]
  a2 --> s1
  a3 --> s2
  x1(["Portföy: Karar Detayı"])
  x2(["Sanal İşlem: Gerekçe adımı"])
  a4 --> x1
  s2 -.->|"sonraki işlemde görünür"| x2
  classDef screen fill:#C2E5FF,stroke:#3DADFF
  classDef action fill:#FFECBD,stroke:#FFC943
  classDef save fill:#CDF4D3,stroke:#66D575
  classDef comp fill:#F5F5F5,stroke:#B3B3B3
  classDef extl fill:#D9D9D9,stroke:#B3B3B3
  class lh,ls,gl screen
  class a1,a2,a3,a4 action
  class s1,s2 save
  class l1,l2,l3,l4,d1c,d2c,d3c,d4c,d5c,g1 comp
  class x1,x2 extl
```

## 3 · Kullanıcı akışları

### A · Yeni kullanıcı onboarding

```mermaid
flowchart LR
  s1["Karşılama: sanal para, gerçek veri, tavsiye yok"]
  a1[/"Başla"/]
  s2["Hesap oluştur"]
  a2[/"Kaydol ve aydınlatma metnini onayla"/]
  d1[("Kullanıcı hesabı, onay kaydı ve zamanı")]
  s3["2 soru: deneyim ve hedef (atlanabilir)"]
  a3[/"Seç veya atla"/]
  d2[("Deneyim seviyesi, öğrenme hedefi")]
  d3[("Sanal hesap: başlangıç bakiyesi, açılış tarihi")]
  s4["Ana Sayfa: ilk durum, bakiye tanımlandı bandı"]
  a4[/"İlk hisseni keşfet"/]
  x1(["Akış B"])
  s1 --> a1 --> s2 --> a2
  a2 --> d1
  a2 --> s3 --> a3
  a3 --> d2
  a3 --> d3
  a3 --> s4 --> a4 --> x1
  classDef screen fill:#C2E5FF,stroke:#3DADFF
  classDef action fill:#FFECBD,stroke:#FFC943
  classDef save fill:#CDF4D3,stroke:#66D575
  classDef extl fill:#D9D9D9,stroke:#B3B3B3
  class s1,s2,s3,s4 screen
  class a1,a2,a3,a4 action
  class d1,d2,d3 save
  class x1 extl
```

### B · Hisse bul, detay, sanal alım başlat

```mermaid
flowchart LR
  s1["Piyasalar"]
  a1[/"Arama çubuğuna dokun"/]
  s2["Arama katmanı"]
  a2[/"KRDEN yaz, sonuca dokun"/]
  d1[("Son aramalar")]
  s3["Hisse Detay: pozisyon yok"]
  a3[/"Sanal al"/]
  s4["Sanal İşlem 1: Emir"]
  a4[/"Adet gir, Devam"/]
  chk{"Sanal nakit yeterli mi?"}
  w1["Uyarı: yetersiz sanal nakit"]
  d2[("Taslak emir: hisse, adet, fiyat, veri zamanı")]
  x1(["Akış C"])
  s1 --> a1 --> s2 --> a2
  a2 --> d1
  a2 --> s3 --> a3 --> s4 --> a4 --> chk
  chk -->|"Hayır"| w1
  w1 -.-> s4
  chk -->|"Evet"| d2
  d2 --> x1
  classDef screen fill:#C2E5FF,stroke:#3DADFF
  classDef step fill:#DCCCFF,stroke:#874FFF
  classDef action fill:#FFECBD,stroke:#FFC943
  classDef save fill:#CDF4D3,stroke:#66D575
  classDef extl fill:#D9D9D9,stroke:#B3B3B3
  classDef warn fill:#FFCDC2,stroke:#FF7556
  class s1,s2,s3 screen
  class s4 step
  class a1,a2,a3,a4 action
  class d1,d2 save
  class x1 extl
  class w1 warn
```

### C · Alım gerekçesi ve işlemin tamamlanması

```mermaid
flowchart LR
  x0(["Akış B: taslak emir"])
  s1["Sanal İşlem 2: Gerekçe"]
  a1[/"Tür seç, gerekçeni yaz, vade ve güven seç"/]
  chk{"Gerekçe ve vade dolu mu?"}
  w1["Uyarı: gerekçe olmadan devam edilemez"]
  d1[("Karar kaydı taslağı")]
  s2["Sanal İşlem 3: Onay ve Özet"]
  a2[/"Sanal alımı onayla"/]
  d2[("İşlem: fiyat onay anında yeniden alınır, veri zamanı")]
  d3[("Pozisyon: lot, ortalama maliyet. Sanal nakit düşer")]
  d4[("Karar kaydı kilitlenir, değerlendirme tarihi planlanır")]
  s3["İşlem tamamlandı: değerlendirme tarihi gösterilir"]
  a3[/"Hisseye dön"/]
  s4["Hisse Detay: yeni tarihli gerekçe kartı"]
  x0 --> s1 --> a1 --> chk
  chk -->|"Hayır"| w1
  w1 -.-> s1
  chk -->|"Evet"| d1
  d1 --> s2 --> a2
  a2 --> d2 & d3 & d4
  d4 --> s3 --> a3 --> s4
  classDef screen fill:#C2E5FF,stroke:#3DADFF
  classDef step fill:#DCCCFF,stroke:#874FFF
  classDef action fill:#FFECBD,stroke:#FFC943
  classDef save fill:#CDF4D3,stroke:#66D575
  classDef extl fill:#D9D9D9,stroke:#B3B3B3
  classDef warn fill:#FFCDC2,stroke:#FF7556
  class s4 screen
  class s1,s2,s3 step
  class a1,a2,a3 action
  class d1,d2,d3,d4 save
  class x0 extl
  class w1 warn
```

### D · Satış gerekçesiyle sanal satış

```mermaid
flowchart LR
  s1["Hisse Detay: pozisyon var"]
  a1[/"Sanal sat"/]
  s2["Sanal İşlem 1: Emir (Sat)"]
  a2[/"Lot gir, Devam"/]
  chk{"Lot, eldeki lottan az veya eşit mi?"}
  w1["Uyarı: eldeki lot aşıldı"]
  d1[("Taslak satış emri")]
  s3["Sanal İşlem 2: Satış gerekçesi"]
  a3[/"Satış nedeni seç, gerekçeni yaz"/]
  d2[("Satış karar kaydı ve bağlı alım kararları")]
  s4["Sanal İşlem 3: Onay ve Özet"]
  a4[/"Sanal satışı onayla"/]
  d3[("İşlem, gerçekleşen K-Z. Nakit artar, pozisyon azalır veya kapanır")]
  d4[("Bağlı alım kararları: değerlendirme hazır")]
  s5["İşlem tamamlandı"]
  a5[/"Kararlarıma git"/]
  x1(["Portföy: Kararlar sekmesi"])
  s1 --> a1 --> s2 --> a2 --> chk
  chk -->|"Hayır"| w1
  w1 -.-> s2
  chk -->|"Evet"| d1
  d1 --> s3 --> a3 --> d2
  d2 --> s4 --> a4
  a4 --> d3 & d4
  d4 --> s5 --> a5 --> x1
  classDef screen fill:#C2E5FF,stroke:#3DADFF
  classDef step fill:#DCCCFF,stroke:#874FFF
  classDef action fill:#FFECBD,stroke:#FFC943
  classDef save fill:#CDF4D3,stroke:#66D575
  classDef extl fill:#D9D9D9,stroke:#B3B3B3
  classDef warn fill:#FFCDC2,stroke:#FF7556
  class s1 screen
  class s2,s3,s4,s5 step
  class a1,a2,a3,a4,a5 action
  class d1,d2,d3,d4 save
  class x1 extl
  class w1 warn
```

### E · Portföy ve işlem geçmişini inceleme

```mermaid
flowchart LR
  s1["Portföy: Pozisyonlar"]
  a1[/"Pozisyona dokun"/]
  s2["Hisse Detay: pozisyon ve tarihli gerekçeler"]
  a2[/"Kararlar sekmesi"/]
  s3["Portföy: Kararlar"]
  a3[/"Filtre seç"/]
  a4[/"Karara dokun"/]
  s4["Karar Detayı: vadesi dolmamış"]
  n1["Kayıt yok: kayıtlı gerekçe, vadeye kalan gün, anlık K-Z ayrı gösterilir"]
  a5[/"Not ekle (isteğe bağlı)"/]
  d1[("Karar notu, zaman damgalı")]
  s1 --> a1 --> s2
  s1 --> a2 --> s3 --> a3 --> s3
  s3 --> a4 --> s4
  s4 --- n1
  s4 --> a5 --> d1
  classDef screen fill:#C2E5FF,stroke:#3DADFF
  classDef action fill:#FFECBD,stroke:#FFC943
  classDef save fill:#CDF4D3,stroke:#66D575
  classDef ro fill:#FFFFFF,stroke:#B3B3B3
  class s1,s2,s3,s4 screen
  class a1,a2,a3,a4,a5 action
  class d1 save
  class n1 ro
```

### F · Geçmiş kararın değerlendirmesi

Turuncu: finansal sonuç. Mor: karar kalitesi. İkisi ayrı bloklarda gösterilir.

```mermaid
flowchart LR
  e1(["Ana Sayfa: Değerlendirme hazır"])
  e2(["Hisse Detay: tarihli bağlantı"])
  e3(["Kararlar: filtre"])
  e4(["Bildirim (P1)"])
  a0[/"Değerlendirmeyi aç"/]
  e1 & e2 & e3 & e4 --> a0
  s1["Karar Detayı: Değerlendirme"]
  d0[("Görüldü zamanı")]
  a0 --> s1
  a0 --> d0
  b1("1 Kayıtlı gerekçe, tarih ve vade")
  b2("2 Finansal sonuç: fiyat değişimi, K-Z, aynı dönemde XU100")
  b3("3 Karar kalitesi: kaynak var mı, vade ve çıkış planı var mı, pozisyon payı")
  s1 --- b1
  s1 --- b2
  s1 --- b3
  a1[/"Öz değerlendirme: Gerekçen gerçekleşti mi?"/]
  d1[("Öz değerlendirme yanıtı")]
  b3 --> a1 --> d1
  s2["Sonuç ve kalite matrisi (yanıttan sonra açılır)"]
  d1 --> s2
  x1(["Akış G"])
  s2 --> x1
  classDef screen fill:#C2E5FF,stroke:#3DADFF
  classDef action fill:#FFECBD,stroke:#FFC943
  classDef save fill:#CDF4D3,stroke:#66D575
  classDef extl fill:#D9D9D9,stroke:#B3B3B3
  classDef fin fill:#FFE0C2,stroke:#FF9E42
  classDef qual fill:#DCCCFF,stroke:#874FFF
  classDef comp fill:#F5F5F5,stroke:#B3B3B3
  class s1,s2 screen
  class a0,a1 action
  class d0,d1 save
  class e1,e2,e3,e4,x1 extl
  class b1 comp
  class b2 fin
  class b3 qual
```

### G · Değerlendirmeden ilgili derse

```mermaid
flowchart LR
  s1["Karar Detayı: İlgili ders kartı"]
  r1{"Eşleme kuralı: gerekçe türü ve eksik kalite maddesi"}
  r1 -.->|"konu seçer"| s1
  a1[/"Derse git"/]
  d1[("Ders açıldı, kaynak karar kimliği")]
  s2["Ders"]
  a2[/"Mini soruyu yanıtla (P1)"/]
  d2[("Soru yanıtı")]
  a3[/"Dersi bitir"/]
  d3[("Ders ilerlemesi")]
  s3["Ders sonu: Bir sonraki kararın için kontrol maddesi"]
  a4[/"Kontrol maddesini kaydet"/]
  d4[("Aktif kontrol maddesi")]
  a5[/"Karara dön"/]
  s4["Karar Detayı"]
  s1 --> a1
  a1 --> d1
  a1 --> s2 --> a2 --> d2
  s2 --> a3 --> d3
  a3 --> s3 --> a4 --> d4
  s3 --> a5 --> s4
  classDef screen fill:#C2E5FF,stroke:#3DADFF
  classDef action fill:#FFECBD,stroke:#FFC943
  classDef save fill:#CDF4D3,stroke:#66D575
  class s1,s2,s3,s4 screen
  class a1,a2,a3,a4,a5 action
  class d1,d2,d3,d4 save
```

### H · Öğrendiğini sonraki kararda uygulama

```mermaid
flowchart LR
  s1["Hisse Detay: başka bir hisse"]
  a1[/"Sanal al"/]
  s2["Sanal İşlem 1: Emir"]
  a2[/"Adet gir, Devam"/]
  s3["Sanal İşlem 2: Gerekçe + aktif kontrol maddesi"]
  chk{"Madde bu karara uyuyor mu?"}
  a3[/"Maddeyi uygula: örn. kaynak ekle"/]
  a4[/"Bu karar için geçerli değil"/]
  d1[("Karar kaydı + uygulanan madde, önceki karar ve ders bağlantısı")]
  d2[("Karar kaydı + madde atlandı")]
  s4["Sanal İşlem 3: Onay"]
  a5[/"Onayla"/]
  d3[("İşlem, pozisyon, değerlendirme tarihi")]
  x1(["Vade dolunca Akış F: madde karşılandı mı?"])
  s1 --> a1 --> s2 --> a2 --> s3 --> chk
  chk -->|"Evet"| a3 --> d1
  chk -->|"Hayır"| a4 --> d2
  d1 & d2 --> s4 --> a5 --> d3 --> x1
  classDef screen fill:#C2E5FF,stroke:#3DADFF
  classDef step fill:#DCCCFF,stroke:#874FFF
  classDef action fill:#FFECBD,stroke:#FFC943
  classDef save fill:#CDF4D3,stroke:#66D575
  classDef extl fill:#D9D9D9,stroke:#B3B3B3
  class s1 screen
  class s2,s3,s4 step
  class a1,a2,a3,a4,a5 action
  class d1,d2,d3 save
  class x1 extl
```

## Öğrenme döngüsü

```mermaid
flowchart LR
  l1(["1 Piyasayı keşfet"])
  l2(["2 Sanal işlem"])
  l3(["3 Karar gerekçesi kaydı"])
  l4(["4 Sonucu takip"])
  l5(["5 Karar değerlendirmesi"])
  fin["Finansal sonuç: ne oldu"]
  qual["Karar kalitesi: nasıl karar verdim"]
  l6(["6 İlgili konuda öğrenme"])
  l7(["7 Yeni karar"])
  l1 --> l2 --> l3 --> l4 --> l5
  l5 --> fin
  l5 --> qual
  qual -->|"eksik madde konuyu seçer"| l6
  fin -.->|"bağlam, konu seçmez"| l6
  l6 --> l7
  l7 -.->|"döngü"| l1
  p1["Piyasalar, Hisse Detay"]
  p2["Sanal İşlem: Emir"]
  p3["Sanal İşlem: Gerekçe"]
  p4["Ana Sayfa, Portföy, Hisse Detay"]
  p5["Karar Detayı"]
  p6["Ders"]
  p7["Gerekçe adımında kontrol maddesi"]
  l1 --- p1
  l2 --- p2
  l3 --- p3
  l4 --- p4
  l5 --- p5
  l6 --- p6
  l7 --- p7
  d2[("İşlem, pozisyon")]
  d3[("Kilitli karar kaydı, vade")]
  d5[("Öz değerlendirme")]
  d6[("İlerleme, kontrol maddesi")]
  d7[("Uygulanan madde bağlantısı")]
  p2 -.-> d2
  p3 -.-> d3
  p5 -.-> d5
  p6 -.-> d6
  p7 -.-> d7
  classDef loop fill:#FFFFFF,stroke:#1E1E1E
  classDef screen fill:#C2E5FF,stroke:#3DADFF
  classDef save fill:#CDF4D3,stroke:#66D575
  classDef fin fill:#FFE0C2,stroke:#FF9E42
  classDef qual fill:#DCCCFF,stroke:#874FFF
  class l1,l2,l3,l4,l5,l6,l7 loop
  class p1,p2,p3,p4,p5,p6,p7 screen
  class d2,d3,d5,d6,d7 save
  class fin fin
  class qual qual
```

## 4 · Önceliklendirme

```mermaid
flowchart LR
  subgraph g0 ["P0 · Öğrenme döngüsünün tamamı için zorunlu"]
    direction TB
    q1["Onboarding (3 ekran)"]
    q2["Ana Sayfa"]
    q3["Piyasalar + Arama katmanı"]
    q4["Hisse Detay"]
    q5["Sanal İşlem: Emir, Gerekçe, Onay"]
    q6["Portföy: Pozisyonlar + Kararlar"]
    q7["Karar Detayı ve Değerlendirme"]
    q8["Öğren + Ders"]
    q9["Hakkında, Veri Kaynağı ve Uyarılar"]
    q1 --> q2 --> q3 --> q4 --> q5 --> q6 --> q7 --> q8 --> q9
  end
  subgraph g1 ["P1 · Döngüyü güçlendirir"]
    direction TB
    r1["Bildirimler + push"]
    r2["Profil ve Ayarlar"]
    r3["Sözlük"]
    r4["İzlediklerin bölümü"]
    r5["Mini kontrol soruları"]
    r6["Satış kararının kendi değerlendirmesi"]
    r7["Portföy dağılımı"]
    r1 --> r2 --> r3 --> r4 --> r5 --> r6 --> r7
  end
  subgraph g2 ["P2 · Sonra"]
    direction TB
    t1["Fiyat Alarmı"]
    t2["Aylık Karar Özeti"]
    t3["Sanal portföyü sıfırlama"]
    t1 --> t2 --> t3
  end
  subgraph gx ["Kapsam dışı"]
    direction TB
    z1["Gerçek para ile işlem"]
    z2["Kişiye özel al, sat, tut tavsiyesi"]
    z3["Yarışma, liderlik tablosu, turnuva"]
    z1 --> z2 --> z3
  end
  classDef p0 fill:#C2E5FF,stroke:#3DADFF
  classDef p1 fill:#FFECBD,stroke:#FFC943
  classDef p2 fill:#D9D9D9,stroke:#B3B3B3
  classDef out fill:#FFCDC2,stroke:#FF7556
  class q1,q2,q3,q4,q5,q6,q7,q8,q9 p0
  class r1,r2,r3,r4,r5,r6,r7 p1
  class t1,t2,t3 p2
  class z1,z2,z3 out
```
