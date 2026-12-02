# SIPANDU 5.1.18

## Perbaikan GitHub Actions CodeQL
- Menyamakan revisi immutable `github/codeql-action/init` dan `github/codeql-action/analyze` ke v4.39.5. Log PR #272 dan #273 menunjukkan kedua action diperbarui terpisah sehingga konfigurasi yang dimuat dan action yang berjalan berbeda versi.
- Mengelompokkan pembaruan seluruh `github/codeql-action/*` dalam satu Dependabot pull request agar init dan analyze tidak diperbarui secara terpisah.
- Menambahkan tes regresi untuk memastikan kedua action selalu menggunakan SHA dan versi yang sama serta Dependabot mempertahankan grup pembaruan CodeQL.

## Versi aplikasi
- Web / PWA / Android: **5.1.18**.
- Versi diselaraskan pada `package.json`, metadata `index.html`, dan `public/manifest.webmanifest`.

## Catatan verifikasi
- GitHub Actions pada pull request perbaikan harus menjalankan tes regresi, CodeQL, build web, dan build Android.
- Tidak ada deployment produksi atau perubahan data produksi dalam perbaikan ini.
