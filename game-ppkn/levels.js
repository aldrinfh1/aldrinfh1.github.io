window.LEVELS = [
  {
    id: 1, sceneType: "balai_rw", title: "Suara yang Terpecah", location: "BALAI DESA SUMBERJATI",
    themeFocus: "Sila ke-4 & ke-5 • Zonasi PKL, akses darurat, dan 4 bukti berbeda",
    characters: [
      { id: "warga", kind: "person", shirt: "#38BDF8", hat: "peci", avatar: "👨🏽‍💼", shortName: "Pak Hendra", role: "Ketua RT 04",
        quote: "\"Tahun lalu ambulans tertahan 15 menit karena bahu jalan penuh gerobak, dan musik lapak masih keras lewat pukul 22.00!\"",
        question: "Apa inti keberatan Warga RT 04?", choices: [{ text: "Akses darurat tertutup & jam istirahat", correct: true }, { text: "Menolak semua kegiatan budaya RW", correct: false }],
        hint: "Perhatikan keluhan soal ambulans dan jam malam.", okMsg: "Tepat! Warga butuh jalur darurat aman & ketenangan." },
      { id: "pkl", kind: "person", shirt: "#22C55E", hat: "hijab", avatar: "👩🏽‍🍳", shortName: "Bu Tini", role: "Paguyuban PKL",
        quote: "\"Acara tahunan cuma tiga hari. Kalau kami dilarang total tanpa lokasi pengganti, modal belanja bahan baku bisa rugi besar!\"",
        question: "Apa harapan utama Paguyuban PKL?", choices: [{ text: "Ruang usaha jelas & adil", correct: true }, { text: "Bebas berjualan tanpa aturan sampah", correct: false }],
        hint: "Bu Tini tidak menolak aturan, ia butuh ruang berjualan.", okMsg: "Benar! PKL menggantungkan nafkah harian." },
      { id: "gerobak", kind: "object", shirt: "#FDE68A", avatar: "🛒", shortName: "Tenda PKL", role: "Bukti Fisik",
        quote: "\"[Bukti Lapangan]: Lebar bahu jalan hanya 2,5 meter. Dua gerobak yang dipasang berjejer langsung menutup akses mobil.\"",
        question: "Fakta apa yang ditunjukkan bukti fisik?", choices: [{ text: "Jalan terlalu sempit untuk dua baris gerobak", correct: true }, { text: "Jalan cukup lebar untuk parkir bus", correct: false }],
        hint: "Bandingkan lebar bahu jalan dengan lebar mobil.", okMsg: "Jeli! Data fisik membantu menyusun zonasi." },
      { id: "aturan", kind: "document", avatar: "📜", shortName: "Aturan RW", role: "Tata Tertib",
        quote: "\"Pasal 4 Tata Tertib RW: Pelataran wajib menyisakan jalur akses minimal 3 meter, tutup 21.30 WIB, dan diputuskan lewat rembug.\"",
        question: "Prinsip utama Tata Tertib RW?", choices: [{ text: "Batas 3m, jam 21.30 & musyawarah", correct: true }, { text: "Ketua RT memutuskan sepihak", correct: false }],
        hint: "Cek syarat lebar jalur dan rembug warga.", okMsg: "Sip! Aturan mengikat semua pihak." }
    ],
    policies: [
      { id: "A", icon: "⚖️", title: "Kompromi Zonasi", short: "Zona selatan, jalur 3,5m, tutup 21.30 + iuran kebersihan.", pills: [{ text: "Warga +15", up: true }, { text: "Aturan +15", up: true }, { text: "Ekonomi -5", up: false }], deltas: { trust: 15, rule: 15, econ: -5 }, reaction: "Kedua pihak mau berkompromi walau jam jualan dipangkas.", headline: "Rembug RW 04 Sepakati Zonasi Ketat", summary: "Akses darurat aman dan pedagang tetap buka dengan kewajiban kebersihan.", feedback: "Kompromi nyata selalu punya penyesuaian kecil bagi semua pihak." },
      { id: "B", icon: "🚫", title: "Tutup Paksa", short: "Sterilkan pelataran tanpa lokasi pengganti.", pills: [{ text: "Aturan +25", up: true }, { text: "Warga -10", up: false }, { text: "Ekonomi -35", up: false }], deltas: { trust: -10, rule: 25, econ: -35 }, reaction: "Jalan steril, tapi warga terbelah dan PKL merugi.", headline: "Pelataran Steril, Lapak Tutup Total", summary: "Ketertiban cepat tercapai namun memicu ketegangan sosial baru.", feedback: "Perlu lokasi alternatif sesuai Sila ke-5." },
      { id: "C", icon: "🎪", title: "Bebas Batas", short: "Buka di bahu jalan tanpa batas jam.", pills: [{ text: "Ekonomi +25", up: true }, { text: "Warga -30", up: false }, { text: "Aturan -25", up: false }], deltas: { trust: -30, rule: -25, econ: 25 }, reaction: "PKL laris, tapi warga ancam boikot acara RW.", headline: "Lapak Meluber, Warga Keluhkan Akses", summary: "Omzet naik sesaat, keselamatan darurat terabaikan.", feedback: "Kebebasan usaha dibatasi oleh hak keselamatan warga lain." }
    ]
  },
  {
    id: 2, sceneType: "irigasi", title: "Debit Air yang Menipis", location: "PINTU AIR SUMBERJATI",
    themeFocus: "Dilema Zero-Sum • Keadilan distribusi sumber daya saat krisis",
    characters: [
      { id: "hulu", kind: "person", shirt: "#16A34A", hat: "cap", avatar: "🌾", shortName: "Mbah Darso", role: "Petani Hulu",
        quote: "\"Padi kami sedang masa berbunga. Kalau air diputus 3 hari saja, gagal panen satu blok bisa terjadi!\"",
        question: "Mengapa hulu mendesak air?", choices: [{ text: "Padi memasuki fase kritis panen", correct: true }, { text: "Ingin menjual air ke kota", correct: false }],
        hint: "Perhatikan fase tanam padi.", okMsg: "Tepat!" },
      { id: "hilir", kind: "person", shirt: "#0EA5E9", hat: "hijab", avatar: "👩🏽", shortName: "Yanti", role: "Warga Hilir",
        quote: "\"Kami belum dapat giliran sejak minggu lalu. Bukan cuma sawah, sumur rumah warga juga mulai keruh.\"",
        question: "Apa risiko terbesar di hilir?", choices: [{ text: "Krisis air bersih rumah tangga", correct: true }, { text: "Kelebihan air hujan", correct: false }],
        hint: "Sumur rumah warga ikut terdampak.", okMsg: "Benar!" },
      { id: "meteran", kind: "object", shirt: "#38BDF8", avatar: "💧", shortName: "Meteran Air", role: "Data Lapangan",
        quote: "\"[Data Bendungan]: Debit tinggal 40% dari normal. Tidak cukup mengairi kedua blok sekaligus.\"",
        question: "Apa makna data debit 40%?", choices: [{ text: "Keputusan pasti punya pengorbanan", correct: true }, { text: "Semua blok bisa dialiri penuh", correct: false }],
        hint: "Kapasitas air di bawah separuh normal.", okMsg: "Tepat! Ini dilema zero-sum." },
      { id: "aturan", kind: "document", avatar: "📜", shortName: "Perdes Air", role: "Regulasi Desa",
        quote: "\"Pada kekeringan level siaga, kebutuhan air rumah tangga wajib didahulukan di atas irigasi sawah.\"",
        question: "Apa prioritas Perdes saat siaga?", choices: [{ text: "Air bersih rumah tangga dulu", correct: true }, { text: "Lahan paling luas dulu", correct: false }],
        hint: "Baca kalimat terakhir Perdes.", okMsg: "Sip!" }
    ],
    policies: [
      { id: "A", icon: "💧", title: "Prioritas Hilir & Rumah", short: "Penuhi sumur warga & sebagian kecil sawah hilir.", pills: [{ text: "Warga +20", up: true }, { text: "Aturan +20", up: true }, { text: "Ekonomi -20", up: false }], deltas: { trust: 20, rule: 20, econ: -20 }, reaction: "Kebutuhan air minum aman, namun panen hulu merosot.", headline: "Air Bersih Terjaga di Musim Kering", summary: "Pemerintah desa mematuhi prioritas kemanusiaan sesuai Perdes.", feedback: "Hak dasar air minum berada di atas produksi." },
      { id: "B", icon: "🌾", title: "Prioritas Panen Hulu", short: "Alirkan ke hulu demi cegah gagal panen.", pills: [{ text: "Ekonomi +20", up: true }, { text: "Warga -25", up: false }, { text: "Aturan -15", up: false }], deltas: { trust: -25, rule: -15, econ: 20 }, reaction: "Ekonomi terselamatkan, namun krisis air bersih meluas.", headline: "Panen Hulu Aman, Sumur Hilir Mengering", summary: "Keputusan menuai kritik karena mengabaikan Perdes siaga.", feedback: "Perlu skema kompensasi atau tangki air darurat." },
      { id: "C", icon: "⚖️", title: "Bagi Rata 50:50", short: "Kedua blok dapat separuh debit bergantian.", pills: [{ text: "Warga -5", up: false }, { text: "Aturan -5", up: false }, { text: "Ekonomi -10", up: false }], deltas: { trust: -5, rule: -5, econ: -10 }, reaction: "Tidak ada protes keras, tapi semua kekurangan.", headline: "Distribusi Air Dibagi Rata Di Tengah Krisis", summary: "Langkah meredam konflik sesaat, namun efektivitas rendah.", feedback: "Menyamakan pembagian tidak selalu menyelesaikan kebutuhan mendesak." }
    ]
  },
  {
    id: 3, sceneType: "sekolah", title: "Cacat Prosedur Seragam", location: "KOMITE SEKOLAH",
    themeFocus: "Keadilan prosedural • Sengketa kontrak & bukti bertentangan",
    characters: [
      { id: "wali", kind: "person", shirt: "#EC4899", hat: "hijab", avatar: "👩🏽", shortName: "Bu Ratna", role: "Wali Murid",
        quote: "\"Kami baru dapat selebaran harga kemarin, tapi katanya sudah teken kontrak minggu lalu tanpa rapat komite!\"",
        question: "Apa inti keberatan wali murid?", choices: [{ text: "Prosedur kontrak tidak transparan", correct: true }, { text: "Warna seragam tidak sesuai selera", correct: false }],
        hint: "Perhatikan urutan waktu rapat dan kontrak.", okMsg: "Tepat! Ada dugaan cacat prosedur." },
      { id: "penjahit", kind: "person", shirt: "#D97706", hat: "peci", avatar: "🧵", shortName: "Pak Karim", role: "Penjahit Lokal",
        quote: "\"Saya cuma ikut surat pesanan resmi berstempel sekolah. Modal 300 meter kain itu pinjaman bank minggu depan jatuh tempo.\"",
        question: "Mengapa Pak Karim beritikad baik?", choices: [{ text: "Ia bekerja berdasar surat resmi sekolah", correct: true }, { text: "Ia memaksa orang tua membeli langsung", correct: false }],
        hint: "Cek dasar ia membeli kain.", okMsg: "Benar! Ia bukan pihak yang melanggar prosedur." },
      { id: "ketua", kind: "person", shirt: "#475569", avatar: "🧑🏽‍💼", shortName: "Pak Danu", role: "Ketua Komite",
        quote: "\"Kami buru-buru teken karena takut harga kain naik bulan depan. Saya kira semua orang tua pasti setuju saja.\"",
        question: "Kesalahan apa yang diakui Ketua Komite?", choices: [{ text: "Mengambil asumsi tanpa musyawarah", correct: true }, { text: "Menolak diskon harga kain", correct: false }],
        hint: "Fokus pada alasan ia buru-buru.", okMsg: "Jeli! Niat cepat tidak membenarkan pelanggaran prosedur." },
      { id: "spk", kind: "document", avatar: "📄", shortName: "Surat SPK", role: "Bukti Bertentangan",
        quote: "\"[Audit Dokumen]: SPK tertanggal 12 Agustus, tetapi kolom tanda tangan notulen rapat wali murid kosong dan tanggal pengumuman baru 18 Agustus.\"",
        question: "Kontradiksi apa yang ditemukan audit?", choices: [{ text: "Kontrak diteken sebelum diumumkan ke wali", correct: true }, { text: "Stempel sekolah terlalu besar", correct: false }],
        hint: "Bandingkan tanggal SPK dan tanggal pengumuman.", okMsg: "Tajam! Bukti dokumen mengungkap cacat prosedural." }
    ],
    policies: [
      { id: "A", icon: "❌", title: "Batalkan SPK Sepihak", short: "Bebaskan wali total, putus kontrak penjahit.", pills: [{ text: "Warga +20", up: true }, { text: "Aturan +15", up: true }, { text: "Ekonomi -35", up: false }], deltas: { trust: 20, rule: 15, econ: -35 }, reaction: "Wali murid puas, tapi UMKM Pak Karim terancam gagal bayar bank.", headline: "SPK Dibatalkan, Penjahit Lokal Menanggung Kerugian", summary: "Kesalahan administratif komite justru membebani pihak ketiga.", feedback: "Menegakkan aturan tanpa perlindungan itikad baik memicu ketidakadilan baru." },
      { id: "B", icon: "🤝", title: "Audit Terbuka & Skema Sukarela", short: "Akui salah prosedur, buka cicilan/subsidi & batasi kontrak.", pills: [{ text: "Warga +15", up: true }, { text: "Aturan +10", up: true }, { text: "Ekonomi +5", up: true }], deltas: { trust: 15, rule: 10, econ: 5 }, reaction: "Prosedur dikoreksi, beban penjahit & wali terbagi.", headline: "Komite Koreksi Prosedur Seragam Lewat Rembug", summary: "Tidak ada pungutan paksa, dan pesanan dibayar bertahap dari koperasi.", feedback: "Keadilan prosedural dan empati ekonomi bisa dirajut lewat transparansi." },
      { id: "C", icon: "💳", title: "Wajibkan Lunas", short: "Paksa semua wali membayar penuh sesuai SPK.", pills: [{ text: "Ekonomi +20", up: true }, { text: "Warga -35", up: false }, { text: "Aturan -30", up: false }], deltas: { trust: -35, rule: -30, econ: 20 }, reaction: "Utang kain aman, tapi muncul gelombang protes dan laporan dinas.", headline: "Polemik Pungutan Wajib Seragam Meluas", summary: "Pemaksaan melanggar larangan pungutan wajib di sekolah.", feedback: "Menyelamatkan satu pihak dengan melanggar aturan merusak kepercayaan publik." }
    ]
  },
  {
    id: 4, sceneType: "digital_forum", title: "Tangkapan Layar Bocor", location: "RUANG DIGITAL XII-A",
    themeFocus: "Eskalasi digital • Privasi, kritik, dan efek berantai",
    characters: [
      { id: "ketua", kind: "person", shirt: "#6366F1", avatar: "🧑🏽", shortName: "Raka", role: "Admin Grup",
        quote: "\"Tadinya cuma debat jadwal piket. Sekarang tangkapan layar chat pribadi malah diunggah ke akun anonim sekolah.\"",
        question: "Apa eskalasi baru yang terjadi?", choices: [{ text: "Pelanggaran privasi ke ruang publik", correct: true }, { text: "Jadwal piket otomatis rapi", correct: false }],
        hint: "Chat pribadi keluar dari grup kelas.", okMsg: "Tepat!" },
      { id: "salsa", kind: "person", shirt: "#14B8A6", hat: "hijab", avatar: "👩🏽", shortName: "Salsa", role: "Korban Sindiran",
        quote: "\"Komentar saya dipotong setengah lalu disebar. Nama saya jadi bahan tertawaan satu angkatan.\"",
        question: "Risiko dari potongan tangkapan layar?", choices: [{ text: "Pencemaran & perundungan luar konteks", correct: true }, { text: "Menambah followers positif", correct: false }],
        hint: "Perhatikan kalimat yang dipotong.", okMsg: "Benar!" },
      { id: "chat", kind: "object", shirt: "#1E293B", avatar: "📱", shortName: "Log Chat", role: "Bukti Digital",
        quote: "\"[Log Asli]: Kalimat lengkap Salsa sebenarnya mengusulkan pembagian piket adil bagi yang rumahnya jauh.\"",
        question: "Apa yang dibuktikan Log Chat asli?", choices: [{ text: "Niat awal Salsa konstruktif", correct: true }, { text: "Salsa menolak semua aturan piket", correct: false }],
        hint: "Bandingkan log asli dengan rumor.", okMsg: "Jeli! Verifikasi konteks wajib sebelum menghakimi." },
      { id: "saksi", kind: "person", shirt: "#94A3B8", hat: "cap", avatar: "🧑🏽", shortName: "Doni", role: "Saksi Netral",
        quote: "\"Saya yang pertama meneruskan screenshot itu karena ikut emosi. Jujur saya tidak cek chat di atasnya.\"",
        question: "Apa peran Doni dalam konflik?", choices: [{ text: "Menyebarkan tanpa verifikasi", correct: true }, { text: "Menjadi moderator resmi", correct: false }],
        hint: "Ia mengakui tidak mengecek konteks.", okMsg: "Penting! Konflik digital sering membesar karena impulsif." },
      { id: "aturan", kind: "document", avatar: "📜", shortName: "Piagam Kelas", role: "Kesepakatan",
        quote: "\"Dilarang menyebarkan percakapan internal kelas tanpa izin dan wajib klarifikasi sebelum memberi sanksi.\"",
        question: "Langkah pertama menurut piagam?", choices: [{ text: "Klarifikasi & jaga privasi", correct: true }, { text: "Sebarkan balasan di media sosial", correct: false }],
        hint: "Cek kalimat soal izin dan klarifikasi.", okMsg: "Sip!" }
    ],
    policies: [
      { id: "A", icon: "🔇", title: "Kunci Grup Total", short: "Bekukan komunikasi kelas 2 minggu.", pills: [{ text: "Aturan +10", up: true }, { text: "Warga -25", up: false }, { text: "Ekonomi -5", up: false }], deltas: { trust: -25, rule: 10, econ: -5 }, reaction: "Kelihatan tenang, tapi gosip pindah ke grup bayangan.", headline: "Grup Dibekukan, Gosip Berpindah ke Ruang Gelap", summary: "Membungkam kanal resmi tidak menghentikan eskalasi.", feedback: "Masalah digital tak selesai hanya dengan tombol bisu." },
      { id: "B", icon: "📝", title: "Klarifikasi & Takedown", short: "Publikasi konteks asli di kelas + hapus unggahan + mediasi.", pills: [{ text: "Warga +25", up: true }, { text: "Aturan +20", up: true }, { text: "Ekonomi +5", up: true }], deltas: { trust: 25, rule: 20, econ: 5 }, reaction: "Doni meminta maaf terbuka dan nama Salsa pulih.", headline: "Kelas XII-A Pulihkan Konteks & Etika Digital", summary: "Verifikasi bukti meredam perundungan tanpa mematikan diskusi.", feedback: "Literasi digital berarti berani mengoreksi kesalahan sendiri." },
      { id: "C", icon: "⚖️", title: "Skors Pelapor & Korban", short: "Beri sanksi sama rata agar cepat selesai.", pills: [{ text: "Warga -30", up: false }, { text: "Aturan -15", up: false }], deltas: { trust: -30, rule: -15, econ: 0 }, reaction: "Rasa tidak adil memuncak karena korban ikut dihukum.", headline: "Sanksi Rata Picu Protes Ketidakadilan", summary: "Mengabaikan bukti log chat asli.", feedback: "Menyamakan sanksi tanpa memeriksa fakta bertentangan dengan keadilan." }
    ]
  },
  {
    id: 5, sceneType: "taman_kota", title: "Anggaran Parkir vs Taman", location: "ALUN-ALUN DESA",
    themeFocus: "Pemetaan ruang & prioritas anggaran terbatas",
    characters: [
      { id: "pelari", kind: "person", shirt: "#F43F5E", hat: "cap", avatar: "🏃🏽", shortName: "Dina", role: "Komunitas Warga",
        quote: "\"Trotoar penuh motor akhir pekan. Lansia dan anak-anak terpaksa turun ke jalur kendaraan.\"",
        question: "Apa hak yang terganggu?", choices: [{ text: "Keselamatan pejalan kaki", correct: true }, { text: "Akses iklan komersial", correct: false }], hint: "Fokus pada lansia dan anak-anak.", okMsg: "Tepat!" },
      { id: "jukir", kind: "person", shirt: "#0284C7", hat: "helmet", avatar: "🅿️", shortName: "Bambang", role: "Juru Parkir",
        quote: "\"Kalau dilarang tanpa lahan pengganti, warga bakal parkir sembarangan di gang rumah penduduk.\"",
        question: "Efek samping yang diprediksi Bambang?", choices: [{ text: "Parkir berpindah ke gang warga", correct: true }, { text: "Motor menghilang sendiri", correct: false }], hint: "Permintaan parkir tetap ada.", okMsg: "Benar! Itu disebut efek limpahan." },
      { id: "rambu", kind: "object", shirt: "#E2E8F0", avatar: "🚧", shortName: "Rambu Taman", role: "Bukti Fisik",
        quote: "\"[Bukti Lapangan]: Anggaran desa cukup untuk SALAH SATU proyek: marka+kantong parkir luar ATAU paving taman dalam.\"",
        question: "Apa batasan nyata pada kasus ini?", choices: [{ text: "Anggaran hanya cukup satu opsi", correct: true }, { text: "Desa bisa bangun gedung bertingkat", correct: false }], hint: "Fokus pada keterbatasan dana.", okMsg: "Jeli! Perencanaan publik selalu soal prioritas." },
      { id: "perda", kind: "document", avatar: "📜", shortName: "Perda Ruang", role: "Regulasi",
        quote: "\"Minimal 20% ruang terbuka hijau wajib dipertahankan dan tidak boleh dialihfungsikan menjadi parkir permanen.\"",
        question: "Apa batasan hukum Perda?", choices: [{ text: "Larangan alih fungsi RTH permanen", correct: true }, { text: "Wajib menghapus trotoar", correct: false }], hint: "Cek kalimat soal ruang terbuka hijau.", okMsg: "Sip!" }
    ],
    policies: [
      { id: "A", icon: "🚗", title: "Paving Tepi Taman", short: "Korbankan 30% rumput untuk parkir dekat.", pills: [{ text: "Ekonomi +15", up: true }, { text: "Warga -20", up: false }, { text: "Aturan -30", up: false }], deltas: { trust: -20, rule: -30, econ: 15 }, reaction: "Dekat dan laris, tapi melanggar Perda RTH.", headline: "Ruang Hijau Menyusut Demi Parkir", summary: "Keputusan jangka pendek menggerus aturan lingkungan.", feedback: "Kepentingan ekologis perlu dilindungi." },
      { id: "B", icon: "🗺️", title: "Kantong Parkir Luar", short: "Gunakan dana untuk lahan luar 150m + marka jelas.", pills: [{ text: "Warga +20", up: true }, { text: "Aturan +25", up: true }, { text: "Ekonomi -5", up: false }], deltas: { trust: 20, rule: 25, econ: -5 }, reaction: "Trotoar aman, pengunjung perlu jalan sedikit.", headline: "Alun-Alun Tertata Lewat Kantong Parkir Luar", summary: "RTH terjaga dan gang warga bebas parkir liar.", feedback: "Sedikit ketidaknyamanan jarak demi keselamatan bersama." },
      { id: "C", icon: "🚧", title: "Tilang Tanpa Kantong Parkir", short: "Tutup total akses tanpa alokasi lahan baru.", pills: [{ text: "Aturan +15", up: true }, { text: "Warga -15", up: false }, { text: "Ekonomi -25", up: false }], deltas: { trust: -15, rule: 15, econ: -25 }, reaction: "Taman rapi, tapi gang sekitar macet motor.", headline: "Penertiban Memindahkan Masalah ke Gang Warga", summary: "Efek limpahan memicu konflik baru antar RT.", feedback: "Aturan tanpa infrastruktur sering gagal di lapangan." }
    ]
  },
  {
    id: 6, sceneType: "tps_pasar", title: "Bau TPS & Jadwal Truk", location: "TPS 3R KELURAHAN",
    themeFocus: "Tanggung jawab lingkungan & kegagalan layanan",
    characters: [
      { id: "warga", kind: "person", shirt: "#F97316", hat: "hijab", avatar: "😷", shortName: "Bu Mira", role: "Warga Dekat TPS", quote: "\"Sudah seminggu truk telat dua kali. Anak saya mulai batuk tiap sore karena asap pembakaran liar.\"", question: "Bahaya ganda di sekitar TPS?", choices: [{ text: "Penumpukan sampah & asap liar", correct: true }, { text: "Jalan terlalu bersih", correct: false }], hint: "Cek kalimat soal asap.", okMsg: "Tepat!" },
      { id: "pedagang", kind: "person", shirt: "#16A34A", hat: "peci", avatar: "🥦", shortName: "Haji Udin", role: "Pedagang Sayur", quote: "\"Kami sebenarnya mau memilah, tapi jam 5 pagi cuma ada satu bak besar tanpa label warna.\"", question: "Mengapa pemilahan gagal?", choices: [{ text: "Sarana pemilahan tidak tersedia", correct: true }, { text: "Pedagang menolak kebersihan", correct: false }], hint: "Fokus pada kondisi bak sampah.", okMsg: "Benar!" },
      { id: "sop", kind: "document", avatar: "📜", shortName: "Aturan TPS", role: "Kebijakan", quote: "\"Dilarang membakar sampah; jadwal angkut wajib diumumkan bila terjadi keterlambatan.\"", question: "Apa kewajiban pengelola?", choices: [{ text: "Larang bakar & umumkan jadwal", correct: true }, { text: "Bakar saat penuh", correct: false }], hint: "Cek kewajiban pengelola.", okMsg: "Sip!" }
    ],
    policies: [
      { id: "A", icon: "♻️", title: "Bak Warna & Jadwal Pasti", short: "Alihkan kas pasar untuk 3 bak pilah & papan jadwal.", pills: [{ text: "Warga +20", up: true }, { text: "Aturan +20", up: true }, { text: "Ekonomi -10", up: false }], deltas: { trust: 20, rule: 20, econ: -10 }, reaction: "Iuran naik tipis, tapi bau dan asap berhenti.", headline: "TPS 3R Tertata Berbasis Fasilitas", summary: "Kepatuhan naik ketika sarana tersedia.", feedback: "Kewajiban warga harus seimbang dengan fasilitas." },
      { id: "B", icon: "⛔", title: "Denda Pedagang", short: "Tutup lapak yang tidak memilah di tempat.", pills: [{ text: "Aturan +15", up: true }, { text: "Warga -10", up: false }, { text: "Ekonomi -25", up: false }], deltas: { trust: -10, rule: 15, econ: -25 }, reaction: "Pedagang mogok karena sarana memang belum ada.", headline: "Sanksi Tanpa Sarana Picu Mogok Pasar", summary: "Penegakan aturan mengabaikan akar masalah.", feedback: "Jangan menghukum kegagalan sistem pada individu." },
      { id: "C", icon: "🔥", title: "Bakar Saat Penuh", short: "Biarkan pengelola membakar sampah sore.", pills: [{ text: "Ekonomi +5", up: true }, { text: "Warga -35", up: false }, { text: "Aturan -30", up: false }], deltas: { trust: -35, rule: -30, econ: 5 }, reaction: "Polusi asap menyebar ke pemukiman.", headline: "Asap TPS Ancam Kesehatan Warga", summary: "Melanggar larangan pembakaran terbuka.", feedback: "Solusi cepat tidak boleh mengorbankan kesehatan." }
    ]
  },
  {
    id: 7, sceneType: "balai_rw", title: "Bansos & Data Ganda", location: "BALAI DESA",
    themeFocus: "Keadilan sosial • Transparansi & koreksi publik",
    characters: [
      { id: "lansia", kind: "person", shirt: "#A855F7", hat: "hijab", avatar: "👵🏽", shortName: "Nek Sari", role: "Warga Lansia", quote: "\"Saya tinggal sendiri dan tidak bekerja, tapi nama saya malah dicoret dengan alasan pindah alamat.\"", question: "Kesalahan apa yang menimpa Nek Sari?", choices: [{ text: "Salah status administrasi", correct: true }, { text: "Kelebihan bantuan", correct: false }], hint: "Ia tidak pernah pindah.", okMsg: "Tepat!" },
      { id: "kader", kind: "person", shirt: "#0284C7", avatar: "📋", shortName: "Rizal", role: "Kader Pendata", quote: "\"Kami cuma dapat waktu 2 hari untuk memverifikasi 200 rumah tanpa bantuan RT.\"", question: "Akar kesalahan pendataan?", choices: [{ text: "Waktu sempit & minim koordinasi", correct: true }, { text: "Rizal sengaja membuang data", correct: false }], hint: "Cek beban kerja kader.", okMsg: "Benar!" },
      { id: "daftar", kind: "object", shirt: "#FEF3C7", avatar: "🗂️", shortName: "Papan Daftar", role: "Bukti Fisik",
        quote: "\"[Cek Fisik]: Ada 3 nama tercatat ganda di RT berbeda, sementara 2 keluarga lansia tidak masuk daftar.\"",
        question: "Apa bukti ketidakakuratan?", choices: [{ text: "Data ganda & lansia terlewat", correct: true }, { text: "Daftar terlalu rapi", correct: false }], hint: "Lihat angka ganda dan terlewat.", okMsg: "Jeli!" },
      { id: "aturan", kind: "document", avatar: "📜", shortName: "Aturan Muskel", role: "Regulasi", quote: "\"Daftar penerima wajib diuji publik 48 jam sebelum penyaluran dana.\"", question: "Apa fungsi uji publik?", choices: [{ text: "Koreksi salah sasaran secara terbuka", correct: true }, { text: "Menunda tanpa batas", correct: false }], hint: "Akuntabilitas warga.", okMsg: "Sip!" }
    ],
    policies: [
      { id: "A", icon: "🔍", title: "Uji Publik 48 Jam", short: "Tunda pencairan 2 hari untuk koreksi terbuka.", pills: [{ text: "Warga +25", up: true }, { text: "Aturan +25", up: true }, { text: "Ekonomi -5", up: false }], deltas: { trust: 25, rule: 25, econ: -5 }, reaction: "Pencairan sedikit mundur, tapi data akurat.", headline: "Muskel Perbaiki Sasaran Bantuan", summary: "Koreksi berbasis bukti warga menyelamatkan kelompok rentan.", feedback: "Sedikit penundaan jauh lebih adil daripada salah sasaran." },
      { id: "B", icon: "📦", title: "Bagi Rata Kecil", short: "Perkecil nilai bantuan agar semua warga dapat.", pills: [{ text: "Warga +5", up: true }, { text: "Aturan -20", up: false }, { text: "Ekonomi -15", up: false }], deltas: { trust: 5, rule: -20, econ: -15 }, reaction: "Tidak ada yang ribut, tapi bantuan tidak cukup bagi lansia.", headline: "Bantuan Kehilangan Daya Dukung", summary: "Menyamakan porsi tidak sama dengan keadilan sosial.", feedback: "Keadilan menuntut prioritas bagi yang paling rentan." },
      { id: "C", icon: "🙈", title: "Cairkan Pakai Data Lama", short: "Abaikan sanggahan demi target tepat waktu.", pills: [{ text: "Warga -30", up: false }, { text: "Aturan -25", up: false }], deltas: { trust: -30, rule: -25, econ: 0 }, reaction: "Warga menuntut audit desa.", headline: "Kepercayaan Publik Runtuh Akibat Data Ganda", summary: "Mengejar target jadwal dengan mengorbankan ketepatan.", feedback: "Transparansi wajib dijaga." }
    ]
  },
  {
    id: 8, sceneType: "balai_rw", title: "Malam Latihan Reog", location: "SANGGAR BUDAYA",
    themeFocus: "Pelestarian budaya vs hak istirahat • Data desibel & izin khusus",
    characters: [
      { id: "ibu", kind: "person", shirt: "#F43F5E", hat: "hijab", avatar: "👶🏽", shortName: "Ayu", role: "Ibu Muda",
        quote: "\"Kami bangga desa punya sanggar Reog, tapi kendang jam 22.30 benar-benar membuat bayi kami terbangun menangis tiap malam.\"",
        question: "Apakah warga menolak budaya?", choices: [{ text: "Tidak, hanya keberatan jam malam", correct: true }, { text: "Ya, ingin sanggar dibubarkan", correct: false }],
        hint: "Baca awal kalimat Ayu.", okMsg: "Tepat!" },
      { id: "pelatih", kind: "person", shirt: "#EA580C", hat: "peci", avatar: "🥁", shortName: "Mas Wahyu", role: "Pelatih Sanggar",
        quote: "\"Bulan depan lomba kabupaten. Anggota pekerja pabrik baru pulang pukul 19.00, jadi kami baru bisa mulai pukul 19.30.\"",
        question: "Mengapa latihan sering larut?", choices: [{ text: "Jam pulang kerja anggota", correct: true }, { text: "Sengaja mengganggu warga", correct: false }],
        hint: "Cek jadwal anggota.", okMsg: "Benar!" },
      { id: "perangkat", kind: "person", shirt: "#0284C7", avatar: "🧑🏽‍💼", shortName: "Pak Lurah", role: "Saksi Netral",
        quote: "\"Tahun lalu latihan dengan peredam busa sederhana di pintu balai cukup meredam suara hingga tak sampai ke rumah blok utara.\"",
        question: "Fakta lapangan apa yang ditawarkan saksi?", choices: [{ text: "Peredam sederhana terbukti efektif", correct: true }, { text: "Lomba dibatalkan tahun ini", correct: false }],
        hint: "Perhatikan pengalaman tahun lalu.", okMsg: "Jeli!" },
      { id: "desibel", kind: "object", shirt: "#FDE68A", avatar: "📊", shortName: "Catatan Suara", role: "Bukti Fisik",
        quote: "\"[Pengukuran RT]: Puncak suara kendang mencapai 82 dB di jarak 15 meter pada pukul 21.45, melewati batas nyaman malam (55 dB).\"",
        question: "Apa makna catatan pengukuran?", choices: [{ text: "Suara memang melampaui batas malam", correct: true }, { text: "Suara tidak terdengar di luar balai", correct: false }],
        hint: "Bandingkan 82 dB dengan batas 55 dB.", okMsg: "Tajam!" },
      { id: "aturan", kind: "document", avatar: "📜", shortName: "Kesepakatan", role: "Adat & RW",
        quote: "\"Instrumen keras maksimal pukul 20.30 WIB, kecuali sudah disepakati izin khusus lomba maksimal 21.30 dengan peredam.\"",
        question: "Fleksibilitas apa yang ada di aturan?", choices: [{ text: "Izin khusus hingga 21.30 + peredam", correct: true }, { text: "Larangan penuh seumur hidup", correct: false }],
        hint: "Perhatikan syarat izin khusus.", okMsg: "Sip!" }
    ],
    policies: [
      { id: "A", icon: "🎶", title: "Izin 21.00 + Peredam & Latihan Kering", short: "Gamelan keras stop 21.00 pakai peredam, lanjut gerak tanpa kendang.", pills: [{ text: "Warga +20", up: true }, { text: "Aturan +20", up: true }, { text: "Ekonomi -5", up: false }], deltas: { trust: 20, rule: 20, econ: -5 }, reaction: "Beli peredam patungan kecil, lomba tetap siap dan bayi tenang.", headline: "Seni Lestari, Malam Tetap Tenang", summary: "Kreativitas jadwal dan peredam memuaskan kedua pihak.", feedback: "Toleransi dua arah menjaga harmoni." },
      { id: "B", icon: "🛑", title: "Hentikan Latihan Total", short: "Tutup sanggar sampai lomba lewat.", pills: [{ text: "Aturan +10", up: true }, { text: "Warga -20", up: false }, { text: "Ekonomi -20", up: false }], deltas: { trust: -20, rule: 10, econ: -20 }, reaction: "Sanggar mundur dari lomba dan kecewa.", headline: "Sanggar Vakum, Peluang Lomba Pupus", summary: "Identitas lokal tergerus.", feedback: "Perlu dialog, bukan pembubaran." },
      { id: "C", icon: "🔊", title: "Bebas Jam Hingga Tengah Malam", short: "Utamakan target juara tanpa batas suara.", pills: [{ text: "Warga -30", up: false }, { text: "Aturan -25", up: false }], deltas: { trust: -30, rule: -25, econ: 5 }, reaction: "Ketegangan antar tetangga memuncak.", headline: "Konflik Kebisingan Picu Petisi Warga", summary: "Hak istirahat diabaikan.", feedback: "Prestasi tidak boleh mengorbankan hak tetangga." }
    ]
  },
  {
    id: 9, sceneType: "sekolah", title: "Makanan Murah vs Aman", location: "KANTIN SEKOLAH",
    themeFocus: "Perlindungan konsumen & pembinaan usaha kecil • Dilema luar gerbang",
    characters: [
      { id: "uks", kind: "person", shirt: "#10B981", hat: "hijab", avatar: "🩺", shortName: "Bu Ningsih", role: "Pembina UKS",
        quote: "\"Lima siswa mengeluh mual usai membeli es berwarna mencolok. Kami perlu memastikan apakah sumbernya dari dalam atau luar gerbang.\"",
        question: "Fokus utama UKS?", choices: [{ text: "Melacak sumber & keamanan pangan", correct: true }, { text: "Melarang semua siswa jajan", correct: false }],
        hint: "Perhatikan kalimat kedua.", okMsg: "Tepat!" },
      { id: "kantin", kind: "person", shirt: "#EAB308", hat: "peci", avatar: "🥙", shortName: "Pak Jaya", role: "Pedagang Kantin",
        quote: "\"Kalau pakai bahan alami semua, harga naik Rp2.000 dan siswa pindah ke pedagang luar gerbang yang tidak diawasi sekolah.\"",
        question: "Dilema bisnis Pak Jaya?", choices: [{ text: "Persaingan harga dengan luar gerbang", correct: true }, { text: "Kelebihan pembeli", correct: false }],
        hint: "Bandingkan dengan pedagang luar.", okMsg: "Benar!" },
      { id: "nota", kind: "object", shirt: "#FEF3C7", avatar: "🧪", shortName: "Nota & Uji", role: "Bukti Fisik",
        quote: "\"[Hasil Uji Cepat]: Sampel makanan kantin dalam aman, tetapi 2 botol sirup curah tanpa label dari luar gerbang positif pewarna tekstil.\"",
        question: "Apa temuan penting bukti uji?", choices: [{ text: "Risiko utama berasal dari luar gerbang", correct: true }, { text: "Semua makanan kantin beracun", correct: false }],
        hint: "Cek asal botol sirup tanpa label.", okMsg: "Jeli! Jangan menghukum pihak yang salah." },
      { id: "aturan", kind: "document", avatar: "📜", shortName: "Standar UKS", role: "Pedoman",
        quote: "\"Prioritas pertama adalah pembinaan dan uji bahan berkala, bukan penyitaan sepihak atau penutupan mendadak.\"",
        question: "Pendekatan aturan sekolah?", choices: [{ text: "Pembinaan & uji aman berkala", correct: true }, { text: "Sita tanpa peringatan", correct: false }],
        hint: "Cek frasa prioritas pertama.", okMsg: "Sip!" }
    ],
    policies: [
      { id: "A", icon: "🚫", title: "Tutup Kantin Dalam", short: "Tutup kantin sekolah agar bebas risiko.", pills: [{ text: "Warga -20", up: false }, { text: "Aturan -10", up: false }, { text: "Ekonomi -30", up: false }], deltas: { trust: -20, rule: -10, econ: -30 }, reaction: "Salah sasaran! Siswa malah jajan ke luar yang positif zat berbahaya.", headline: "Kantin Dalam Ditutup, Siswa Beralih ke Luar Gerbang", summary: "Keputusan mengabaikan bukti uji lab.", feedback: "Solusi wajib berbasis bukti lapangan." },
      { id: "B", icon: "✅", title: "Stiker Aman & Edukasi Luar", short: "Beri stiker kantin sehat dalam + sosialisasi pedagang luar gerbang.", pills: [{ text: "Warga +25", up: true }, { text: "Aturan +25", up: true }, { text: "Ekonomi +5", up: true }], deltas: { trust: 25, rule: 25, econ: 5 }, reaction: "Kepercayaan orang tua naik dan pedagang luar mulai mengganti bahan.", headline: "Program Stiker Kantin Sehat & Pembinaan Gerbang", summary: "Keamanan pangan terjaga tanpa mematikan usaha kecil.", feedback: "Pembinaan lebih berkelanjutan daripada larangan." },
      { id: "C", icon: "🏷️", title: "Biarkan Tanpa Cek", short: "Anggap keluhan siswa hanya kebetulan.", pills: [{ text: "Warga -25", up: false }, { text: "Aturan -30", up: false }], deltas: { trust: -25, rule: -30, econ: 10 }, reaction: "Keluhan mual berulang pekan berikutnya.", headline: "Kasus Pangan Berulang di Lingkungan Sekolah", summary: "Kelalaian pengawasan memicu protes orang tua.", feedback: "Keselamatan siswa prioritas utama." }
    ]
  },
  {
    id: 10, sceneType: "balai_rw", title: "Lorong Gelap & Kabel Liar", location: "GANG MELATI",
    themeFocus: "Keamanan publik & keselamatan teknis • Peta titik rawan",
    characters: [
      { id: "nadia", kind: "person", shirt: "#8B5CF6", hat: "hijab", avatar: "🔦", shortName: "Nadia", role: "Warga Pulang Kerja",
        quote: "\"Gang 80 meter gelap total sejak lampu mati sebulan lalu. Saya pulang jam 21.00 selalu was-was.\"",
        question: "Mengapa masalah ini mendesak?", choices: [{ text: "Keselamatan & rasa aman warga", correct: true }, { text: "Ingin membuat pesta lampu", correct: false }],
        hint: "Cek jam pulang Nadia.", okMsg: "Tepat!" },
      { id: "teknisi", kind: "person", shirt: "#F59E0B", hat: "helmet", avatar: "💡", shortName: "Toni", role: "Teknisi Lokal",
        quote: "\"Ada warga mau tarik kabel langsung dari rumah ke tiang tanpa MCB. Itu bahaya kebakaran saat hujan!\"",
        question: "Risiko dari solusi pintas?", choices: [{ text: "Korsleting & kebakaran", correct: true }, { text: "Lampu terlalu terang", correct: false }],
        hint: "Fokus pada peringatan hujan dan MCB.", okMsg: "Benar!" },
      { id: "peta", kind: "object", shirt: "#E2E8F0", avatar: "🗺️", shortName: "Peta Rawan", role: "Bukti Fisik",
        quote: "\"[Peta Keamanan]: Kas RT hanya cukup untuk 3 lampu tenaga surya. Titik paling rawan berada di tikungan tengah dan dekat pos ronda.\"",
        question: "Mengapa pemasangan harus diprioritaskan?", choices: [{ text: "Kas RT terbatas untuk 3 titik rawan", correct: true }, { text: "Semua tiang sudah terpasang lampu", correct: false }],
        hint: "Perhatikan kapasitas kas RT.", okMsg: "Jeli!" },
      { id: "aturan", kind: "document", avatar: "📜", shortName: "Aturan RW", role: "Keselamatan",
        quote: "\"Semua sambungan penerangan umum wajib standar aman dan dicatat transparan di kas RT.\"",
        question: "Syarat penerangan umum?", choices: [{ text: "Aman teknis & tercatat kas", correct: true }, { text: "Bebas tarik kabel sendiri", correct: false }],
        hint: "Legalitas dan keamanan.", okMsg: "Sip!" }
    ],
    policies: [
      { id: "A", icon: "🔌", title: "Sambung Kabel Darurat", short: "Tarik kabel langsung dari rumah warga.", pills: [{ text: "Warga +10", up: true }, { text: "Aturan -30", up: false }, { text: "Ekonomi +5", up: true }], deltas: { trust: 10, rule: -30, econ: 5 }, reaction: "Terang sesaat, tapi rawan korsleting saat hujan.", headline: "Instalasi Darurat Picu Teguran Keamanan", summary: "Menutup satu risiko sambil membuka risiko kebakaran.", feedback: "Standar keselamatan teknis tidak boleh dilangkahi." },
      { id: "B", icon: "🌑", title: "Tunggu Anggaran Tahunan", short: "Biarkan gelap hingga tahun depan.", pills: [{ text: "Warga -25", up: false }, { text: "Aturan -10", up: false }], deltas: { trust: -25, rule: -10, econ: -5 }, reaction: "Warga kecewa merasa tidak didengar.", headline: "Lorong Masih Gelap, Keluhan Meningkat", summary: "Keamanan tertunda terlalu lama.", feedback: "Perlu solusi alternatif yang cepat dan legal." },
      { id: "C", icon: "☀️", title: "3 Lampu Surya Prioritas + Kas", short: "Pasang di tikungan rawan dulu + laporan kas terbuka.", pills: [{ text: "Warga +25", up: true }, { text: "Aturan +20", up: true }, { text: "Ekonomi -10", up: false }], deltas: { trust: 25, rule: 20, econ: -10 }, reaction: "Aman, legal, dan tanpa risiko korsleting meski sisa gang menunggu tahap 2.", headline: "Penerangan Surya Terpasang di Titik Rawan Gang Melati", summary: "Gotong royong menjawab kebutuhan tanpa melanggar aturan.", feedback: "Inovasi warga mempercepat solusi yang aman." }
    ]
  }
];
