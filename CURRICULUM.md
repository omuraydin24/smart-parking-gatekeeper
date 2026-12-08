# Akıllı Apartman Otoparkı & Kota Kontrol Sistemi (ALPR Gatekeeper)

> **Geliştirici Profili:** Senior Frontend / Mobile Engineer (React, React Native, TypeScript) & Industrial Engineer
> **Hedef:** NestJS ekosistemini, ilişkisel veritabanı tasarımını, eşzamanlılık (concurrency) kontrolünü ve donanım/webhook entegrasyonlarını gerçek bir ürün geliştirerek öğrenmek.

---

## 1. Teknoloji Yığını (Tech Stack) & Neden Seçildiler?

Senin seçtiğin çekirdek teknolojilere ek olarak, endüstri standardı backend kaslarını geliştirecek kütüphaneler eklenmiştir:

### Çekirdek Stack (Senin Seçimin)

- **Backend:** Node.js + **NestJS** + TypeScript (Modüler mimari, Dependency Injection, Guard/Interceptor/Pipe kavramlarını öğretir).
- **Web Paneli:** **Next.js** (Site yönetimi için daire/plaka tanımlama, ihlal raporları, canlı kapı durumu).
- **Mobil Uygulama:** **React Native (Expo)** (Daire sakinleri için: içeride hangi aracım var, misafir/2. araç bildirimi, uzaktan acil kapı açma).
- **Görüntü İşleme Katmanı:** ClearCam + ALPR (Plaka Tanıma) veya geliştirme aşamasında **Mock Camera Simulator** scripti.

### Backend Öğrenimi İçin Kritik Ek Kütüphaneler

- **Veritabanı:** **PostgreSQL** (Daire-Araç ilişkileri ve ACID transaction garantisi için).
- **ORM:** **Prisma** veya **Drizzle ORM** _(Öneri: NestJS ile çok temiz entegre olduğu ve şema okuması kolay olduğu için **Prisma** ile başla)._
- **Önbellek & Kilit (Locking):** **Redis (`ioredis`)** (Kapı sensöründen 1 saniyede 10 kez gelen aynı plaka isteğini tekilleştirmek / debounce etmek için).
- **Doğrulama (Validation):** `class-validator` & `class-transformer` (NestJS DTO standartları için) veya `zod`.
- **Gerçek Zamanlı İletişim:** **Socket.io (`@nestjs/websockets`)** veya **Server-Sent Events (SSE)** (Kapı açıldığında veya kaçak giriş olduğunda Web panelini anında güncellemek için).
- **Dosya Depolama:** **MinIO** (Lokal S3 alternatifi — giriş/çıkış anındaki kamera fotoğraflarını saklamak için).
- **API Dokümantasyonu:** **Swagger (`@nestjs/swagger`)** (Backend uçlarını frontend yazmadan test etmek ve belgelemek için).
- **Altyapı:** **Docker & Docker Compose** (Postgres, Redis ve MinIO'yu tek komutla ayağa kaldırmak için).

---

## 2. Sistem Mimarisi & İş Kuralları (Business Logic)

### Temel Domain Kuralları

1. **Daire Kotası (Quota Rule):** Her dairenin (`Apartment`) sistemde birden fazla kayıtlı plakası (`Vehicle`) olabilir (örn. eşinin arabası ve kendi arabası). Ancak **aynı anda otoparkın içinde (`isInside = true`) en fazla 1 araç bulunabilir.**
2. **Giriş Kamerası Akışı (`ENTRY`):**
   - Plaka kayıtlı değilse -> **REDDET** (`UNKNOWN_PLATE`), kapıyı açma, logla.
   - Plaka kayıtlı ama aynı daireye ait başka bir araç zaten içerideyse -> **REDDET** (`QUOTA_EXCEEDED`), kapıyı açma, mobil uygulamaya _"Dairenizde zaten 34 ABC 123 plakalı araç içeride olduğu için 34 XYZ 789 aracına kapı açılmadı"_ bildirimi at.
   - Plaka kayıtlı ve dairenin içeride aracı yoksa -> **ONAYLA** (`ALLOWED`), aracı `isInside = true` yap, **Röle/Kapı Tetikleyiciye** `OPEN` sinyali gönder.
3. **Çıkış Kamerası & Kaçak Giriş (Tailgating) Akışı (`EXIT`):**
   - Bir araç başka bir aracın hemen arkasından (tampon tampona) girerek kotayı aştıysa (`isInside = false` görünüyorsa ama çıkış kamerası onu yakaladıysa):
   - **Kapıyı Kesinlikle Aç:** İçeride mahsur kalmaması ve trafiği kilitlememesi için çıkış kapısı tetiklenir.
   - **İhlal Kaydı Oluştur (`VIOLATION_TAILGATING`):** Sistem bu durumu `Anomaly / Violation` tablosuna kanıt fotoğrafıyla yazar ve yönetici paneline kırmızı uyarı düşürür.

---

## 3. Adım Adım GitHub & Monorepo Kurulumu

Projeyi tek bir repo altında (`Turborepo` veya standart klasör yapısı ile) tutmak TypeScript tiplerini paylaşmanı kolaylaştırır.

### Adım 3.1: GitHub Hesabı ve Repo Bağlantısı

Terminalinde aşağıdaki komutları sırasıyla çalıştır:

```bash
# 1. Git kurulumunu ve kullanıcı bilgilerini kontrol et
git config --global user.name "Adin Soyadin"
git config --global user.email "github-email@adresin.com"

# 2. Proje ana klasörünü oluştur ve içine gir
mkdir smart-parking-gatekeeper
cd smart-parking-gatekeeper
git init

# 3. GitHub CLI (gh) yüklüyse tek komutla private/public repo açıp bağla:
# (Yüklü değilse github.com üzerinden 'smart-parking-gatekeeper' adında boş bir repo aç)
gh repo create smart-parking-gatekeeper --public --source=. --remote=origin
```
