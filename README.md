# Snap

Ofis içi mikro-task widget'ı. 1-to-1 görev transferi, kabul edildiğinde otomatik task'e dönüşür.

## Kurulum

### Gereksinimler

- [Node.js](https://nodejs.org) 18+
- [Rust](https://rustup.rs) (stable)
- macOS, Windows veya Linux

### 1. Supabase Projesi Oluştur

1. [supabase.com](https://supabase.com) üzerinde yeni proje oluştur
2. **Project Settings → API** altından `Project URL` ve `anon public` key'i kopyala
3. Supabase Dashboard → **SQL Editor** açarak sırayla çalıştır:
   - `supabase/migrations/001_schema.sql`
   - `supabase/migrations/002_rls.sql`
   - `supabase/migrations/003_task_trigger.sql`
4. **Authentication → URL Configuration** altına redirect URL ekle:
   - `http://localhost:1420`

### 2. Environment

```bash
cp .env.example .env
```

`.env` dosyasını düzenle:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

### 3. Bağımlılıkları Yükle

```bash
npm install
```

## Geliştirme

```bash
npm run tauri dev
```

İlk çalıştırmada Rust bağımlılıkları compile edilir (~3-5 dakika). Sonraki çalıştırmalar çok daha hızlıdır.

## Build

```bash
npm run tauri build
# Çıktı: src-tauri/target/release/bundle/
```

## Kullanım

1. Uygulamayı aç — magic link ile giriş yap
2. İlk girişte kullanıcı adı ve görünen ad oluştur
3. Widget sağ-alt köşede oturur, tıklayınca açılır
4. `Cmd+Shift+P` (Mac) / `Ctrl+Shift+P` (Win/Linux) → widget toggle + Send tab

## Test Akışı (2 kullanıcı)

1. Kullanıcı A'yı oluştur (bir pencere/profil)
2. Kullanıcı B'yi oluştur (farklı browser profili veya farklı makine)
3. A → Send tab → B'yi seç → mesaj yaz → Gönder
4. B'nin widget'ında Inbox'a kart düşer (OS bildirimi de gelir)
5. B → Kabul et
6. B'nin Tasks tab'ında görev görünür
7. B → Done işaretler
8. A'nın gönderilenlerde `1 kabul` sayacı artar
