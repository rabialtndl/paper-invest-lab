# Ürün Mimarisi v1

Durum: **taslak, onay bekliyor.** Bu mimari onaylanmadan yeni UI ekranı tasarlanmayacak.

- Diyagramlar (GitHub'da görüntülenir): [diagrams.md](diagrams.md)
- Düzenlenebilir FigJam dosyası: [Ürün Mimarisi v1 – Sanal Borsa ve Öğrenme](https://www.figma.com/board/cgUL91F4NiHFuhXZsWDBMj)

## Kapsam

| Kapsamda | Kapsam dışı |
|---|---|
| Gerçek piyasa verisiyle sanal parayla yatırım | Gerçek para ile işlem |
| Karar gerekçesi kaydı ve sonradan değerlendirme | Kişiye özel al / sat / tut tavsiyesi |
| Kararlardan çıkan konularda öğrenme | Yarışma, liderlik tablosu, turnuva |

## Görsel dil (diyagramlar)

| Şekil / renk | Anlamı |
|---|---|
| Mavi dikdörtgen | Ekran |
| Mor | Ana menüde olmayan Sanal İşlem adımı |
| Sarı paralelkenar | Kullanıcı eylemi |
| Yeşil silindir | Kaydedilen veri |
| Turuncu | Finansal sonuç |
| Mor (değerlendirmede) | Karar kalitesi |

## Dört ana alan

| Alan | Amaç | Sayfalar |
|---|---|---|
| Ana Sayfa | Günün özeti: portföy durumu, bekleyen değerlendirme, sıradaki ders | Ana Sayfa · Bildirimler (P1) · Profil ve Ayarlar (P1) · Hakkında, Veri Kaynağı ve Uyarılar |
| Piyasalar | Gerçek piyasa verisiyle keşif; her karar burada başlar | Piyasalar · Arama katmanı · Hisse Detay · Fiyat Alarmı (P2) |
| Portföy | Ne var, ne yaptım, neden yaptım, nasıl sonuçlandı | Pozisyonlar · Kararlar (işlem geçmişi dahil) · Karar Detayı ve Değerlendirme · Aylık Karar Özeti (P2) |
| Öğren | Kendi kararlarından çıkan konuları öğrenip sonraki karara taşımak | Öğren · Ders · Sözlük (P1) |
| *Sanal İşlem (nav dışı)* | Her işlemi gerekçesiyle kaydetmek | 1 Emir → 2 Gerekçe → 3 Onay ve Özet |

## Kendi sayfası olmayan özellikler

| Özellik | Nerede | Neden |
|---|---|---|
| İşlem geçmişi | Portföy → Kararlar sekmesi | Her işlemin gerekçesi var; iki ayrı liste aynı şeyi gösterirdi |
| Pozisyon detayı | Hisse Detay | "Sanal pozisyonum" bölümü zaten orada |
| Değerlendirme | Karar Detayı'nın bir durumu | Aynı karar önce "bekliyor", vadesi dolunca "değerlendirme hazır" |
| Gerekçe kaydı | Sanal İşlem'in 2. adımı | Gerekçesiz işlem tamamlanamaz |
| Arama | Piyasalar üstünde katman | Ayrı sayfa gerektirmiyor |
| İzleme listesi (P1) | Piyasalar içinde bölüm | Ayrı sekme gereksiz |
| Bakiye tanıtımı | Ana Sayfa ilk açılış bandı | Onboarding 3 ekranda kalır |

## Finansal sonuç ve karar kalitesi

- **Finansal sonuç:** fiyat değişimi, kâr-zarar, aynı dönemde XU100.
- **Karar kalitesi:** yalnızca kontrol edilebilir maddeler — kaynak eklendi mi, vade ve çıkış planı var mıydı, pozisyon portföyün yüzde kaçı. Gerekçenin doğruluğuna sistem karar vermez; kullanıcı kendisi değerlendirir.
- Hangi dersin önerileceğini sonuç değil, eksik kalite maddesi belirler.

## Açık kararlar

1. **Alt menü:** onaylı Ana Sayfa v3'te 5 ikon var; mimari 4 sekme öneriyor.
2. **Başlangıç sanal bakiyesi:** ₺100.000 öneri, kesinleşmedi.
3. **Piyasa kapalıyken işlem:** son kapanış fiyatı mı, açılışı bekleme mi?
4. **Değerlendirme vadesi:** 1 hafta / 1 ay / 3 ay; satışta bağlı alımların değerlendirmesi erken açılıyor.
5. **Karar kalitesi maddeleri** henüz test edilmedi.
6. **Aydınlatma metni ve onay kaydı** akışta birer adım; içerikleri hukuken doğrulanmadı.
