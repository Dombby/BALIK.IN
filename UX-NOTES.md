# UX-NOTES.md — Balik.in (Lost & Found Information System)

> **Catatan Kejujuran Akademik:**  
> Dokumen ini dibuat untuk mendukung presentasi UAS mata kuliah **Interaksi Manusia dan Komputer (IMK)**.  
> **Empathy Map** dan **User Persona** di bagian Design Thinking merupakan **asumsi awal yang belum divalidasi** melalui wawancara pengguna nyata. Tidak ada hasil wawancara atau skor pengujian usability fiktif yang dicantumkan. Seluruh elemen UI dan hukum UX yang tercantum di bawah **benar-benar diimplementasikan** di dalam kode aplikasi `BALIK.IN`.

---

## 1. Tabel Elemen UI yang Diterapkan

| # | Nama Elemen | Kategori | Fungsi | Lokasi di Aplikasi |
|---|---|---|---|---|
| 1 | **Container** | Layout | Membungkus tampilan aplikasi dalam bingkai ponsel mobile-first di tengah layar desktop (`max-w-[412px]`) dan layar penuh di mobile. | `src/components/layout/MobileFrame.jsx` (seluruh halaman) |
| 2 | **Card** | Containment | Mengelompokkan informasi barang, statistik KPI, notifikasi kecocokan, riwayat, dan antrean verifikasi. | `src/components/ui/Card.jsx` — Beranda, Pencarian, Detail, Riwayat, Chat, Notifikasi, Profil, Dashboard Admin |
| 3 | **Carousel** | Navigation / Display | Menampilkan 3 banner informasi & tips keamanan secara bergeser otomatis maupun manual dengan indikator titik. | `src/components/ui/Feedback.jsx` (`Carousel`) — Beranda |
| 4 | **Icon** | Visual / Symbolic | Memperkuat pemindaian visual kategori barang, status, tombol navigasi, dan indikator privasi (`lucide-react`). | `src/components/ui/CategoryIcon.jsx` & seluruh halaman |
| 5 | **Primary Button** | Action | Menjalankan aksi utama berwarna teal `#0F766E` dengan tinggi minimal 44px–50px. | `src/components/ui/Button.jsx` — Masuk, Lanjut, Kirim Laporan, Klaim Barang, Setujui |
| 6 | **Secondary Button** | Action | Menjalankan aksi pendamping (outline/subtle) agar tidak bersaing dengan CTA utama. | `src/components/ui/Button.jsx` — Kembali, Reset, Tanya Pelapor, Lihat Riwayat |
| 7 | **Segmented Control** | Selection | Berpindah antar tampilan/filter setara dalam satu konteks tanpa memuat ulang halaman. | `src/components/ui/SegmentedControl.jsx` — Auth (Masuk/Daftar), Pencarian (Semua/Hilang/Ditemukan), Riwayat (Laporan/Klaim), Notifikasi, Dashboard Admin |
| 8 | **Sticky Action Button** | Action | Menjaga tombol aksi utama tetap berada di *thumb zone* bawah saat layar digulir. | `src/components/ui/Feedback.jsx` (`StickyActionBar`) — Detail Barang, Form Laporan, Klaim Barang |
| 9 | **Textbox** | Input | Menerima teks pendek/panjang (pencarian, judul, deskripsi, ciri khusus rahasia, pesan chat, email, nomor HP). | `src/components/ui/Inputs.jsx` (`Textbox`, `TextArea`) — Auth, Pencarian, Form Laporan, Klaim, Chat, Modal Tolak Admin |
| 10 | **Checkbox** | Input / Selection | Mengonfirmasi pernyataan kebenaran laporan, kejujuran klaim, ketentuan akun, dan preferensi notifikasi. | `src/components/ui/Inputs.jsx` (`Checkbox`) — Auth (Daftar), Form Laporan (Tinjau), Klaim, Profil |
| 11 | **Date Picker** | Input / Picker | Memilih tanggal kejadian laporan atau menyaring laporan berdasarkan tanggal mulai. | `src/components/ui/Inputs.jsx` (`DatePicker`) — Form Laporan langkah Lokasi, Bottom Sheet Filter Pencarian |
| 12 | **List Picker** | Input / Picker | Memilih opsi terstruktur (`<select>`) untuk kota, area kampus/publik, kategori, status, dan pengurutan. | `src/components/ui/Inputs.jsx` (`ListPicker`) — Form Laporan langkah Lokasi, Bottom Sheet Filter Pencarian |
| 13 | **Image Upload** | Input / Media | Mengunggah foto barang/bukti klaim dengan pratinjau instan, tombol ganti/hapus, dan opsi contoh cepat demo. | `src/components/ui/Inputs.jsx` (`ImageUpload`) — Form Laporan langkah Detail, Klaim Barang |
| 14 | **Bottom Navigation** | Navigation | Navigasi utama 5 menu bawah adaptif sesuai peran (Guest, Member, Admin) dengan badge penghitung. | `src/components/layout/BottomNav.jsx` — Beranda, Pencarian, Riwayat, Chat, Notifikasi, Profil, Dashboard Admin |
| 15 | **Breadcrumbs** | Navigation | Menunjukkan jejak hierarki halaman aktif agar pengguna dapat kembali ke tingkat sebelumnya dengan jelas. | `src/components/ui/Feedback.jsx` (`Breadcrumbs`) — Detail Barang, Klaim Barang, Dashboard Admin |
| 16 | **Link** | Navigation | Tautan teks interaktif untuk berpindah ke daftar lengkap, melewati onboarding, atau kembali dari breadcrumb. | Beranda (`Lihat semua`), Onboarding (`Lewati`), Breadcrumbs, Auth (`Lupa kata sandi?`) |
| 17 | **Bottom Sheet** | Overlay | Panel geser dari bawah untuk filter lanjutan & pengurutan tanpa mengacaukan layar utama Pencarian. | `src/components/ui/Overlay.jsx` (`BottomSheet`) — Halaman Pencarian |
| 18 | **Modal Dialog** | Overlay | Meminta konfirmasi eksplisit untuk aksi penting/kritis (Tolak laporan/klaim dengan alasan, Reset Data, Konfirmasi Dikembalikan). | `src/components/ui/Overlay.jsx` (`ModalDialog`) — Detail Barang, Profil, Dashboard Admin |
| 19 | **Drawer** | Navigation / Overlay | Menu samping geser berisi info pengguna, tombol Ganti Peran Demo, pintasan halaman, tips keamanan, dan reset demo. | `src/components/layout/AppDrawer.jsx` — Diakses dari ikon menu TopBar |
| 20 | **Badge** | Indicator | Label ringkas warna + teks + ikon untuk kategori, tipe `Hilang` (merah) / `Ditemukan` (hijau), jumlah belum dibaca, dan skor kecocokan. | `src/components/ui/Badge.jsx` (`Badge`, `TypeBadge`) — Kartu barang, Detail, Notifikasi, BottomNav |
| 21 | **Toast** | Feedback | Umpan balik mengambang sementara untuk aksi berhasil/informasi (laporan terkirim, peran diganti, klaim disetujui, filter diterapkan). | `src/components/ui/Overlay.jsx` (`ToastContainer`) — Global via `AppContext` |
| 22 | **Inline Validation** | Feedback | Pesan kesalahan tepat di bawah kolom input saat pengguna belum memenuhi syarat atau format belum valid. | `src/components/ui/Inputs.jsx` (`FieldError`) — Auth, Form Laporan (tiap langkah), Klaim, Modal Tolak Admin |
| 23 | **Status Indicator** | Indicator | Titik warna + label teks status siklus hidup barang (`Dilaporkan`, `Diverifikasi`, `Diklaim`, `Dikembalikan`, `Ditolak`). | `src/components/ui/Badge.jsx` (`StatusIndicator`) — Kartu barang, Detail, Riwayat, Dashboard Admin |
| 24 | **Stepper** | Progress | Penunjuk progres horizontal 4 tahap pada form laporan (`Kategori → Detail → Lokasi → Tinjau`) dan timeline vertikal status. | `src/components/ui/Feedback.jsx` (`Stepper`) & `src/components/domain/Timeline.jsx` — Form Laporan, Detail, Riwayat |
| 25 | **Skeleton Loading** | Feedback | Placeholder shimmer sementara saat daftar barang di Beranda atau hasil filter Pencarian sedang dimuat ulang. | `src/components/ui/Feedback.jsx` (`SkeletonCard`, `SkeletonList`) — Beranda, Pencarian |
| 26 | **Empty State** | Feedback | Tampilan ramah berisi ikon, penjelasan singkat, dan tombol aksi saat data/hasil filter/akses belum tersedia. | `src/components/ui/Feedback.jsx` (`EmptyState`) — Pencarian, Riwayat, Chat, Notifikasi, Dashboard Admin, proteksi Guest |

---

## 2. Tabel Hukum UX yang Diterapkan

| # | Hukum UX | Penerapan Konkret di Balik.in | Manfaat bagi Pengguna |
|---|---|---|---|
| 1 | **Fitts's Law** | Seluruh tombol utama, item bottom navigation, tab segmented control, dan ikon header memiliki target sentuh minimal `44px × 44px` (`touch-target`). Aksi primer berada di *thumb zone* bawah (`StickyActionBar`, `BottomNav`). | Mempercepat penekanan tombol dengan satu tangan dan meminimalkan salah ketuk pada layar ponsel. |
| 2 | **Hick's Law** | Beranda menonjolkan 2 CTA utama (**Saya Kehilangan** & **Saya Menemukan**); form laporan dipecah menjadi 4 langkah pendek; filter lanjutan disimpan di **Bottom Sheet**. | Menurunkan beban pengambilan keputusan dan mencegah kebingungan akibat terlalu banyak pilihan sekaligus. |
| 3 | **Jakob's Law** | Pola navigasi bawah 5 tab, header kembali di kiri atas, kotak pencarian di atas, kartu katalog 2 kolom, dan alur chat gelembung mengikuti kebiasaan aplikasi kampus/marketplace umum. | Pengguna baru langsung memahami cara kerja Balik.in tanpa perlu belajar ulang pola navigasi. |
| 4 | **Miller's Law** | Grid kategori disusun 4×2 (8 item terkelompok), KPI Admin dibatasi 4 metrik inti, kartu barang hanya menampilkan 4–5 informasi esensial (foto, tipe, judul, area, tanggal), dan form laporan dibagi 4 langkah. | Memudahkan pemindaian informasi tanpa membebani memori kerja jangka pendek. |
| 5 | **Postel's Law** | Input pencarian menoleransi spasi berlebih dan huruf besar/kecil (`normalizeQuery`). Input nomor HP otomatis menormalisasi format `+62`, `62`, spasi, maupun tanda hubung (`normalizePhone`). | Mengurangi friksi dan kegagalan submit akibat perbedaan kebiasaan format pengetikan pengguna. |
| 6 | **Tesler's Law** | Kompleksitas pencocokan laporan (kategori + kedekatan koridor Banjarmasin/Banjarbaru/Martapura + selisih tanggal) dan penyamaran privasi (`ciriKhusus` & `noHp`) ditangani otomatis oleh sistem di belakang layar. | Pengguna cukup mengisi data dasar; sistem otomatis menyarankan kecocokan dan menjaga keamanan data. |
| 7 | **Von Restorff Effect** | Badge **Hilang** menggunakan merah kontras, **Ditemukan** menggunakan hijau kontras (selalu disertai ikon & teks), tombol **Lapor** menonjol di tengah bottom nav, dan kartu kecocokan memakai aksen oranye `#F59E0B`. | Informasi paling penting langsung menarik perhatian di atas latar netral `#F8FAFC`. |
| 8 | **Peak–End Rule** | Halaman `SuccessPage` menyajikan konfirmasi tiket yang meyakinkan setelah lapor/klaim, serta tampilan khusus bernuansa apresiasi saat barang berhasil `Dikembalikan`. | Meninggalkan kesan akhir yang positif, tenang, dan meningkatkan kepercayaan pada sistem. |
| 9 | **Aesthetic–Usability Effect** | Tipografi `Plus Jakarta Sans`, rasio kontras sesuai WCAG AA, sudut membulat konsisten (`rounded-xl`/`rounded-2xl`), whitespace seimbang, foto realistis/ilustrasi serasi, dan transisi halus. | Antarmuka terasa rapi, modern, dan terpercaya sehingga pengguna lebih sabar saat menjalani proses verifikasi klaim. |
| 10 | **Gestalt** *(Proximity, Similarity, Continuity, Common Region)* | Informasi setiap barang dikelompokkan dalam kartu putih terpisah (*Common Region*), jarak antar grup elemen konsisten (*Proximity*), badge status memakai bentuk serupa (*Similarity*), dan garis vertikal/horizontal pada `Stepper` & `Timeline` menuntun alur mata (*Continuity*). | Struktur visual langsung terbaca sebagai satu kesatuan alur tanpa memerlukan banyak garis pemisah keras. |

---

## 3. Draf Design Thinking

> **Penting:** Bagian **Empathy Map** dan **User Persona** di bawah ini disusun sebagai **asumsi awal yang belum divalidasi** (hipotesis perancangan untuk tugas UAS IMK, belum berasal dari hasil wawancara atau survei lapangan).

### 3.1 Empathy Map *(Asumsi Awal — Belum Divalidasi)*

**Target:** Mahasiswa / pengunjung ruang publik di Banjarmasin, Banjarbaru, dan Martapura yang baru kehilangan atau menemukan barang.

| Kuadran | Hipotesis / Asumsi Awal |
|---|---|
| **Says (Mengatakan)** | *"Barangku kayaknya ketinggalan di kantin/parkiran, tanya ke siapa ya?"*, *"Kalau aku share foto dompet & nomor HP di grup WA, takut disalahgunakan orang."* |
| **Thinks (Memikirkan)** | *"Semoga masih ada yang jujur menemukan"*, *"Bagaimana membuktikan ini benar punyaku tanpa ribet?"*, *"Apakah informasi di media sosial masih relevan atau sudah dikembalikan?"* |
| **Does (Melakukan)** | Mengirim pesan ke banyak grup WA/Telegram kelas, mengecek pos satpam berulang kali, menelusuri story Instagram yang cepat tenggelam. |
| **Feels (Merasakan)** | Cemas, terburu-buru, ragu mempublikasikan nomor HP atau isi dompet ke publik, lega jika ada status kejelasan dari pihak kampus/admin. |

### 3.2 User Persona *(Asumsi Awal — Belum Divalidasi)*

| Atribut | Persona 1: Pemilik Barang *(Asumsi Awal)* | Persona 2: Penemu / Admin Kampus *(Asumsi Awal)* |
|---|---|---|
| **Nama (Fiktif)** | Nadia Rahmawati (20 th) | Rizky Pratama (23 th) |
| **Peran** | Mahasiswa aktif di ULM Kayutangi, Banjarmasin | Relawan Admin Lost & Found area Banjarbaru |
| **Perangkat Utama** | Smartphone Android (sering dipakai satu tangan saat di jalan/kelas) | Smartphone & laptop untuk verifikasi laporan/klaim |
| **Tujuan** | Segera mencari tahu apakah barangnya ditemukan, melapor cepat, dan mengambilnya dengan aman. | Menjaga keaslian laporan, mencegah klaim palsu, dan mempertemukan pemilik asli dengan penemu. |
| **Hambatan / Pain Points** | Info tercecer di banyak grup chat, khawatir nomor HP disebarkan publik, bingung status laporan sudah ditindaklanjuti atau belum. | Sulit memverifikasi siapa pemilik sah jika ciri khusus barang sudah terlanjur tersebar di postingan publik. |

### 3.3 Point of View (POV)

> Mahasiswa dan pengunjung kampus di wilayah Banjarmasin, Banjarbaru, dan Martapura **membutuhkan** satu platform Lost & Found terstruktur yang menjaga privasi ciri khusus serta kontak pribadi, **karena** penyebaran laporan melalui grup chat membuat informasi cepat tenggelam, rawan klaim palsu, dan tidak memiliki kejelasan status pengembalian.

### 3.4 How Might We (HMW)

1. *How Might We* memudahkan pengguna melaporkan barang hilang atau temuan di bawah 1 menit meski sedang panik?
2. *How Might We* melindungi ciri khusus barang dan nomor HP agar tidak disalahgunakan, sekaligus tetap memudahkan proses klaim yang adil?
3. *How Might We* membantu pengguna menyadari adanya barang yang berpotensi cocok tanpa harus memeriksa satu per satu secara manual?
4. *How Might We* memberikan kepastian status bagi pemilik, penemu, dan Admin dari awal pelaporan hingga barang benar-benar dikembalikan?

### 3.5 Information Architecture (IA)

```text
Balik.in (Mobile-First Web App)
├── Onboarding (/onboarding) — Splash + 3 Slide (Lewati / Mulai)
├── Autentikasi (/auth) — Masuk / Daftar
├── Beranda (/) — Banner Carousel, CTA Hilang/Ditemukan, Kategori, Laporan Terbaru
├── Pencarian (/search) — Keyword, Filter Bottom Sheet (Kategori, Kota, Tanggal, Status, Urut)
│   └── Detail Barang (/items/:id) — Foto, Ciri Umum, Kotak Privasi, Timeline, Cocok Otomatis
│       └── Klaim Barang (/items/:id/claim) — Pertanyaan Ciri Khusus & Unggah Bukti
├── Form Laporan Bertahap (/report) — Stepper: Kategori → Detail → Lokasi → Tinjau
├── Konfirmasi Sukses (/success) — Tiket Laporan / Klaim / Barang Kembali
├── Riwayat & Timeline (/history) — Laporan Saya / Klaim Saya (Timeline Status)
├── Chat Simulasi (/chat, /chat/:roomId) — Ruang percakapan penemu & pemilik (masking HP)
├── Notifikasi (/notifications) — Saran Barang Cocok otomatis & Pembaruan Status
├── Profil & Pengaturan (/profile) — Identitas, Ganti Peran Demo, Preferensi, Reset Data
└── Dashboard Admin (/admin) — KPI, Verifikasi Laporan, Verifikasi Klaim, Serah Terima
```

### 3.6 User Flow (Alur Utama End-to-End)

```mermaid
flowchart TD
  A["Splash & Onboarding (bisa dilewati)"] --> B["Beranda (Guest / Member)"]
  B --> C{"Tujuan Pengguna"}
  C -->|"Lapor Hilang / Temuan"| D["Form 4 Langkah: Kategori -> Detail -> Lokasi -> Tinjau"]
  D --> E["Status: Dilaporkan (Tiket Sukses)"]
  E --> F["Admin: Tinjau Laporan"]
  F -->|"Setujui"| G["Status: Diverifikasi (Tayang Publik)"]
  F -->|"Tolak + Alasan"| X["Status: Ditolak (Notifikasi ke Pelapor)"]
  C -->|"Cari Barang"| H["Pencarian & Filter Bottom Sheet"]
  H --> I["Detail Barang (Ciri Khusus & HP Tersembunyi)"]
  G --> I
  I -->|"Klaim Barang"| J["Form Klaim: Jawab Ciri Khusus + Unggah Bukti"]
  J --> K["Admin: Bandingkan Kunci Rahasia vs Jawaban"]
  K -->|"Setujui Klaim"| L["Status: Diklaim (HP Terbuka & Chat Aktif)"]
  K -->|"Tolak + Catatan"| Y["Klaim Ditolak (Notifikasi)"]
  L --> M["Chat & Titik Temu Aman"]
  M --> N["Konfirmasi: Dikembalikan (Selesai)"]
```

### 3.7 Rencana Usability Testing *(Belum Dilaksanakan — Rencana Uji)*

> **Catatan:** Pengujian usability dengan partisipan nyata **belum dilaksanakan**. Bagian ini berisi protokol rencana evaluasi yang siap dijalankan setelah prototipe selesai.

- **Target Partisipan:** 5 mahasiswa/pengguna smartphone di lingkungan Banjarmasin, Banjarbaru, atau Martapura (usia 18–25 tahun).
- **Metode:** *Moderated Think-Aloud Usability Testing* (15–20 menit per partisipan) dengan observasi langsung pada layar ponsel.
- **Skenario Tugas Uji:**
  1. **Tugas 1 (Guest):** Cari dompet kulit cokelat di area ULM Kayutangi menggunakan fitur filter, lalu identifikasi apakah nomor HP pelapor dapat langsung dilihat.
  2. **Tugas 2 (Member — Lapor):** Buat laporan baru barang temuan melalui form 4 langkah termasuk mengisi ciri khusus rahasia.
  3. **Tugas 3 (Member — Klaim):** Ajukan klaim pada salah satu barang berstatus `Diverifikasi` dengan menjawab pertanyaan ciri khusus.
  4. **Tugas 4 (Admin):** Verifikasi laporan baru dan bandingkan jawaban klaim dengan ciri khusus rahasia, lalu setujui klaim tersebut.
  5. **Tugas 5 (Serah Terima):** Periksa bahwa nomor HP kini terbuka, kirim pesan di Chat, lalu tandai barang menjadi `Dikembalikan`.
- **Metrik yang Akan Diukur:**
  - *Task Success Rate* (berhasil mandiri / dengan bantuan / gagal)
  - *Time on Task* per skenario
  - Jumlah *misclick* atau kebingungan terkait aturan privasi (ciri khusus & masking HP)
  - Umpan balik kualitatif & kuesioner **SUS (System Usability Scale)** pasca-sesi
- **Tindak Lanjut:** Temuan friksi diklasifikasikan berdasarkan tingkat keparahan (*severity*) untuk iterasi perbaikan antarmuka berikutnya.
