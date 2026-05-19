# TODO List - Perbaikan Setting Page

## Task
Memperbaiki ketidaksesuaian field nama_sekolah antara API dan frontend

## Steps
- [x] 1. Analisis kode dan identifikasi masalah
- [x] 2. Konfirmasi dengan user
- [x] 3. Perbaiki interface AppSetting (ubah school_name → nama_sekolah)
- [x] 4. Perbaiki fetchSetting (ubah data.school_name → data.nama_sekolah)
- [x] 5. Verifikasi perbaikan - Semua field sudah konsisten

## Detail Perbaikan
- **Lokasi**: `src/app/setting/page.tsx`
- **Masalah**: API mengembalikan `nama_sekolah`, tapi frontend akses `school_name`
- **Solusi**: Ubah semua referensi ke `nama_sekolah`

