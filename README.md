# 🧵 TerziPano – Terzi Sipariş Yönetimi

TerziPano, küçük bir terzi dükkânının günlük işlerini tek ekrandan yönetmesi için geliştirilmiş bir web uygulamasıdır. Siparişler kanban panosunda aşama aşama takip edilir, müşterilerin ölçü kartları tarihli olarak saklanır, kapora ve kalan ödemeler otomatik hesaplanır. Sipariş hazır olduğunda müşteriye tek tıkla WhatsApp mesajı gönderilebilir.

> Bu proje, **Yapay Zeka Mesleki Gelişim Programı – Yapay Zeka Destekli Web Geliştirme** final projesi olarak hazırlanmıştır.

🔗 **Canlı demo:** https://terzipano.netlify.app

![Gösterge paneli](./screenshots/dashboard.jpg)

![Sipariş panosu](./screenshots/pano.jpg)

## Özellikler

| Ekran | Neler var? |
|---|---|
| **Gösterge Paneli** | Aktif / bu hafta teslim / geciken sipariş sayıları, bu ayki ciro, bugün–yarın prova ve teslim listesi, kalan ödemeler, son 6 ayın ciro grafiği |
| **Sipariş Panosu** | Alındı → Kesimde → Dikiliyor → Prova → Hazır → Teslim edildi sütunları, sürükle-bırak ve ok butonlarıyla aşama değiştirme, renkli aciliyet rozetleri (gecikti / 2 gün kaldı), arama ve filtreler |
| **Müşteriler** | Arama, müşteri kartları (sipariş sayısı, aktif iş, borç), müşteri detayı |
| **Ölçü Kartı** | Göğüs, bel, basen, omuz, kol, boy, iç bacak; tarihli ölçü geçmişi ve önceki ölçüye göre değişim okları |
| **Sipariş Formu** | Kayıtlı müşteri seçme veya formdan yeni müşteri ekleme, hizmet seçince fiyat + açıklama + tahmini teslim tarihi otomatik dolar, kapora/kalan hesabı, doğrulama mesajları |
| **Fiyat Listesi** | Hizmet ekleme / düzenleme / silme, tahmini süre, kaç siparişte kullanıldığı |
| **Ayarlar & Yedek** | Dükkân adı, koyu tema, JSON dışa/içe aktarma, örnek veri yükleme, verileri sıfırlama |

**Ekstralar:** WhatsApp "siparişiniz hazır" mesajı (`wa.me` linki, backend gerekmez) · aylık ciro grafiği · JSON yedekleme · koyu tema · mobil uyumlu arayüz.

## Kullanılan teknolojiler

- **React 18** + **Vite 5** – bileşen tabanlı arayüz ve hızlı geliştirme sunucusu
- **React Router 6** (`HashRouter`) – sayfa yönlendirme; statik hostinglerde ek ayar gerektirmez
- **Tailwind CSS 3** – stil ve koyu tema (`darkMode: 'class'`)
- **Recharts** – ciro grafiği
- **LocalStorage** – tüm veriler tarayıcıda saklanır (backend yok)
- Sürükle-bırak için harici kütüphane yerine yerleşik **HTML5 Drag and Drop API**

## Veri modeli

```js
customers: [{ id, name, phone, note, createdAt,
  measurements: [{ date, chest, waist, hip, shoulder, sleeve, height, inseam }] }]

services:  [{ id, name, price, estimatedDays }]

orders:    [{ id, customerId, serviceIds, description, fabric,
  status,   // alindi | kesim | dikim | prova | hazir | teslim
  orderDate, fittingDate, dueDate, deliveredAt,
  totalPrice, deposit, createdAt, updatedAt }]
```

Kalan ödeme `totalPrice - deposit` olarak hesaplanır ve ayrıca saklanmaz.

## Kurulum

```bash
git clone https://github.com/ayyaren/terzipano.git
cd terzipano
npm install
npm run dev      # http://localhost:5173
npm run build    # yayın için dist/ klasörü
```

İlk açılışta uygulama örnek verilerle gelir. **Ayarlar → Tüm verileri sil** ile sıfırdan başlayabilirsiniz.

## Proje yapısı

```
src/
  lib/store.jsx        # React Context + LocalStorage kalıcılığı, örnek veri
  lib/utils.js         # durumlar, tarih/para formatı, aciliyet, WhatsApp linki
  components/          # Layout, OrderCard, ortak UI (Modal, StatCard, ConfirmButton…)
  pages/               # Dashboard, Board, Customers, CustomerDetail, OrderForm, Services, Settings
```

## Yapay zeka kullanımı

Geliştirme sürecinde **Claude** (Anthropic) kullanıldı. Hangi aşamada nasıl kullanıldığı:

1. **Fikir üretme:** Yönerge Claude'a verildi; ilgi alanlarıma göre 4 fikir önerdi (alışveriş dürtü günlüğü, Etsy listeleme atölyesi, terzi sipariş panosu, staj takipçisi). Terzi sipariş panosunu seçip kapsamını genişlettik.
2. **Planlama:** Ekranlar (gösterge paneli, kanban, müşteriler, ölçü kartı, sipariş formu, fiyat listesi), ekstra özellikler ve LocalStorage veri modeli birlikte çıkarıldı.
   - Örnek istem: _"Terzi sipariş panosu fikrini biraz daha genişletelim; ekranları ve veri modelini çıkar."_
3. **Teknoloji seçimi:** React + Vite + Tailwind önerildi. Statik hostingde sorun çıkmaması için `HashRouter`, bağımlılığı azaltmak için sürükle-bırakta yerleşik HTML5 API tercih edildi.
4. **Bileşen üretimi:** Sayfa ve bileşenlerin ilk sürümleri Claude ile yazıldı; ardından tarayıcıda (StackBlitz) çalıştırılıp test edildi.
   - Örnek istem: _"Chrome'daki Claude uzantısını kullanarak yapmaya başla, ekstraları da yap."_
5. **Hata ayıklama:** Uygulama StackBlitz'te çalıştırılıp ekran ekran denendi. Bu sırada bulunan sorunlar düzeltildi: örnek veride "bu ayki ciro"nun 0 görünmesi, grafik ekseninde "B ₺" gibi anlaşılmaz etiketler, sayfa değişince ekranın yukarı kaymaması ve koyu temada silme butonlarının kırmızı görünmemesi.
6. **Yayına alma:** Kod GitHub'a yüklendi, Netlify GitHub deposuna bağlandı; `main` dalına yapılan her yükleme siteyi otomatik günceller.
7. **Dokümantasyon:** Bu README'nin taslağı Claude ile hazırlandı ve düzenlendi.

**Değerlendirme ve doğrulama:** Üretilen kod doğrudan kabul edilmedi. Her ekran elle denendi (sipariş ekleme, aşama değiştirme, ölçü ekleme, yedek alma/geri yükleme, koyu tema). Kullanıcı hatalarına karşı kontroller de eklendi: tarayıcının `confirm()` penceresi yerine iki adımlı onay butonu, kaporanın toplam tutarı aşamaması ve müşteri seçilmeden sipariş kaydedilememesi.

## Lisans

MIT
