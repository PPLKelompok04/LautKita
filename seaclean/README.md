# LautKita — Aplikasi Web

Next.js 16 (App Router) + PostgreSQL (Supabase, query SQL langsung lewat `pg`) + NextAuth + Tailwind CSS.

## Menjalankan di laptop

```bash
npm install
cp .env.example .env          # lalu isi nilainya
npm run db:migrate            # buat tabel di database
npm run db:seed               # buat akun admin pertama
npm run dev
```

Buka http://localhost:3000/login dan masuk dengan akun admin dari `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).

### Supabase Storage

Upload foto/dokumen langsung dari browser ke Supabase Storage. Buat bucket **public** bernama sesuai
`NEXT_PUBLIC_SUPABASE_BUCKET`, lalu di pengaturan bucket batasi tipe file `image/jpeg, image/png, application/pdf`
dan ukuran maksimal 10 MB.

## Struktur kode per PBI

Setiap PBI punya file sendiri supaya tidak saling bentrok:

| Bagian | Lokasi |
|---|---|
| Migrasi (SQL) | `db/migrations/<waktu>_pbiXX_nama.sql` |
| Validasi (zod) | `lib/validasi/<nama>.js` |
| Halaman & Server Action | `app/admin/<nama>/` |

Kode bersama: `lib/db.js` (koneksi & helper query), `lib/kolom.js` (daftar kolom yang sering dipakai), `lib/auth.js` (login & cek role), `lib/upload.js` + `components/InputFile.js` (upload file),
`components/PetaPilihLokasi.js` (pilih koordinat di peta), `components/admin/` (komponen form & tabel),
`lib/validasi/umum.js` (helper validasi).

Nama tabel & kolom di database memakai gaya `snake_case` (mis. `users.id_user`), tapi di kode JavaScript
tetap `camelCase` (mis. `user.id`). Caranya pakai alias di query, mis. `select id_user as id, nama_lengkap as nama`.

### Mengubah database

1. Buat file baru `db/migrations/<yyyymmddhhmmss>_pbiXX_keterangan.sql` berisi perintah SQL-nya
2. `npm run db:migrate` (hanya file yang belum pernah dijalankan yang dieksekusi)
3. Commit file SQL tersebut. Jangan ubah file migrasi yang sudah dijalankan di database tim

Setiap Server Action yang mengubah data **wajib** diawali `await requireRole("ADMIN")` (atau role lain yang sesuai).
