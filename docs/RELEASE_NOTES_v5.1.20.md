# SIPANDU 5.1.20

## Penghapusan modul aplikasi
- Menghapus menu, rute tampilan, dan pemuatan komponen **Keamanan & Audit**, **Laporan Kinerja**, **Pendampingan Lapangan**, dan **Direct Message** dari aplikasi staf.
- Menghapus layanan klien untuk feed audit keamanan dan catatan kunjungan lapangan serta helper/tes khusus fitur tersebut.
- Menghapus tampilan/layanan Direct Message dan dokumentasi arsitekturnya dari branch ini.
- Menambahkan aturan Firestore yang secara eksplisit menolak akses klien ke koleksi legacy `fieldVisits` dan `conversations` beserta subkoleksi `messages`. Dokumen lama tetap disimpan; tidak ada penghapusan data.
- Memperbarui pengujian aturan agar akses ke modul yang dipensiunkan ditolak.

## Batas perubahan
- Modul Layanan PPKS tetap tersedia; helper validasi tanggal layanan dipisahkan dari helper lama yang khusus bernama field visit.
- Autentikasi, role/permission, pendaftaran, data PPKS, asesmen, dokumen, notifikasi layanan, dan biometrik perangkat tidak menjadi sasaran perubahan.
- Tidak ada penghapusan akun, dokumen Firestore, storage, secrets, atau konfigurasi billing.

## Versi dan verifikasi
- Versi dinaikkan ke **5.1.20** pada `package.json`, metadata HTML, dan manifest PWA. Workflow Android mengambil versi dari package.json saat build.
- Pemeriksaan CI pada pull request diperlukan sebelum perubahan dapat dinyatakan siap. Perubahan ini belum di-merge atau di-deploy ke produksi.
