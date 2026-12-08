# SHINE MOMENT — Panduan Instalasi, Google API & Deployment

## 1. Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.

### Akun Awal (Seed Otomatis)
- **Admin**: `admin@shinemoment.id` / `AdminShine2026!`
- **Client A (Demo Isolasi)**: `clientA@example.com` / `ClientA123!` (`evt-001`)
- **Client B (Demo Isolasi)**: `clientB@example.com` / `ClientB123!` (`evt-002`)

---

## 2. Konfigurasi Google Sheets & Google Drive API
Platform ini mendukung mode lokal (otomatis aktif tanpa kredensial) dan mode Google Cloud:

1. Buka [Google Cloud Console](https://console.cloud.google.com/), buat project baru.
2. Aktifkan **Google Sheets API** dan **Google Drive API**.
3. Buat **Service Account** (IAM & Admin -> Service Accounts) dan unduh file JSON key.
4. Buat Google Spreadsheet baru dengan 12 tab:
   `Users`, `Events`, `Orders`, `InvitationThemes`, `PhotoboothThemes`, `Packages`, `Guests`, `RSVP`, `Gallery`, `Payments`, `ActivityLogs`, `Settings`.
5. Bagikan (Share) Spreadsheet tersebut ke email Service Account sebagai **Editor**.
6. Buat folder `SHINE MOMENT` di Google Drive, bagikan ke email Service Account sebagai **Editor**, lalu salin Folder ID-nya.
7. Salin `.env.example` menjadi `.env.local` dan isi `GOOGLE_SHEETS_SPREADSHEET_ID`, `GOOGLE_DRIVE_ROOT_FOLDER_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, dan `GOOGLE_PRIVATE_KEY`.

---

## 3. Keamanan Multi-Tenant
Setiap endpoint event (`/api/events/[eventId]`, `/api/events/[eventId]/guests`, `/api/upload`) memvalidasi `owner_id` di backend melalui `requireEventOwnership()`. Client A tidak dapat membaca, mengubah, atau mengunggah file ke `evt-002` milik Client B (mengembalikan HTTP `403 Forbidden`).

---

## 4. Deployment
- **Vercel**: Push ke GitHub, hubungkan ke Vercel, masukkan Environment Variables dari `.env.example`, lalu deploy.
- **VPS / Docker**: Jalankan `npm run build && npm start`.
