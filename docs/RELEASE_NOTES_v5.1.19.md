# SIPANDU 5.1.19

## Penghapusan pemeriksaan wajah server-side
- Menghapus antarmuka pemeriksaan wajah dari pendaftaran dan login, endpoint terkait pada Worker pendaftaran, integrasi AWS Rekognition/STS, token bukti sekali pakai, dan kode Durable Object khusus untuk challenge wajah.
- Pendaftaran mandiri kini menggunakan Firebase Authentication, pencatatan `pending_email` pada Worker, verifikasi kepemilikan email, lalu penerbitan role `anggota` oleh Worker. Validasi Firebase ID token, UID, status akun, role, serta hak akses berbasis peran tetap diberlakukan.
- Login opsional melalui pemeriksaan wajah dihapus. Biometrik lokal Android/WebAuthn untuk membuka kunci perangkat tetap dipertahankan dan tidak digunakan sebagai bukti identitas server.

## Perlindungan data dan konfigurasi
- Tidak ada akun Firebase, profil, dokumen Firestore, data responden, atau catatan KV yang dihapus/diubah oleh perubahan kode ini.
- Binding aplikasi untuk Durable Object pemeriksaan wajah dihapus. Riwayat migrasi lama tetap dicantumkan dan tidak menggunakan `deleted_classes`, agar perubahan ini tidak meminta Cloudflare menghapus namespace beserta data tersimpannya.
- Tidak ada perubahan terhadap secret/kredensial AWS, Firebase, GitHub, atau Cloudflare dan tidak ada perubahan billing.
- Versi web/PWA/Android diselaraskan menjadi **5.1.19** pada `package.json`, metadata HTML, dan manifest PWA.

## Verifikasi
- Menambahkan pengujian pendaftaran Worker tanpa pemeriksaan wajah dan pengujian validasi body.
- Menambahkan pengujian helper pendaftaran mandiri pada klien.
- CI pada pull request harus memvalidasi bundle Worker, pengujian keamanan Worker, lint/test/build, serta dry-run konfigurasi deploy. Perubahan ini belum melakukan merge atau deployment produksi.
