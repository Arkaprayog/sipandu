# SIPANDU — Pendaftaran Mandiri dan Aktivasi Anggota

Dokumen ini menjelaskan alur pendaftaran terbuka SIPANDU. Pengguna dapat membuat akun dengan nama, email, dan kata sandi tanpa kode tim atau undangan Owner. Kepemilikan email diverifikasi melalui Firebase Authentication sebelum role anggota diterbitkan.

## Alur pendaftaran pengguna baru

1. Pengguna mengisi nama, email aktif, dan kata sandi. Firebase Authentication membuat identitas akun dan SIPANDU membuat profil dasar pada `userProfiles/{uid}`.
2. Aplikasi mengirim permintaan terautentikasi ke Worker `POST /register`. Worker memvalidasi Firebase ID token, UID/email, akun yang belum dinonaktifkan, email yang belum terverifikasi, serta memastikan akun belum memiliki role.
3. Worker mencatat status `pending_email` dalam KV `PENDING_REGISTRATIONS`. Pendaftaran tidak memerlukan pemeriksaan kamera atau layanan biometrik server.
4. Aplikasi mengirim tautan verifikasi melalui Firebase Authentication dan mengakhiri sesi pendaftaran.
5. Pengguna membuka tautan verifikasi email lalu masuk kembali. Halaman login memuat ulang status akun dan token Firebase.
6. Jika email sudah terverifikasi tetapi role belum diterbitkan, aplikasi memanggil Worker `POST /activate`. Worker mencocokkan UID/email dengan catatan KV, memeriksa status akun, lalu menetapkan custom claim `role=anggota` melalui Firebase Admin API.
7. Aplikasi menyegarkan ID token dan memastikan klaim anggota tersedia. Anggota mendapat layar dasar yang terisolasi; akses operasional/staf tetap memerlukan pemberian role oleh administrator.

## Pemulihan akun dan login

- Jika identitas Firebase sudah dibuat tetapi catatan pendaftaran belum tersimpan, login memeriksa `POST /registration-status` lalu mengulangi `POST /register` secara terautentikasi dengan UID yang sama.
- Jika profil Firestore belum dibuat karena proses sebelumnya terputus, login memeriksa profil dan membuat profil dasar hanya bila dokumen belum ada.
- Anggota yang emailnya belum terverifikasi tidak memperoleh akses aplikasi; sistem mengirim ulang tautan verifikasi dan mengakhiri sesi.
- Jika pengiriman email atau penyimpanan status gagal setelah akun Firebase dibuat, pengguna harus melanjutkan dengan email dan kata sandi yang sama, bukan membuat akun kedua.
- Biometrik perangkat (sidik jari/Face ID melalui Android native biometric prompt atau WebAuthn platform authenticator) tetap tersedia sebagai pembuka kunci lokal setelah akun terautentikasi. Fitur tersebut bukan pemeriksaan identitas server dan tidak menggantikan Firebase Authentication.

## Batas hak akses

- Pendaftar baru hanya memperoleh role anggota; role tidak pernah dipilih dari browser.
- `owner`, `supervisor`, dan `pendamping` yang sudah ada tidak ditimpa oleh jalur pendaftaran anggota.
- Firebase Firestore/Storage Rules tidak memasukkan anggota ke fungsi `isStaff()`. Tes emulator memastikan anggota ditolak pada koleksi PPKS, jawaban/arsip asesmen, intake responden, dokumen/surat staf, status/riwayat layanan, kunjungan, Direct Message, dan file Storage staf.
- Anggota hanya dapat membaca/mengelola profil `userProfiles/{uid}` miliknya sendiri; anggota tidak dapat menetapkan field role pada profil.
- Worker arsip Google Drive hanya mengizinkan role staf owner, supervisor, dan pendamping. Worker menolak anggota.

## Konfigurasi Worker pendaftaran

Worker `sipandu-registration` memerlukan:
- Secret `FIREBASE_AUTH_API_KEY`
- Secret `FIREBASE_SERVICE_ACCOUNT_JSON` dengan izin minimum untuk memperbarui custom claims Firebase Authentication (`firebaseauth.users.update`)
- Secret `TURNSTILE_SECRET_KEY` untuk formulir publik
- Variabel proyek Firebase dan KV `PENDING_REGISTRATIONS`

Periksa `GET /health`. Endpoint ini hanya menunjukkan kelengkapan konfigurasi inti Worker; bukan pengganti tes end-to-end Firebase Authentication, IAM, email, dan pemberian role.

## Pemulihan kegagalan

- Jika `/register` gagal, jangan membuat akun baru. Masuk kembali menggunakan email dan kata sandi yang sama agar SIPANDU dapat memeriksa dan memulihkan catatan pendaftaran.
- Jika `/activate` gagal karena IAM, Worker tidak memberikan akses. Administrator memperbaiki izin service account `FIREBASE_SERVICE_ACCOUNT_JSON` untuk `firebaseauth.users.update`, lalu pengguna masuk kembali.
- Endpoint `POST /activation-diagnostics` dapat memeriksa apakah service account Worker memiliki izin tersebut tanpa mengubah role pengguna. `permissionCheckStatus=unavailable` bukan bukti izin tersedia ataupun tidak tersedia.
- Jika Worker/jaringan tidak tersedia, proses gagal dan akses anggota tidak diberikan sebelum role Firebase yang sah tersedia.
- Akun yang dinonaktifkan, token invalid, role yang tidak dikenal, atau klaim role yang sudah ada tidak boleh ditimpa oleh pendaftaran mandiri.

## Fitur persetujuan lama

Endpoint `/owner/pending`, `/owner/approve`, `/owner/reject`, dan `/restore-invitation` tetap dipertahankan untuk menangani catatan legacy. Endpoint tersebut bukan prasyarat pendaftaran mandiri baru.

## Checklist verifikasi sebelum menyatakan seluruh alur siap produksi

1. Daftar akun sintetis baru dan pastikan identitas Firebase serta profil dibuat tanpa duplikasi.
2. Pastikan Worker hanya mencatat `pending_email` setelah Firebase ID token, UID, status akun, dan ketiadaan role divalidasi.
3. Verifikasi email, masuk kembali, dan pastikan Worker menerbitkan `role=anggota`.
4. Uji akun nonaktif, email belum terverifikasi, token invalid, catatan KV hilang, IAM Firebase tidak cukup, dan jaringan terputus; semua harus ditangani tanpa memberikan akses staf.
5. Pastikan anggota tidak dapat membaca data responden/staf melalui Firestore, Storage, Worker arsip, atau Direct Message.
6. Uji pemulihan akun setelah aplikasi ditutup di tengah pendaftaran dan login berulang dengan akun lama.
7. Pastikan login biometrik lokal tetap bekerja pada perangkat Android yang mendukungnya.

Batas bukti: tes unit/emulator dan metadata deployment tidak menggantikan pengujian end-to-end dengan akun Firebase/Google Workspace sintetis. Jangan gunakan data responden ODHIV nyata untuk tes.
