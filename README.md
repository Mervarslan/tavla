# Tavla

Arkadaşlar arası online tavla. GitHub Pages'te çalışır, hamleler Firebase Firestore üzerinden senkronize olur. Kimsenin hesap açmasına gerek yok.

## Kurulum

### 1. Firebase projesi
1. https://console.firebase.google.com adresine Google hesabınla gir, **Proje ekle** → isim ver (ör. `tavla`). Google Analytics'i kapatabilirsin.
2. Sol menü **Build → Authentication → Get started → Sign-in method → Anonymous → Enable → Save**.
3. Sol menü **Build → Firestore Database → Create database** → bölge olarak `europe-west` seç → **Start in production mode**.
4. Firestore'da **Rules** sekmesine geç, oradaki her şeyi sil, bu klasördeki `firestore.rules` dosyasının içeriğini yapıştır, **Publish**.
5. Proje ana sayfasında **</>** (Web) simgesine bas, uygulamaya isim ver (Hosting kutusunu işaretleme) → **Register app**. Çıkan `firebaseConfig = { ... }` bloğundaki değerleri `firebase-config.js` dosyasına yapıştır.

### 2. GitHub Pages
1. GitHub'da yeni bir **public** repo aç (ör. `tavla`).
2. **Add file → Upload files** ile bu klasördeki dosyaları (`index.html`, `engine.js`, `firebase-config.js`, `firestore.rules`, `README.md`) sürükle → **Commit changes**.
3. Repo **Settings → Pages → Branch: main / (root) → Save**.
4. 1–2 dakika sonra oyun şu adreste açılır: `https://KULLANICI-ADIN.github.io/tavla/`

### 3. (Önerilen) Firebase'i sadece kendi sitene kilitle
Google Cloud Console → **APIs & Services → Credentials** → Firebase'in oluşturduğu **Browser key** → **Application restrictions: Websites** → `https://KULLANICI-ADIN.github.io/*` ekle → Save.

## Notlar
- `firebase-config.js` içindeki anahtarlar gizli değildir; erişimi kurallar ve 3. adımdaki kısıtlama korur.
- Ücretsiz Firebase kotası arkadaş grubu için fazlasıyla yeterli.
