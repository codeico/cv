# CV Upload Website

Website untuk upload lamaran CV menggunakan Next.js, Tailwind CSS, dan Supabase.

## Setup

### 1. Install Dependencies
```bash
cd cv-upload-app
npm install
```

### 2. Setup Supabase
1. Buat project baru di [Supabase](https://supabase.com)
2. Jalankan script SQL di `supabase-setup.sql` pada SQL Editor Supabase
3. Salin URL dan API Key dari Settings > API

### 3. Environment Variables
Edit file `.env.local` dan isi dengan data Supabase Anda:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password_here
```

### 4. Buat User Admin
Di Supabase Dashboard > Authentication > Users, buat user baru dengan email dan password yang sesuai dengan `.env.local`

### 5. Jalankan Aplikasi
```bash
npm run dev
```

## Fitur

### Halaman Utama (/)
- Upload file PDF dengan drag & drop
- Validasi format dan ukuran file (max 5MB)
- Toast notification untuk feedback

### Admin Panel (/admin)
- Login menggunakan email/password
- Dashboard untuk melihat file yang diupload per bulan
- Download semua file dalam format ZIP

## Struktur Database

### Table: cv_files
- `id` (UUID) - Primary key
- `nama_file` (STRING) - Nama file original
- `tanggal_upload` (TIMESTAMP) - Waktu upload

### Storage: cv-files bucket
- Menyimpan file PDF yang diupload
