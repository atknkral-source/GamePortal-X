# GamePortal X — başlangıç paketi

Bu paket, GamePortal X için çalışan bir **ön yüz + Supabase bağlantı taslağıdır**. Tasarım ve mağaza ekranı hazırdır. Gerçek üyelik, katalog, dosya yükleme ve kullanıcı kütüphanesi için aşağıdaki bağlantı adımları gerekir.

## Önce bilmen gerekenler
- Bu paket tek başına internette yayınlanmış bir mağaza değildir.
- Gerçek para ile satış/ödeme henüz etkin değildir. Ödeme sağlayıcısı, işletme/yasal süreçler ve hesaplar için velinle birlikte ilerlemelisin.
- Yalnızca dağıtım hakkına sahip olduğun oyunları ekle. Başkasının oyun dosyasını izinsiz satma/paylaşma.
- Oyun dosyaları özel depoda tutulacak. Satın alma sistemi bağlanmadan ücretli oyun indirme açılmaz.
- Supabase anahtarlarını kimseyle paylaşma. `service_role` anahtarını asla `app.js` içine koyma.

## 1) Supabase projesi
1. Velinle birlikte Supabase hesabı/projesi oluşturun: https://supabase.com
2. Project Settings → API bölümünden **Project URL** ve **anon/public key** değerlerini alın.
3. `app.js` dosyasının en üstündeki iki alanı doldurun:
   - `SUPABASE_URL_BURAYA`
   - `SUPABASE_ANON_KEY_BURAYA`
   Buraya sadece anon/public anahtar gelir. Service role anahtarı gelmez.

## 2) Veritabanı ve güvenlik
1. Supabase projesinde SQL Editor'ü açın.
2. `supabase/schema.sql` içeriğini yapıştırıp çalıştırın.
3. Storage bölümünde `game-covers` ve `game-files` bucket'ları SQL ile oluşturulur. `game-files` private kalır.
4. İlk hesapla kayıt olup giriş yaptıktan sonra SQL Editor'de şu komutu çalıştırın; `KULLANICI_UUID` yerine Authentication → Users ekranındaki kendi kullanıcı UUID'nizi yazın:
   `update public.profiles set is_admin = true where id = 'KULLANICI_UUID';`
   Bu işlem mağaza sahibinin hesabına yönetici yetkisi verir. UUID'yi herkese açık paylaşmayın.

## 3) Siteyi yayınlama
En kolay seçeneklerden biri Vercel:
1. Proje dosyalarını GitHub'da yeni bir depoya yükleyin.
2. https://vercel.com adresinden GitHub ile giriş yapıp depoyu içe aktarın.
3. Framework preset: **Other**; Build Command boş; Output Directory `.` (nokta).
4. Deploy'a basın. Vercel sana site adresi verir.

## 4) Yönetim paneli
Siteye yönetici olarak giriş yapınca sağ üstteki hesap düğmesi yönetim panelini açar. Buradan:
- oyun adı, açıklama ve fiyat ekleme,
- kapak resmi ve oyun dosyası yükleme,
- oyunu katalogdan silme yapılabilir.

Fiyatı değiştirme, ücretsiz yapma ve süreli indirim yönetimi bir sonraki geliştirme aşamasıdır; bu ilk pakette henüz yoktur.

## 5) Bu pakette hazır olanlar
- Mobil uyumlu GamePortal X tasarımı
- Oyun kataloğu, arama ve sıralama
- E-posta/şifre ile kayıt ve giriş
- Kullanıcı kütüphanesi
- Yönetici kontrolü
- Kapak ve oyun dosyası yükleme
- Ücretsiz oyunları kütüphaneye ekleme

## Henüz hazır olmayanlar
- Gerçek ödeme / sipariş / iade
- Ücretli oyun satın alma
- Otomatik indirim zamanlayıcısı
- Güvenli indirme bağlantısını kullanıcıya sunan Edge Function bağlantısının dağıtımı
- Yönetim panelinde fiyat düzenleme
- E-posta doğrulama ve hesap kurtarma ekranlarının özelleştirilmesi

Bunları gerçek satıştan önce, veli gözetiminde ve oyun dağıtım izinleri doğrulanarak eklemeliyiz.
