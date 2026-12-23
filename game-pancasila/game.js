(() => {
  const TILE = 32, COLS = 20, ROWS = 12;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const LOGW = COLS * TILE;   // ukuran logis untuk tata letak
  const DPR = Math.min(3, Math.max(1, window.devicePixelRatio || 1));   // resolusi layar agar teks dan gambar tajam
  const HUD_H = 0;                  // peta sekarang di paling atas canvas
  const STRIP_H = 70;               // strip misi & clue di bawah peta, di dalam canvas
  const MAP_H = ROWS * TILE;
  const BOT_H = 230;                // panel dialog, pilihan, dan keterangan di dalam canvas
  const LOGH = MAP_H + BOT_H;
  canvas.width = Math.round(LOGW * DPR);    // buffer gambar sebesar resolusi layar
  canvas.height = Math.round(LOGH * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);   // koordinat tetap memakai ukuran logis
  const TOUCH = !!(window.matchMedia && matchMedia('(pointer:coarse),(max-width:700px)').matches);
  let P = { speaker: '', text: '', hint: '' };   // isi panel bawah
  let levelLabel = '';
  const UI = [];                    // tombol yang bisa diklik di dalam canvas

  // ---------- Aset (Cozy Town Free, 1x) ----------
  const ASSETS = {
    player1: 'assets/player-1.png', player2: 'assets/player-2.png',
    neighbor1: 'assets/neighbor-1.png', neighbor2: 'assets/neighbor-2.png',
    tree: 'assets/tree-green.png', bench: 'assets/bench-wood-down.png', table: 'assets/terrace-table.png',
    bakery: 'assets/bakery.png', flower: 'assets/flower-shop.png', cafe: 'assets/cafe.png',
    uiPaper: 'ui/paper-frame.png', uiDark: 'ui/dark-frame.png', uiSheet: 'ui/paper-sheet.png',
    mejaLong: 'assets/meja-musyawarah.png', kursiAtas: 'assets/kursi-atas.png', kursiBawah: 'assets/kursi-bawah.png'
  };
  // Skala teks di canvas: semua ukuran font (px) dikali TEXT_SCALE agar teks lebih besar
  const TEXT_SCALE = 1.15;
  if (typeof CanvasRenderingContext2D !== 'undefined') {
    const fontDesc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
    if (fontDesc && fontDesc.set) {
      Object.defineProperty(CanvasRenderingContext2D.prototype, 'font', {
        configurable: true,
        get() { return fontDesc.get.call(this); },
        set(v) { fontDesc.set.call(this, String(v).replace(/(\d+(?:\.\d+)?)px/, (m, p) => (parseFloat(p) * TEXT_SCALE).toFixed(1) + 'px')); }
      });
    }
  }
  const SPR = {};
  for (const [k, src] of Object.entries(ASSETS)) { const im = new Image(); im.src = src; SPR[k] = im; }
  function ready(k) { return !!SPR[k] && SPR[k].complete && SPR[k].naturalWidth > 0; }
  // Tekstur kayu dibuat dari papan horizontal (dibuat sekali, dipakai untuk semua panel gelap)
  // Kayu gelap dengan pola acak (tinggi papan, serat, dan mata kayu berbeda tiap variasi)
  const woodPats = [];
  let woodFailed = false;
  function makeWood() {
    const c = document.createElement('canvas');
    c.width = 96; c.height = 96;
    const g = c.getContext('2d');
    g.fillStyle = '#2e1d10';
    g.fillRect(0, 0, 96, 96);
    let y = 0;
    while (y < 96) {
      const ph = 10 + Math.floor(Math.random() * 10);
      g.fillStyle = ['#3a2415', '#34210f', '#40281a'][Math.floor(Math.random() * 3)];
      g.fillRect(0, y, 96, ph);
      g.fillStyle = '#1e1208';
      g.fillRect(0, y + ph - 1, 96, 1);
      for (let k = 0; k < 6; k++) {
        g.fillStyle = Math.random() > 0.5 ? 'rgba(255,220,170,0.06)' : 'rgba(10,5,0,0.25)';
        const gy = y + 2 + Math.floor(Math.random() * Math.max(1, ph - 4));
        g.fillRect(Math.floor(Math.random() * 60), gy, 20 + Math.floor(Math.random() * 40), 1);
      }
      if (Math.random() > 0.5) {
        g.fillStyle = 'rgba(15,8,2,0.45)';
        g.beginPath();
        g.ellipse(Math.random() * 96, y + ph / 2, 3 + Math.random() * 2, 1.5, 0, 0, Math.PI * 2);
        g.fill();
      }
      y += ph;
    }
    return ctx.createPattern(c, 'repeat');
  }
  function getWood(x, y) {
    if (!woodPats.length && !woodFailed) {
      try { for (let i = 0; i < 4; i++) woodPats.push(makeWood()); } catch (_) { woodPats.length = 0; woodFailed = true; }
    }
    if (!woodPats.length) return null;
    return woodPats[Math.abs(Math.floor(x * 0.37 + y * 0.11)) % woodPats.length];
  }
  // Bingkai UI dari UI assets pack 2: sudut tetap, sisi dan tengah diregangkan (9-slice)
  function drawFrame(k, x, y, w, h, b) {
    if (!ready(k)) { rr(x, y, w, h, 6); ctx.fillStyle = k === 'uiDark' ? '#5a3c24' : '#f4ecd8'; ctx.fill(); return; }
    const im = SPR[k], sw = im.naturalWidth, sh = im.naturalHeight;
    // Panel gelap diisi kayu; bagian tengah bingkai dilewati agar kayu terlihat
    const wood = k === 'uiDark' ? getWood(x, y) : null;
    if (wood) { ctx.fillStyle = wood; ctx.fillRect(x, y, w, h); }
    const sx = [0, b, sw - b, sw], sy = [0, b, sh - b, sh];
    const dx = [x, x + b, x + w - b, x + w], dy = [y, y + b, y + h - b, y + h];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      if (wood && i === 1 && j === 1) continue;
      ctx.drawImage(im, sx[i], sy[j], sx[i + 1] - sx[i], sy[j + 1] - sy[j], dx[i], dy[j], dx[i + 1] - dx[i], dy[j + 1] - dy[j]);
    }
  }
  const DIRS = { down: 0, left: 1, right: 2, up: 3 };
  const SHEET = { naya: 'player2', ayu: 'player2', bima: 'neighbor1', hadi: 'neighbor1', sudiro: 'neighbor1', dimas: 'neighbor2', ratna: 'neighbor2' };

  // ---------- Peta ----------
  // '.' rumput, 'p' jalan, 'T' pohon, '#' rumah/gedung, 'b' bangku, 'm' meja musyawarah,
  // 'B' balai RT, 'k' tumpukan sampah
  function emptyGrid(fill) {
    const g = [];
    for (let y = 0; y < ROWS; y++) g.push(new Array(COLS).fill(fill));
    return g;
  }
  function borderTrees(g) {
    for (let x = 0; x < COLS; x++) { g[0][x] = 'T'; g[ROWS - 1][x] = 'T'; }
    for (let y = 0; y < ROWS; y++) { g[y][0] = 'T'; g[y][COLS - 1] = 'T'; }
  }
  function buildMap1() {
    const g = emptyGrid('.');
    borderTrees(g);
    for (let y = 1; y <= 3; y++) for (let x = 4; x <= 15; x++) g[y][x] = '#';
    for (let y = 4; y < ROWS; y++) { g[y][9] = 'p'; g[y][10] = 'p'; }
    [[3, 6], [4, 6], [16, 6], [17, 6], [16, 9], [3, 10]].forEach(([x, y]) => g[y][x] = 'T');
    [[3, 8], [4, 8]].forEach(([x, y]) => g[y][x] = 'b');
    g[8][12] = 'm';
    g[8][6] = 'm';   // meja kedua tempat surat Naya diletakkan
    return g;
  }
  function buildMap2() {
    const g = emptyGrid('.');
    borderTrees(g);
    const house = (x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = '#';
    };
    house(2, 2, 3, 3); house(6, 2, 7, 3); house(12, 2, 13, 3); house(15, 2, 16, 3);
    house(2, 8, 3, 9); house(6, 8, 7, 9); house(12, 8, 13, 9);
    for (let y = 8; y <= 9; y++) for (let x = 15; x <= 16; x++) g[y][x] = 'B';
    for (let x = 1; x < COLS - 1; x++) { g[5][x] = 'p'; g[6][x] = 'p'; }
    for (let y = 1; y < ROWS - 1; y++) { g[y][9] = 'p'; g[y][10] = 'p'; }
    g[6][13] = 'k';
    [[4, 10], [17, 10], [18, 3]].forEach(([x, y]) => g[y][x] = 'T');
    return g;
  }

  // ---------- Level 3: Keadilan Bersama (pasar) ----------
  function buildMap3() {
    const g = emptyGrid('.');
    borderTrees(g);
    for (let y = 1; y <= 2; y++) for (let x = 3; x <= 8; x++) g[y][x] = '#';     // deretan kios
    for (let y = 1; y <= 2; y++) for (let x = 15; x <= 16; x++) g[y][x] = 'B';    // Kantor Pengurus
    [[4, 4], [7, 4]].forEach(([x, y]) => g[y][x] = 'm');                          // meja dagang
    for (let x = 1; x < COLS - 1; x++) { g[5][x] = 'p'; g[6][x] = 'p'; }          // jalan utama pasar
    for (let y = 3; y < ROWS - 1; y++) { g[y][9] = 'p'; g[y][10] = 'p'; }         // lorong pasar
    [[2, 9], [17, 9], [18, 4]].forEach(([x, y]) => g[y][x] = 'T');
    [[12, 8], [13, 8]].forEach(([x, y]) => g[y][x] = 'b');
    return g;
  }
  function npcs3() {
    return [
      { id: 'joko',   name: 'Pak Joko',        x: 11.5, y: 5.5, color: '#7a9cc6' },
      { id: 'sri',    name: 'Bu Sri',          x: 5.5,  y: 8.5, color: '#d19a63' },
      { id: 'darto',  name: 'Pak Darto',       x: 14.5, y: 8.5, color: '#8fa37a' },
      { id: 'lia',    name: 'Mbak Lia',        x: 6.5,  y: 5.5, color: '#c97a9a' },
      { id: 'daftar', name: 'Daftar Bantuan',  x: 12.5, y: 3.5, color: '#f4ecd8', obj: true },
      { id: 'kantor', name: 'Kantor Pengurus', x: 15.5, y: 2.0, color: '#3d6b8c', obj: true },
    ];
  }

  const DECISIONS3 = [
    'Bantuan tetap dibagikan seperti biasa, karena pedagang yang dekat dengan pengurus sudah lebih dulu dikenal.',
    'Bantuan dibagi rata tanpa mendata kebutuhan tiap pedagang, supaya semua kebagian sama.',
    'Mendata ulang seluruh pedagang secara terbuka, lalu membagikan bantuan sesuai kebutuhan dan aturan yang disepakati bersama.',
    'Menyerahkan semua pembagian kepada pengurus yang sama tanpa pengawasan.'
  ];
  const PTS3 = [10, 25, 40, 0];
  const FB3 = [
    'Cara ini membuat kedekatan dengan pengurus menentukan siapa yang dapat bantuan. Sila kelima menuntut keadilan sosial bagi seluruh rakyat, jadi cara ini belum tepat.',
    'Membagi rata memang terlihat adil, tetapi kebutuhan tiap pedagang berbeda. Tanpa pendataan, pedagang yang paling membutuhkan tetap terlewat.',
    'Keputusan ini adil karena didasarkan pada kebutuhan dan kesepakatan bersama, serta terbuka untuk diawasi. Ini sejalan dengan sila kedua dan kelima.',
    'Menyerahkan pembagian tanpa pengawasan membuka peluang ketidakadilan terulang. Keadilan membutuhkan keterbukaan dan pengawasan bersama.'
  ];
  const QUIZ3_PROMPT = 'Dari keterangan pedagang, apa yang paling tepat menggambarkan ketidakadilan di pasar ini?';
  const QUIZ3 = [
    'Pedagang yang rajin memang layak mendapat bantuan lebih banyak.',
    'Bantuan sebaiknya dibagi berdasarkan lamanya seseorang berdagang.',
    'Bantuan diberikan lebih dulu kepada yang dekat dengan pengurus, sementara pedagang yang membutuhkan tidak didata.'
  ];
  const REFLECT3_PROMPT = 'Menurutmu, mengapa keputusanmu sejalan dengan sila kedua dan kelima?';
  const REFLECT3 = [
    'Karena setiap pedagang berhak diperlakukan adil, dan bantuan harus berpihak pada kebutuhan bersama, bukan kedekatan.',
    'Karena bantuan sebaiknya diberikan kepada yang paling dekat dengan pengurus agar kerja sama lebih lancar.',
    'Karena pembagian bantuan tidak perlu diawasi selama hasilnya sudah dinikmati banyak orang.'
  ];

  function missionText3() {
    if (!flags.intro) return 'Temui Pak Joko di jalan utama pasar.';
    if (!(flags.sri && flags.darto && flags.lia && flags.daftar)) return 'Tanyakan Bu Sri, Pak Darto, dan Mbak Lia, lalu periksa Daftar Bantuan.';
    if (!flags.quiz) return 'Kembali ke Pak Joko untuk membahas penyebabnya.';
    if (!flags.decided) return 'Pilih langkah perbaikan di Kantor Pengurus.';
    if (!flags.reflected) return 'Temui Pak Joko untuk refleksi.';
    return 'Level 3 selesai.';
  }
  function clueText3() {
    if (!flags.intro) return 'Pak Joko tahu jalannya pembagian bantuan. Mulai dari dia.';
    if (!(flags.sri && flags.darto && flags.lia && flags.daftar)) return 'Bantuan yang adil didasarkan pada kebutuhan, bukan kedekatan. Periksa daftarnya.';
    if (!flags.quiz) return 'Lihat siapa yang didahulukan, dan siapa yang tidak pernah didata.';
    if (!flags.decided) return 'Keadilan berarti pendataan terbuka dan pembagian sesuai kebutuhan bersama.';
    if (!flags.reflected) return 'Ingat sila kedua dan kelima: kemanusiaan dan keadilan sosial.';
    return 'Level 3 selesai.';
  }

  function interact3(n) {
    if (n.id === 'joko') {
      if (!flags.intro) {
        flags.intro = true;
        talk('Pak Joko', [
          'Selamat datang di pasar kami, Nak. Belakangan banyak pedagang mengeluh soal pembagian bantuan.',
          'Katanya yang dekat dengan pengurus dapat lebih dulu. Coba cari tahu duduk perkaranya.',
          'Tanyakan keterangan Bu Sri, Pak Darto, dan Mbak Lia, lalu periksa Daftar Bantuan. Setelah itu, kembali ke sini.'
        ]);
      } else if (!(flags.sri && flags.darto && flags.lia && flags.daftar)) {
        talk('Pak Joko', ['Sudah tanya pedagangnya dan memeriksa Daftar Bantuan? Kita bahas setelah itu.']);
      } else if (!flags.quiz) {
        askChoice('Pak Joko', QUIZ3_PROMPT, QUIZ3, i => {
          flags.quiz = true;
          score.pemahaman += i === 2 ? 10 : 0;
          talk('Pak Joko', i === 2
            ? ['Betul. Pendataan yang tidak adil membuat bantuan jatuh ke yang dekat saja.',
               'Sekarang kita tentukan langkah perbaikannya di Kantor Pengurus.']
            : ['Hmm, belum tepat. Coba ingat lagi keterangan para pedagang.',
               'Meski begitu, langkah perbaikannya tetap kita bahas di Kantor Pengurus.']);
        });
      } else if (!flags.decided) {
        talk('Pak Joko', ['Pilih langkah perbaikannya di Kantor Pengurus, ya.']);
      } else if (!flags.reflected) {
        askChoice('Pak Joko', REFLECT3_PROMPT, REFLECT3, i => {
          flags.reflected = true;
          score.refleksi = i === 0 ? 20 : 5;
          talk('Pak Joko', i === 0
            ? ['Pas sekali. Setiap pedagang diperlakukan adil, dan bantuan diberikan sesuai kebutuhan bersama.',
               'Keadilan sosial hanya terwujud kalau tidak ada yang didahulukan karena kedekatan.']
            : ['Belum pas. Bantuan tidak boleh diberikan karena kedekatan dengan pengurus.',
               'Ingat lagi bahwa keadilan harus dirasakan seluruh pedagang.'],
            endLevel);
        });
      } else {
        talk('Pak Joko', ['Terima kasih, Nak. Pasar kita jadi lebih adil berkat kamu.']);
      }
    } else if (n.id === 'sri') {
      householdTalk('sri', 'Bu Sri', [
        'Dagangan saya sudah dua bulan sepi, Nak. Bantuan itu sebenarnya untuk pedagang kecil seperti saya.',
        'Tapi saya tidak pernah didata. Katanya sudah habis, padahal yang dekat pengurus malah dapat dua kali.'
      ], ['Saya masih menunggu didata, Nak. Semoga kali ini ada gilirannya.']);
    } else if (n.id === 'darto') {
      householdTalk('darto', 'Pak Darto', [
        'Saya memang dekat dengan pengurus. Bantuan biasanya datang lebih dulu buat saya.',
        'Saya juga merasa tidak enak. Tapi kalau tidak diberi, ya, sayang juga.'
      ], ['Kalau semua didata dulu, saya rasa itu lebih adil untuk semua.']);
    } else if (n.id === 'lia') {
      householdTalk('lia', 'Mbak Lia', [
        'Anak saya tiga, dan kami butuh bantuan untuk modal jualan lagi.',
        'Pendataan kami tidak pernah dilakukan. Yang diumumkan hanya nama-nama yang sudah dikenal pengurus.'
      ], ['Saya berharap pendataannya dibuka untuk semua pedagang.']);
    } else if (n.id === 'daftar') {
      if (!flags.intro) talk('Daftar Bantuan', ['Papan ini penuh tempelan. Temui Pak Joko dulu, beliau yang mengurus.']);
      else if (!flags.daftar) {
        flags.daftar = true;
        talk('Daftar Bantuan', [
          'Daftar penerima bantuan tahap pertama. Hampir semua namanya pedagang yang dekat dengan pengurus.',
          'Tidak ada catatan kebutuhan atau pendataan untuk pedagang lain di papan ini.'
        ]);
      } else talk('Daftar Bantuan', ['Daftarnya sama seperti tadi. Pendataan pedagang lain memang belum ada.']);
    } else if (n.id === 'kantor') {
      if (!flags.intro) talk('Kantor Pengurus', ['Kantornya masih tutup. Temui Pak Joko dulu.']);
      else if (!flags.quiz) talk('Kantor Pengurus', ['Kita belum tahu penyebabnya. Dengarkan pedagang dan Pak Joko dulu.']);
      else if (flags.reflected) talk('Kantor Pengurus', ['Keputusanmu sudah final dan tidak bisa diubah lagi.']);
      else {
        askChoice('Kantor Pengurus', decisionIdx === null
          ? 'Penyebabnya sudah jelas. Bagaimana cara membagi bantuan di pasar ini?'
          : 'Keputusanmu sekarang: ' + DECISIONS3[decisionIdx] + ' Mau diganti?',
          DECISIONS3, i => decide(i, PTS3, FB3));
      }
    }
  }

  // ---------- Tokoh ----------
  function npcs1() {
    return [
      { id: 'bima',  name: 'Pak Bima', x: 7.5,  y: 5.5, color: '#7a9cc6' },
      { id: 'naya',  name: 'Naya',     x: 12.5, y: 4.5, color: '#c97a9a' },
      { id: 'dimas', name: 'Dimas',    x: 15.5, y: 9.5, color: '#6fa3c9' },
      { id: 'meja',  name: 'Meja Musyawarah', x: 12.5, y: 8.5, color: '#b07a46', obj: true },
      { id: 'bangku', name: 'Bangku Taman', x: 3.5, y: 8.5, color: '#8b6b45', obj: true },
      { id: 'bangku2', name: '', x: 4.5, y: 8.5, color: '#8b6b45', obj: true },
    ];
  }
  function npcs2() {
    return [
      { id: 'ratna',   name: 'Bu Ratna',       x: 4.5,  y: 5.5, color: '#d19a63' },
      { id: 'hadi',    name: 'Pak Hadi',       x: 4.5,  y: 8.5, color: '#7a9cc6' },
      { id: 'ayu',     name: 'Mbak Ayu',       x: 8.5,  y: 3.5, color: '#c97a9a' },
      { id: 'sudiro',  name: 'Kakek Sudiro',   x: 14.5, y: 4.5, color: '#8fa37a' },
      { id: 'trash',   name: 'Tumpukan Sampah', x: 13.5, y: 6.5, color: '#6b7a5a', obj: true },
      { id: 'balai',   name: 'Balai RT',       x: 15.5, y: 8.5, color: '#3d6b8c', obj: true },
    ];
  }
  const SPEAKER_NPC = {
    'Pak Bima': 'bima', 'Naya': 'naya', 'Dimas': 'dimas', 'Meja Musyawarah': 'meja',
    'Bu Ratna': 'ratna', 'Pak Hadi': 'hadi', 'Mbak Ayu': 'ayu', 'Kakek Sudiro': 'sudiro',
    'Tumpukan Sampah': 'trash', 'Balai RT': 'balai', 'Surat': 'surat',
    'Pak Joko': 'joko', 'Bu Sri': 'sri', 'Pak Darto': 'darto', 'Mbak Lia': 'lia',
    'Daftar Bantuan': 'daftar', 'Kantor Pengurus': 'kantor'
  };

  // ---------- Data keputusan & kuis ----------
  const DECISIONS1 = [
    'Dukung kelompok yang anggotanya paling banyak, tanpa perlu mendengarkan pihak lain.',
    'Ajak semua anggota diskusi bareng sampai ketemu kesepakatan.',
    'Serahkan saja keputusannya ke satu orang yang paling berpengaruh.'
  ];
  const PTS1 = [10, 40, 10];
  const FB1 = [
    'Keputusan tersebut belum sepenuhnya mencerminkan prinsip musyawarah karena belum memberikan kesempatan kepada seluruh anggota untuk menyampaikan pendapat.',
    'Keputusan tersebut mencerminkan nilai kerakyatan karena mengutamakan dialog, pertimbangan bersama, dan penghargaan terhadap pendapat setiap anggota.',
    'Keputusan ini memusatkan wewenang pada satu orang. Sila keempat menekankan permusyawaratan dan perwakilan yang dipimpin oleh hikmat kebijaksanaan.'
  ];

  const DECISIONS2 = [
    'Menegur warga yang tidak ikut di depan umum.',
    'Mengadakan kerja bakti sebulan sekali tanpa perlu berdiskusi dulu.',
    'Menyusun jadwal yang menyesuaikan kesibukan warga, lalu mengajak semua warga berdiskusi.',
    'Menyerahkan kebersihan sepenuhnya kepada petugas, tanpa ikut bekerja.'
  ];
  const PTS2 = [10, 25, 40, 0];
  const FB2 = [
    'Menegur warga di depan umum membuat mereka merasa dipermalukan. Sila kedua menekankan kemanusiaan yang adil dan beradab, jadi cara ini belum tepat.',
    'Kerja bakti memang penting, tetapi tanpa mendengarkan alasan warga, jadwal ini tetap sulit diikuti. Ini baru sebagian dari gotong royong.',
    'Keputusan ini mencerminkan sila kedua dan ketiga: menghargai kesibukan tiap warga dan mengajak semua warga bekerja bersama demi lingkungan bersama.',
    'Menyerahkan sepenuhnya kepada petugas berarti lepas tanggung jawab. Gotong royong menuntut keterlibatan setiap warga.'
  ];
  const QUIZ2_PROMPT = 'Dari keterangan warga, apa penyebab utama rendahnya partisipasi?';
  const QUIZ2 = [
    'Warga memang tidak peduli pada lingkungannya.',
    'Jadwal kerja bakti tidak sesuai dengan kesibukan warga, dan warga belum pernah diajak berdiskusi.',
    'Kerja bakti tidak perlu dilakukan karena sudah ada petugas kebersihan.'
  ];

  // ---------- Keadaan permainan ----------
  let levelNo = 1;
  let grid = [];
  let npcs = [];
  let decisionTargetId = 'meja';
  let flags = {};
  const score = { pemahaman: 0, keputusan: 0, refleksi: 0 };
  let decisionIdx = null;
  const player = { x: 9.5, y: 10.5, dir: 'down', moving: false };
  let state = 'explore';   // explore | dialog | choice | end
  let dlg = null;          // { speaker, lines, i, onDone }
  let choice = null;       // { speaker, prompt, options, onPick }
  let lastNear = null;
  let showClue = false;     // clue hanya tampil saat pemain memintanya
  const keys = {};

  const total = () => score.pemahaman + score.keputusan + score.refleksi;

  function solid(tx, ty) {
    const row = grid[ty];
    if (!row) return true;
    const c = row[tx];
    return c === undefined || 'T#bmkB'.includes(c);
  }
  function blocked(x, y) {
    const r = 0.3;
    for (const [cx, cy] of [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]]) {
      if (solid(Math.floor(cx), Math.floor(cy))) return true;
    }
    for (const n of npcs) if (Math.hypot(x - n.x, y - n.y) < 0.6) return true;
    return false;
  }
  function nearest() {
    let best = null, bd = 1.2;
    for (const n of npcs) {
      const d = Math.hypot(player.x - n.x, player.y - n.y);
      if (d < bd) { bd = d; best = n; }
    }
    return best;
  }

  // ---------- Level ----------
  function setLevel(n) {
    levelNo = n;
    grid = n === 1 ? buildMap1() : n === 2 ? buildMap2() : buildMap3();
    npcs = n === 1 ? npcs1() : n === 2 ? npcs2() : npcs3();
    decisionTargetId = n === 1 ? 'meja' : n === 2 ? 'balai' : 'kantor';
    flags = { pieces: [false, false, false, false], crafted: false, intro: false, naya: false, dimas: false, hadi: false, ayu: false, sudiro: false,
              quiz: false, decided: false, reflected: false,
              sri: false, darto: false, lia: false, daftar: false };
    score.pemahaman = 0; score.keputusan = 0; score.refleksi = 0;
    decisionIdx = null;
    player.x = 9.5; player.y = 10.5; player.seated = false;
    dlg = null; choice = null; lastNear = null;
    state = 'explore';
    showClue = false;
    syncClueBtn();
    levelLabel = n === 1 ? 'Demo Level 1 · Suara Demokrasi'
      : n === 2 ? 'Demo Level 2 · Solidaritas Sosial' : 'Demo Level 3 · Keadilan Bersama';
    renderPanel();
  }

  // ---------- Dialog & pilihan ----------
  function talk(speaker, lines, onDone) {
    showInv = false;   // tas ditutup saat dialog, agar tidak menutupi balon bicara
    dlg = { speaker, lines, i: 0, onDone };
    state = 'dialog';
    renderPanel();
  }
  function advance() {
    if (state !== 'dialog' || !dlg) return;
    const line = dlg.lines[dlg.i];
    // Klik pertama saat teks masih diketik langsung menampilkan seluruh kalimat
    if (!typingDone(line)) { finishTyping(line); return; }
    dlg.i++;
    playSfx('cursor');
    if (dlg.i < dlg.lines.length) { renderPanel(); return; }
    const cb = dlg.onDone;
    dlg = null;
    state = 'explore';
    renderPanel();
    if (cb) cb();
  }
  function askChoice(speaker, prompt, options, onPick) {
    choice = { speaker, prompt, options, onPick };
    state = 'choice';
    renderPanel();
  }
  function pickChoice(i) {
    if (state !== 'choice' || !choice) return;
    const c = choice;
    choice = null;
    playSfx('select');
    c.onPick(i);
  }
  function endLevel() {
    state = 'end';
    playSfx(total() === 100 ? 'complete' : 'fail');
    renderPanel();
  }
  // Keputusan boleh diganti sampai refleksi. Skor keputusan menggantikan, tidak menjumlahkan.
  function decide(i, pts, fb) {
    score.keputusan = pts[i];
    decisionIdx = i;
    playSfx(pts[i] >= 40 ? 'correct' : 'error');
    flags.decided = true;
    talk('Umpan balik', [fb[i], 'Kamu masih bisa mengubah keputusan ini sebelum refleksi. Kalau sudah yakin, temui yang bersangkutan.']);
  }

  function missionText() {
    if (levelNo === 3) return missionText3();
    if (levelNo === 1) {
      if (!flags.intro) return 'Temui Pak Bima di halaman sekolah.';
      if (!flags.naya || !flags.dimas) return 'Kumpulkan pendapat Naya dan Dimas.';
      if (!piecesAll()) return 'Kumpulkan potongan surat Naya (' + piecesFound() + '/4).';
      if (!hasBukti()) return 'Susun potongan surat di tas (ikon kanan atas).';
      if (!flags.decided) return 'Ambil keputusan di Meja Musyawarah.';
      if (!flags.reflected) return 'Temui Pak Bima untuk refleksi.';
      return 'Level 1 selesai.';
    }
    if (!flags.intro) return 'Temui Bu Ratna di jalan utama.';
    if (!(flags.hadi && flags.ayu && flags.sudiro)) return 'Tanyakan alasan Pak Hadi, Mbak Ayu, dan Kakek Sudiro.';
    if (!flags.quiz) return 'Kembali ke Bu Ratna untuk membahas penyebabnya.';
    if (!flags.decided) return 'Pilih solusi di Balai RT.';
    if (!flags.reflected) return 'Temui Bu Ratna untuk refleksi.';
    return 'Level 2 selesai.';
  }

  // Clue singkat sesuai tahap permainan, menggantikan tampilan skor
  function clueText() {
    if (state === 'end') return 'Lihat ringkasan di peta.';
    if (levelNo === 3) return clueText3();
    if (levelNo === 1) {
      if (!flags.intro) return 'Pak Bima tahu duduk perkaranya. Mulai dari dia.';
      if (!flags.naya) return 'Naya sedang menangis di dekat gedung sekolah. Dengarkan apa yang dia rasakan.';
      if (!flags.dimas) return 'Surat Naya robek dan potongannya tersebar di sekitar sekolah. Dimas juga perlu didengar.';
      if (!hasBukti()) return 'Surat Naya berisi alasan yang penting. Susun potongannya di tas.';
      if (!flags.decided) return 'Keputusan yang adil mendengarkan semua pihak, bukan hanya suara terbanyak atau satu orang.';
      if (!flags.reflected) return 'Ingat sila keempat: musyawarah yang bijak dan perwakilan.';
      return 'Level 1 selesai.';
    }
    if (!flags.intro) return 'Bu Ratna tahu kondisi permukiman. Mulai dari dia.';
    if (!(flags.hadi && flags.ayu && flags.sudiro)) return 'Tiap warga yang absen punya alasan sendiri. Tanyakan ketiganya.';
    if (!flags.quiz) return 'Penyebab sering tersembunyi di jadwal dan cara warga diajak.';
    if (!flags.decided) return 'Solusi terbaik menyesuaikan kesibukan warga dan mengajak mereka berdiskusi.';
    if (!flags.reflected) return 'Ingat sila kedua dan ketiga: kemanusiaan dan persatuan.';
    return 'Level 2 selesai.';
  }

  // Menyiapkan isi panel bawah (digambar di dalam canvas oleh drawPanel)
  function renderPanel() {
    if (state === 'end') {
      const perfect = total() === 100;
      if (perfect && levelNo < 3 && progress.maxLevel < levelNo + 1) {
        progress.maxLevel = levelNo + 1;   // buka level berikutnya dan simpan
        saveProgress();
      }
      P = {
        speaker: 'Ringkasan Level ' + levelNo,
        text: perfect ? 'Sempurna! Kamu sudah menjawab dengan tepat.' : 'Kamu kurang tepat pada akhir game.',
        hint: levelNo < 3 && !perfect
          ? 'Level ' + (levelNo + 1) + ' hanya terbuka jika Level ' + levelNo + ' sempurna. Ulangi level ini.'
          : 'Terima kasih sudah memainkan demo ini.',
        btn: levelNo < 3 ? (perfect ? 'Lanjut ke Level ' + (levelNo + 1) : 'Ulangi Level ' + levelNo) : 'Main ulang dari Level 1',
        btnFn: () => setLevel(levelNo < 3 && perfect ? levelNo + 1 : 1)
      };
      return;
    }
    if (state === 'choice' && choice) {
      P = { speaker: '', text: 'Pilih salah satu jawaban di bawah.', hint: 'Pilih dengan klik atau tombol angka.' };
      return;
    }
    if (state === 'letter') {
      P = { speaker: 'Surat dari Naya', text: 'Surat ini sedang terbuka di peta.', hint: 'E, Spasi, atau klik untuk menutup surat.' };
      return;
    }
    if (state === 'dialog' && dlg) {
      P = { speaker: '', text: '', hint: 'E, Spasi, atau klik untuk lanjut.' };
      return;
    }
    const n = nearest();
    P = {
      speaker: '',
      text: levelNo === 1
        ? 'Jelajahi halaman sekolah dan temui tokoh-tokohnya.'
        : levelNo === 2 ? 'Jelajahi permukiman dan dengarkan alasan warga.' : 'Jelajahi pasar dan dengarkan keterangan pedagang.',
      hint: n ? `E atau Spasi: ${n.obj ? 'periksa' : 'bicara dengan'} ${n.name}` : ''
    };
  }

  // Tombol di dalam canvas; posisinya dicatat di UI agar bisa diklik
  function uiButton(x, y, w, h, label, fn, primary) {
    drawFrame('uiDark', x, y, w, h, 5);
    ctx.font = '13px "Pixelify Sans", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = primary ? '#ffd98a' : '#e8efe9';
    const ls = wrapText(label, w - 24).slice(0, 2);
    const top = y + h / 2 - (ls.length - 1) * 8 + 4.5;
    ls.forEach((l, i) => ctx.fillText(l, x + 12, top + i * 16));
    UI.push({ x, y, w, h, fn });
  }

  // Inventory ala Terraria: hotbar di pojok kiri atas, tombol tas di pojok kanan atas
  let showInv = false;
  let invHover = null, invTap = null;   // slot yang disorot kursor (desktop) atau diketuk (mobile)
  let invSlots = [];
  let invMsg = '';   // pesan singkat di judul tas, misalnya setelah surat disusun
  function toggleInv() { showInv = !showInv; invHover = null; invTap = null; invMsg = ''; }
  function drawInventory(W) {
    if (levelNo !== 1) return;
    const top = HUD_H + 10;
    for (let i = 0; i < 4; i++) {
      const x = 10 + i * 34, y = top;
      drawFrame('uiDark', x, y, 30, 30, 4);
      if (flags.pieces[i]) {
        if (ready('uiSheet')) ctx.drawImage(SPR.uiSheet, x + 8, y + 4, 14, 22);
        else { ctx.fillStyle = '#f4ecd8'; ctx.fillRect(x + 7, y + 7, 16, 16); }
      }
    }
    const bx = W - 88;
    uiButton(bx, top, 36, 36, '', toggleInv, showInv);
    const cx = bx + 18;
    ctx.strokeStyle = '#e8efe9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, top + 12, 5, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#e8efe9';
    ctx.fillRect(cx - 9, top + 14, 18, 13);
    if (showInv) {
      const px = 10, py = top + 46, pw = 280, ph = 230;   // tas 4 kolom x 3 baris (12 slot)
      drawFrame('uiDark', px, py, pw, ph, 6);
      ctx.textAlign = 'left';
      ctx.font = '600 12px "Pixelify Sans", system-ui, sans-serif';
      ctx.fillStyle = '#5fb3a0';
      ctx.fillText('TAS', px + 14, py + 22);
      if (invMsg) {
        ctx.font = '13px "Pixelify Sans", system-ui, sans-serif';
        ctx.fillStyle = '#ffd98a';
        ctx.fillText(invMsg, px + 64, py + 22);
      }
      // Isi tas berupa simbol kertas; nama hanya muncul saat disorot (desktop) atau diketuk (mobile)
      invSlots = [];
      for (let i = 0; i < 12; i++) {
        const col = i % 4, row = Math.floor(i / 4);
        const sx = px + 14 + col * 58, sy = py + 36 + row * 50;
        invSlots.push({ x: sx, y: sy, w: 44, h: 44, i });
        drawFrame('uiDark', sx, sy, 44, 44, 4);
        if (flags.pieces[i]) {
          ctx.save();
          ctx.translate(sx + 22, sy + 22);
          ctx.rotate([-0.2, 0.15, -0.08, 0.22][i]);
          if (ready('uiSheet')) ctx.drawImage(SPR.uiSheet, -10, -13, 20, 26);
          else { ctx.fillStyle = '#f4ecd8'; ctx.fillRect(-10, -12, 20, 24); }
          ctx.restore();
        }
      }
      const idx = invHover !== null ? invHover : invTap;
      if (idx !== null && flags.pieces[idx]) {
        const s = invSlots[idx];
        const t = 'Potongan surat Naya ' + (idx + 1);
        ctx.font = '13px "Pixelify Sans", system-ui, sans-serif';
        ctx.textAlign = 'left';
        const tw = ctx.measureText(t).width;
        const lx = Math.max(8, Math.min(W - 8 - (tw + 16), s.x + 22 - (tw + 16) / 2));
        drawFrame('uiDark', lx, s.y + 48, tw + 20, 28, 5);   // nama potongan di atas bingkai kayu, mudah dibaca
        ctx.fillStyle = '#ffd98a';
        ctx.fillText(t, lx + 10, s.y + 67);
      }
      if (flags.crafted) uiButton(px + 14, py + ph - 46, pw - 28, 36, 'Baca surat', readLetterFromBag, true);
      else if (piecesAll()) uiButton(px + 14, py + ph - 46, pw - 28, 36, 'Susun surat', craftLetter, true);
    }
  }

  function drawPanel() {
    UI.length = 0;
    const W = LOGW, sy = HUD_H + MAP_H;
    drawFrame('uiDark', 0, sy, W, BOT_H, 6);

    if (P.speaker) {
      ctx.textAlign = 'left';
      ctx.font = '600 12px "Pixelify Sans", system-ui, sans-serif';
      ctx.fillStyle = '#e3b04b';
      ctx.fillText(P.speaker, 16, sy + 22);
    }
    ctx.textAlign = 'right';
    ctx.font = '600 11px "Pixelify Sans", system-ui, sans-serif';
    ctx.fillStyle = '#5fb3a0';
    ctx.fillText(levelLabel, W - 16, sy + 22);

    ctx.textAlign = 'left';
    ctx.font = '15px "Pixelify Sans", system-ui, sans-serif';
    ctx.fillStyle = '#e8efe9';
    if (P.text) wrapText(P.text, W - 32).slice(0, 2).forEach((l, i) => ctx.fillText(l, 16, sy + 44 + i * 21));
    // Misi dan clue tepat di bawah teks utama; disembunyikan saat memilih jawaban agar tidak menimpa pilihan
    if (state !== 'choice' && state !== 'end' && state !== 'letter') {
      ctx.save();
      ctx.translate(0, sy + 64);
      drawHud();
      ctx.restore();
    }

    if (state === 'choice' && choice) {
      const bw = (W - 40) / 2;
      choice.options.forEach((o, i) => {
        const col = i % 2, row = Math.floor(i / 2);
        uiButton(16 + col * (bw + 8), sy + 78 + row * 48, bw, 42, (i + 1) + '. ' + o, () => pickChoice(i), false);
      });
    }
    if (state === 'end' && P.btnFn) uiButton(16, sy + 78, W - 32, 40, P.btn, P.btnFn, true);

    ctx.textAlign = 'left';
    ctx.font = '13px "Pixelify Sans", system-ui, sans-serif';
    ctx.fillStyle = '#9fb3ab';
    if (P.hint) ctx.fillText(P.hint, 16, sy + 194, W - 180);
    uiButton(W - 150, sy + 180, 134, 26, showClue ? 'Sembunyikan clue' : 'Tampilkan clue', toggleClue, false);
    if (state === 'explore' || state === 'dialog' || state === 'choice') {
      // Tombol jeda hanya ikon (dua batang), tanpa tulisan
      const bx = W - 46, by = HUD_H + 10;
      uiButton(bx, by, 36, 36, '', togglePause, false);
      ctx.fillStyle = '#e8efe9';
      ctx.fillRect(bx + 12, by + 10, 4, 16);
      ctx.fillRect(bx + 20, by + 10, 4, 16);
    }

    drawInventory(W);
    ctx.textAlign = 'left';
    ctx.font = '12px "Pixelify Sans", system-ui, sans-serif';
    ctx.fillStyle = '#9fb3ab';
    ctx.fillText(TOUCH
      ? 'Joystick di bawah peta untuk bergerak · Tombol Pilih untuk bicara · Ketuk peta untuk lanjut dialog'
      : 'WASD atau panah: bergerak · E atau Spasi: bicara · 1 sampai 4: pilih jawaban · C: clue', 16, sy + 220, W - 32);
  }

  // ---------- Potongan surat Naya (Level 1, wajib sebagai bukti) ----------
  const PIECES1 = [[5.5, 6.5], [14.5, 6.5], [2.5, 4.5], [13.5, 10.5]];
  function piecesFound() { return flags.pieces.filter(Boolean).length; }
  function piecesAll() { return flags.pieces.every(Boolean); }
  // Bukti hanya ada setelah potongan disusun di tas (crafting)
  function hasBukti() { return flags.crafted; }
  function craftLetter() {
    if (state !== 'explore' || !piecesAll() || flags.crafted) return;
    flags.crafted = true;
    invMsg = 'Surat tersusun';   // tas tetap terbuka, pesan kecil muncul di judul tas
    playSfx('correct');
    playSfx('select');
    renderPanel();
  }
  function readLetterFromBag() {
    if (state !== 'explore' || !flags.crafted) return;
    showInv = false;
    openLetter();
  }
  function checkPieces() {
    if (levelNo !== 1 || state !== 'explore') return;
    PIECES1.forEach(([x, y], i) => {
      if (state !== 'explore' || flags.pieces[i] || Math.hypot(player.x - x, player.y - y) > 0.7) return;
      flags.pieces[i] = true;
      playSfx('select');
      const n = piecesFound();
      talk('Potongan surat', n < 4
        ? ['Kamu menemukan sebuah potongan kertas bertulisan tangan. (' + n + '/4)', 'Cari potongan lainnya sampai surat Naya tersusun utuh.']
        : ['Potongan terakhir ditemukan. Surat Naya sudah lengkap.', 'Kamu bisa menyusunnya di tas, lalu membacanya.']);
    });
  }
  function drawPieces() {
    if (levelNo !== 1) return;
    PIECES1.forEach(([x, y], i) => {
      if (flags.pieces[i]) return;
      ctx.save();
      ctx.translate(x * TILE, y * TILE);
      ctx.rotate([-0.25, 0.2, -0.1, 0.3][i]);
      if (ready('uiSheet')) ctx.drawImage(SPR.uiSheet, -8, -11, 16, 22);
      else {
        ctx.fillStyle = '#f4ecd8';
        ctx.fillRect(-7, -6, 14, 12);
        ctx.strokeStyle = '#b8a77e';
        ctx.lineWidth = 1;
        ctx.strokeRect(-7, -6, 14, 12);
      }
      ctx.restore();
    });
  }

  // ---------- Level 1: Suara Demokrasi ----------
  function interact1(n) {
    if (n.id === 'bima') {
      if (!flags.intro) {
        flags.intro = true;
        talk('Pak Bima', [
          'Selamat datang di Kota Harmoni, Nak. Dulu di sini orang saling membantu tanpa perlu diminta.',
          'Akhir-akhir ini OSIS di sekolah ribut soal cara memilih ketua. Ada yang mau voting, ada yang mau berunding dulu. Saya jadi bingung.',
          'Coba ngobrol dulu sama Naya dan Dimas. Dengarkan dua-duanya, lalu bawa hasilnya ke Meja Musyawarah, ya.'
        ]);
      } else if (!flags.decided) {
        talk('Pak Bima', ['Sudah dengar dua-duanya? Kalau sudah, keputusannya ada di Meja Musyawarah.']);
      } else if (!flags.reflected) {
        askChoice('Pak Bima', 'Menurutmu, kenapa keputusanmu bisa dibilang sesuai dengan Pancasila?', [
          'Karena diambil lewat musyawarah dan memikirkan kepentingan bersama.',
          'Karena keputusan itu paling cepat selesai.',
          'Karena pendapat kelompok yang paling banyak pasti benar.'
        ], i => {
          flags.reflected = true;
          score.refleksi = i === 0 ? 20 : 5;
          talk('Pak Bima', i === 0
            ? ['Nah, itu dia. Sila keempat intinya musyawarah dan perwakilan yang bijak, bukan sekadar suara terbanyak.',
               'Coba bayangkan kamu pakai cara ini di kelas atau organisasimu sendiri.']
            : ['Hmm, belum pas. Cepat selesai belum tentu adil, dan suara terbanyak tanpa musyawarah bisa bikin pihak lain terabaikan.',
               'Coba ingat lagi materi soal musyawarah, ya.'],
            endLevel);
        });
      } else {
        talk('Pak Bima', ['Makasih ya, kamu sudah membantu Kota Harmoni hari ini.']);
      }
    } else if (n.id === 'naya') {
      if (!flags.intro) talk('Naya', ['Maaf... aku lagi nggak bisa berhenti nangis. Cari Pak Bima dulu aja, ya.']);
      else if (!flags.naya) {
        flags.naya = true;
        score.pemahaman += 20;
        talk('Naya', [
          'Maaf... aku lagi nggak bisa berhenti nangis.',
          'Kelompok kami maunya cepat pakai suara terbanyak. Tapi tiap aku lihat teman-teman yang diam dan nunduk, rasanya aku yang salah.',
          'Aku sempat menulis surat tadi, tapi tertiup angin dan robek jadi beberapa bagian. Coba cari potongannya di sekitar sekolah, lalu susun dan baca di tas, ya.'
        ]);
      } else if (flags.decided) {
        talk('Naya', ['Aku harap keputusannya bikin semua orang merasa didengar. Cuma itu yang aku mau.']);
      } else talk('Naya', ['Aku cuma pengen semua orang didengar. Itu aja, kok.']);
    } else if (n.id === 'dimas') {
      if (!flags.intro) talk('Dimas', ['Tanya Pak Bima dulu aja, beliau tahu duduk perkaranya.']);
      else if (!flags.dimas) {
        flags.dimas = true;
        score.pemahaman += 20;
        talk('Dimas', [
          'Aku nggak keberatan kalau ada voting. Tapi kalau semuanya diputusin satu orang doang, ya buat apa ngomong?',
          'Yang aku mau cuma kesempatan buat bicara dulu sebelum keputusannya diketok.'
        ]);
      } else talk('Dimas', ['Kami tinggal menunggu hasil musyawarahnya saja.']);
    } else if (n.id === 'bangku' || n.id === 'bangku2') {
      if (player.seated) {
        player.seated = false;
        player.y = 7.5;   // berdiri di depan bangku, bukan di dalam blok bangku
        talk('Bangku Taman', ['Kamu berdiri lagi dan melanjutkan jalan.']);
      } else {
        player.seated = true;
        player.x = n.x; player.y = 8.5;   // duduk di atas bangku yang didekati
        talk('Bangku Taman', ['Kamu duduk sebentar di bangku taman. Tekan E atau Spasi di dekat bangku untuk berdiri.']);
      }
    } else if (n.id === 'meja') {
      if (!flags.intro) talk('Meja Musyawarah', ['Mejanya masih kosong. Temui Pak Bima dulu aja.']);
      else if (!flags.naya || !flags.dimas) talk('Meja Musyawarah', ['Dengarkan Naya dan Dimas dulu, baru kita putuskan.']);
      else if (!hasBukti()) talk('Meja Musyawarah', ['Keputusan belum bisa diambil. Surat Naya belum tersusun utuh. Kumpulkan lalu susun potongannya di tas, baru bisa dibaca.']);
      else if (flags.reflected) talk('Meja Musyawarah', ['Keputusanmu sudah final dan tidak bisa diubah lagi.']);
      else {
        askChoice('Meja Musyawarah', decisionIdx === null
          ? 'OSIS sedang berbeda pendapat soal cara memilih ketua. Menurutmu, apa yang sebaiknya dilakukan?'
          : 'Keputusanmu sekarang: ' + DECISIONS1[decisionIdx] + ' Mau diganti?',
          DECISIONS1, i => decide(i, PTS1, FB1));
      }
    }
  }

  // ---------- Level 2: Solidaritas Sosial ----------
  function householdTalk(id, speaker, first, again) {
    if (!flags.intro) { talk(speaker, ['Temui Bu Ratna dulu, beliau yang tahu kondisi lingkungan kita.']); return; }
    if (!flags[id]) {
      flags[id] = true;
      score.pemahaman += 10;
      talk(speaker, first);
    } else talk(speaker, again);
  }
  function interact2(n) {
    if (n.id === 'ratna') {
      if (!flags.intro) {
        flags.intro = true;
        talk('Bu Ratna', [
          'Nak, selamat datang di permukiman kami. Dua minggu terakhir sampah sering berserakan, dan kerja bakti makin sepi.',
          'Coba tanya warga kenapa mereka tidak ikut. Yang paling sering absen itu Pak Hadi, Mbak Ayu, dan Kakek Sudiro.',
          'Kalau sudah ngobrol dengan mereka, kembali ke sini. Nanti kita bahas penyebabnya bareng-bareng.'
        ]);
      } else if (!(flags.hadi && flags.ayu && flags.sudiro)) {
        talk('Bu Ratna', ['Sudah ngobrol sama Pak Hadi, Mbak Ayu, dan Kakek Sudiro? Tanya alasan mereka dulu, ya.']);
      } else if (!flags.quiz) {
        askChoice('Bu Ratna', QUIZ2_PROMPT, QUIZ2, i => {
          flags.quiz = true;
          score.pemahaman += i === 1 ? 10 : 0;
          talk('Bu Ratna', i === 1
            ? ['Betul. Warga sebenarnya mau ikut, tapi jadwal dan cara ngajaknya belum pas.',
               'Sekarang kita cari solusinya di Balai RT.']
            : ['Hmm, belum tepat. Coba dengarkan lagi alasan warga tadi.',
               'Meski begitu, kita tetap harus cari solusinya di Balai RT.']);
        });
      } else if (!flags.decided) {
        talk('Bu Ratna', ['Kita sudah tahu penyebabnya. Sekarang tinggal pilih solusinya di Balai RT.']);
      } else if (!flags.reflected) {
        askChoice('Bu Ratna', 'Menurutmu, mengapa keputusan gotong royongmu sejalan dengan sila kedua dan ketiga?', [
          'Karena menghargai martabat setiap warga dan mengajak semua warga bersatu merawat lingkungan bersama.',
          'Karena kerja bakti sebaiknya dilakukan satu orang saja agar cepat selesai.',
          'Karena warga yang tidak ikut sebaiknya dikeluarkan dari kegiatan.'
        ], i => {
          flags.reflected = true;
          score.refleksi = i === 0 ? 20 : 5;
          talk('Bu Ratna', i === 0
            ? ['Pas sekali. Setiap warga dihargai, dan semua diajak bersatu.',
               'Kebersihan lingkungan jadi tanggung jawab bersama, bukan cuma beberapa orang.']
            : ['Belum pas. Kerja bakti yang hanya dikerjakan satu orang tidak mencerminkan gotong royong.',
               'Ingat lagi bahwa keadilan dan persatuan harus dirasakan semua warga.'],
            endLevel);
        });
      } else {
        talk('Bu Ratna', ['Terima kasih, Nak. Lingkungan kita jadi sedikit lebih rapi berkat kamu.']);
      }
    } else if (n.id === 'hadi') {
      householdTalk('hadi', 'Pak Hadi', [
        'Saya kerja shift malam di pabrik, Nak. Pagi-pagi saya baru bisa tidur.',
        'Sebenarnya saya mau ikut. Tapi tidak pernah ada yang bilang kerja baktinya hari apa.'
      ], ['Kalau jadwalnya bisa diatur ulang, saya pasti ikut.']);
    } else if (n.id === 'ayu') {
      householdTalk('ayu', 'Mbak Ayu', [
        'Saya ingin ikut, tapi kerja bakti rasanya seperti formalitas saja.',
        'Kami jarang diajak bicara soal apa yang perlu dibenahi. Jadi ya, sering malas datang.'
      ], ['Saya masih menunggu ajakan yang benar-benar mengajak kami berdiskusi.']);
    } else if (n.id === 'sudiro') {
      householdTalk('sudiro', 'Kakek Sudiro', [
        'Saya sudah tua, Nak. Katanya kerja bakti itu hari Minggu, tapi saya tidak pernah dapat pengumumannya.'
      ], ['Kalau ada yang mengetuk pintu dan mengabari, saya pasti datang.']);
    } else if (n.id === 'trash') {
      talk('Tumpukan Sampah', [
        'Sampah ini sudah dua minggu belum diangkut.',
        'Baunya makin kuat, dan sering berserakan sampai ke jalan.'
      ]);
    } else if (n.id === 'balai') {
      if (!flags.intro) talk('Balai RT', ['Balainya masih sepi. Temui Bu Ratna dulu.']);
      else if (!flags.quiz) talk('Balai RT', ['Kita belum tahu penyebabnya. Dengarkan warga dan Bu Ratna dulu.']);
      else if (flags.reflected) talk('Balai RT', ['Keputusanmu sudah final dan tidak bisa diubah lagi.']);
      else {
        askChoice('Balai RT', decisionIdx === null
          ? 'Warga sudah bicara dan penyebabnya sudah jelas. Solusi apa yang kamu pilih untuk kerja bakti di permukiman ini?'
          : 'Keputusanmu sekarang: ' + DECISIONS2[decisionIdx] + ' Mau diganti?',
          DECISIONS2, i => decide(i, PTS2, FB2));
      }
    }
  }

  function interact(n) {
    if (levelNo === 1) interact1(n);
    else if (levelNo === 2) interact2(n);
    else interact3(n);
  }
  // Jeda: permainan tertahan, lalu lanjut dari keadaan yang sama
  let pausedFrom = 'explore';
  function togglePause() {
    if (state === 'paused') { state = pausedFrom; renderPanel(); }
    else if (state === 'explore' || state === 'dialog' || state === 'choice') { pausedFrom = state; state = 'paused'; }
  }

  function onAction() {
    audioStart();
    if (state === 'paused') { togglePause(); return; }
    if (state === 'menu') { startGame(); return; }
    if (state === 'help') { state = 'menu'; return; }
    if (state === 'letter') closeLetter();
    else if (state === 'dialog') advance();
    else if (state === 'explore') {
      const n = nearest();
      if (n) interact(n);
    }
  }

  // ---------- Clue on demand ----------
  function syncClueBtn() {}   // tombol clue sekarang digambar di dalam canvas
  function toggleClue() {
    showClue = !showClue;
  }

  // ---------- Input ----------
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) keys[k] = true;
    if (k === 'c' && !e.repeat) toggleClue();
    if ((k === 'p' || k === 'escape') && !e.repeat) togglePause();
    if (k === 'e' || k === ' ') { if (!e.repeat) onAction(); }
    if (state === 'choice' && choice && ['1', '2', '3', '4'].includes(k) && +k <= choice.options.length) pickChoice(+k - 1);
  });
  window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  canvas.addEventListener('click', e => {
    audioStart();
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * LOGW / r.width;
    const y = (e.clientY - r.top) * LOGH / r.height;
    const hit = UI.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (hit) { hit.fn(); return; }
    if (state === 'letter') closeLetter();
    else if (state === 'dialog') advance();
  });

  document.querySelectorAll('#pad button').forEach(b => {
    const k = b.dataset.k;
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (k === 'e') onAction();
      else keys[k] = true;
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev =>
      b.addEventListener(ev, () => { if (k !== 'e') keys[k] = false; }));
  });

  // ---------- Gambar ----------
  // Gedung dari asset Cozy Town (1x) digambar setelah lantai, agar tidak tertimpa tile di bawahnya
  // Baris paling bawah dari blok gedung, agar gambar gedung sejajar dengan dinding yang tidak bisa ditembus
  function blockBottom(xa, xb, ty) {
    const kind = grid[ty][xa];
    const last = x => { let e = ty; while (grid[e + 1] && grid[e + 1][x] === kind) e++; return e; };
    return (Math.max(last(xa), last(xb)) + 1) * TILE;
  }

  function drawBuildings(queue) {
    if (!ready('bakery') || !ready('cafe') || !ready('flower')) return;
    for (let ty = 0; ty < ROWS; ty++) {
      for (let tx = 0; tx < COLS; tx++) {
        const c = grid[ty][tx];
        const above = grid[ty - 1] ? grid[ty - 1][tx] : '';
        const px = tx * TILE, py = ty * TILE;
        if (c === '#' && above !== '#') {
          let s = tx;
          while (s > 0 && grid[ty][s - 1] === '#') s--;
          if ((tx - s) % 2 === 0) {
            const k = ((tx - s) / 2 + ty) % 2 ? 'flower' : 'bakery';
            const bot = blockBottom(tx, tx + 1, ty);
            queue.push({ y: bot, fn: () => ctx.drawImage(SPR[k], px, bot - 80) }); // 64x80, alas sejajar dengan dasar blok
          }
        }
        if (c === 'B' && above !== 'B' && grid[ty][tx - 1] !== 'B') {
          const bot = blockBottom(tx, tx + 1, ty);
          queue.push({ y: bot, fn: () => ctx.drawImage(SPR.cafe, px - 8, bot - 80) }); // 80x80, Balai RT memakai gambar kafe sebagai pengganti
        }
      }
    }
  }

  function drawTile(tx, ty, c) {
    const px = tx * TILE, py = ty * TILE;
    ctx.fillStyle = (tx + ty) % 2 ? '#4f7d4a' : '#558754';
    ctx.fillRect(px, py, TILE, TILE);
    if (c === 'p') {
      ctx.fillStyle = '#cfae72';
      ctx.fillRect(px, py, TILE, TILE);
    } else if (c === '#' && ready('bakery')) {
      // gambar gedung dipasang di drawBuildings
    } else if (c === '#') {
      ctx.fillStyle = ty === 1 ? '#5b3a2e' : '#8a5f4c';
      ctx.fillRect(px, py, TILE, TILE);
      if (ty >= 2 && tx % 3 === 1) {
        ctx.fillStyle = '#f3e3b5';
        ctx.fillRect(px + 10, py + 8, 12, 12);
      }
    } else if (c === 'T' && ready('tree')) {
      ctx.drawImage(SPR.tree, px, py - 16);
    } else if (c === 'T') {
      ctx.fillStyle = '#2e5a3a';
      ctx.beginPath(); ctx.arc(px + 16, py + 15, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3f7a4d';
      ctx.beginPath(); ctx.arc(px + 13, py + 11, 8, 0, Math.PI * 2); ctx.fill();
    } else if (c === 'b' && ready('bench')) {
      ctx.drawImage(SPR.bench, px, py + 8);
    } else if (c === 'b') {
      ctx.fillStyle = '#8b5e34';
      ctx.fillRect(px + 4, py + 12, 24, 8);
      ctx.fillRect(px + 7, py + 20, 3, 6);
      ctx.fillRect(px + 22, py + 20, 3, 6);
    } else if (c === 'm' && tx === 12 && ty === 8 && levelNo === 1) {
      // meja musyawarah digambar di drawMusyawarah() bersama kursinya
    } else if (c === 'm' && ready('table')) {
      ctx.drawImage(SPR.table, px, py, 32, 32);
    } else if (c === 'm') {
      ctx.fillStyle = '#b07a46';
      ctx.fillRect(px + 2, py + 8, 28, 16);
      ctx.fillStyle = '#d19a63';
      ctx.fillRect(px + 2, py + 8, 28, 4);
    } else if (c === 'B' && ready('cafe')) {
      // gambar Balai RT dipasang di drawBuildings
    } else if (c === 'B') {
      ctx.fillStyle = '#3d6b8c';
      ctx.fillRect(px + 1, py + 4, 30, 28);
      ctx.fillStyle = '#2b4f66';
      ctx.fillRect(px, py + 2, 32, 6);
      ctx.fillStyle = '#f3e3b5';
      ctx.fillRect(px + 13, py + 18, 6, 14);
    } else if (c === 'k') {
      ctx.fillStyle = '#6b7a5a';
      ctx.beginPath(); ctx.ellipse(px + 16, py + 20, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9a6b3e';
      ctx.beginPath(); ctx.arc(px + 11, py + 16, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(px + 21, py + 17, 3, 0, Math.PI * 2); ctx.fill();
    } else if ((tx * 7 + ty * 3) % 11 === 0) {
      ctx.fillStyle = '#e7d36a';
      ctx.beginPath(); ctx.arc(px + 16, py + 20, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  function label(text, px, py) {
    ctx.font = '13px "Pixelify Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    const w = ctx.measureText(text).width + 10;
    ctx.fillStyle = 'rgba(15,26,28,0.85)';
    ctx.fillRect(px - w / 2, py - 11, w, 16);
    ctx.fillStyle = '#e8efe9';
    ctx.fillText(text, px, py + 1);
  }

  function drawChar(x, y, color, name, ring, sp) {
    const px = x * TILE, py = y * TILE;
    if (ring) {
      ctx.strokeStyle = '#e3b04b';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py + 4, 20, 0, Math.PI * 2); ctx.stroke();
    }
    if (sp && ready(sp.k)) {
      // Sprite 16x24, kaki di baris 21, diperbesar 2x agar sebesar satu tile
      const i = Math.floor(performance.now() / (1000 / sp.fps)) % sp.frames;
      ctx.drawImage(SPR[sp.k], i * 16, sp.row * 24, 16, 24, px - 16, py - 36, 32, 48);
      label(name, px, py - 42);
      return;
    }
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(px, py + 6, 11, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath(); ctx.arc(px, py - 9, 8, 0, Math.PI * 2); ctx.fill();
    label(name, px, py - 26);
  }

  // Strip di bagian atas canvas: misi dan clue
  function drawHud() {
    // Misi dan clue ditampilkan di panel bawah, tepat di bawah teks utama (koordinat relatif)
    ctx.textAlign = 'left';
    ctx.font = '600 12px "Pixelify Sans", system-ui, sans-serif';
    ctx.fillStyle = '#5fb3a0';
    ctx.fillText('MISI', 16, 20);
    ctx.font = '15px "Pixelify Sans", system-ui, sans-serif';
    ctx.fillStyle = '#e8efe9';
    ctx.fillText(missionText(), 60, 20, LOGW - 76);
    if (showClue) {
      ctx.font = '600 11px "Pixelify Sans", system-ui, sans-serif';
      ctx.fillStyle = '#e3b04b';
      ctx.fillText('CLUE', 16, 42);
      ctx.font = '14px "Pixelify Sans", system-ui, sans-serif';
      ctx.fillStyle = '#e8efe9';
      wrapText(clueText(), LOGW - 90).slice(0, 2).forEach((l, i) => ctx.fillText(l, 60, 42 + i * 17));
    } else {
      ctx.font = '13px "Pixelify Sans", system-ui, sans-serif';
      ctx.fillStyle = '#9fb3ab';
      ctx.fillText('Clue disembunyikan. Tekan Tampilkan clue di bawah peta atau tombol C.', 16, 42);
    }
  }

  // Meja musyawarah: meja panjang dengan dua kursi (satu di atas, satu di bawah)
  function drawMusyawarah() {
    if (levelNo !== 1) return;
    const px = 12 * TILE, py = 8 * TILE;
    if (ready('mejaLong')) {
      // Skala 2x agar meja dan kursi terlihat sebesar karakter
      if (ready('kursiAtas')) ctx.drawImage(SPR.kursiAtas, px, py - 16, 32, 32);
      ctx.drawImage(SPR.mejaLong, px - 16, py + 8, 64, 32);
      if (ready('kursiBawah')) ctx.drawImage(SPR.kursiBawah, px, py + 32, 32, 32);
    } else if (ready('table')) {
      ctx.drawImage(SPR.table, px, py, 32, 32);
    } else {
      ctx.fillStyle = '#b07a46';
      ctx.fillRect(px + 2, py + 8, 28, 16);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, LOGW, LOGH);
    ctx.save();
    ctx.translate(0, HUD_H);
    ctx.imageSmoothingEnabled = false;
    for (let ty = 0; ty < ROWS; ty++)
      for (let tx = 0; tx < COLS; tx++) drawTile(tx, ty, grid[ty][tx]);
    drawPieces();
    drawMusyawarah();
    // Gedung dan karakter digambar berurutan menurut posisi kaki/alas, agar yang di belakang tertutup gedung
    const queue = [];
    drawBuildings(queue);
    const near = state === 'explore' ? nearest() : null;
    for (const n of npcs) {
      if (n.obj) {
        const px = n.x * TILE, py = n.y * TILE;
        if (near === n) {
          ctx.strokeStyle = '#e3b04b';
          ctx.lineWidth = 2;
          ctx.strokeRect(px - 16, py - 8, 32, 32);
        }
        if (n.name) label(n.name, px, py - 20);
      } else {
        queue.push({ y: n.y * TILE + 6, fn: () => {
          drawChar(n.x, n.y, n.color, n.name, near === n, { k: SHEET[n.id] || 'neighbor1', row: 0, frames: 4, fps: 4 });
          if (n.id === 'naya') drawTears(n);
        } });
      }
    }
    const walking = state === 'explore' && player.moving;
    const pd = DIRS[player.dir];
    queue.push({ y: player.y * TILE + 6, fn: () => drawChar(player.x, player.y, '#e3b04b', 'Arka', false,
      walking ? { k: 'player1', row: 4 + pd, frames: 6, fps: 10 } : { k: 'player1', row: pd, frames: 4, fps: 4 }) });
    queue.sort((a, b) => a.y - b.y);
    queue.forEach(q => q.fn());
    drawBubble();
    if (state === 'letter') drawLetter();
    if (state === 'end') drawResult();
    ctx.restore();
    drawPanel();
    if (state === 'menu' || state === 'help' || state === 'paused') drawMenu();
  }

  // ---------- Balon dialog di dalam peta ----------
  function speakerPos(name) {
    const id = name === 'Umpan balik' ? decisionTargetId : SPEAKER_NPC[name];
    return npcs.find(n => n.id === id) || player;
  }
  function wrapText(text, maxW) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (line && ctx.measureText(t).width > maxW) { lines.push(line); line = w; }
      else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  // ---------- Efek mesin tik untuk balon dialog ----------
  const TYPE_MS = 28;                 // jeda per huruf
  let typeKey = null, typeStart = 0;
  function revealCount(full) {
    if (full !== typeKey) { typeKey = full; typeStart = performance.now(); }
    return Math.floor((performance.now() - typeStart) / TYPE_MS);
  }
  function typingDone(full) { return revealCount(full) >= full.length; }
  function finishTyping(full) { typeKey = full; typeStart = performance.now() - (full.length + 1) * TYPE_MS; }

  function bubble(speaker, text) {
    const maxW = 250, pad = 10, lh = 17;
    ctx.font = '13px "Pixelify Sans", system-ui, sans-serif';
    const lines = wrapText(text, maxW);
    const w = Math.max(...lines.map(l => ctx.measureText(l).width), 60) + pad * 2;
    const h = (lines.length + 1) * lh + pad * 2 + 4;
    const target = speakerPos(speaker);
    const cx = target.x * TILE;
    const bottom = target.y * TILE - 44;
    const x = Math.min(Math.max(cx - w / 2, 8), LOGW - w - 8);
    const y = Math.max(52, bottom - h);   // tetap di bawah ikon hotbar dan tas di pojok atas
    drawFrame('uiPaper', x, y, w, h, 6);
    const tx = Math.min(Math.max(cx, x + 14), x + w - 14);
    ctx.fillStyle = '#f4ecd8';
    ctx.beginPath();
    ctx.moveTo(tx - 6, y + h);
    ctx.lineTo(cx, y + h + 8);
    ctx.lineTo(tx + 6, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.font = '600 12px "Pixelify Sans", system-ui, sans-serif';
    ctx.fillStyle = '#7a4a1e';
    ctx.fillText(speaker, x + pad, y + pad + 10);
    ctx.font = '13px "Pixelify Sans", system-ui, sans-serif';
    ctx.fillStyle = '#3b3026';
    // Huruf dimunculkan satu per satu; layout memakai teks penuh agar balon tidak bergeser
    let left = revealCount(text);
    lines.forEach((l, i) => {
      const show = l.slice(0, Math.max(0, left));
      left -= l.length + 1;
      if (show) ctx.fillText(show, x + pad, y + pad + lh * (i + 1) + 8);
    });
  }
  // ---------- Naya menangis & surat ----------
  function drawPaper(px, py) {
    const x = px - 8, y = py - 4;
    ctx.fillStyle = '#f4ecd8';
    ctx.fillRect(x, y, 16, 12);
    ctx.fillStyle = '#a89878';
    ctx.fillRect(x + 3, y + 4, 10, 1);
    ctx.fillRect(x + 3, y + 7, 8, 1);
  }
  function drawTears(n) {
    const px = n.x * TILE, py = n.y * TILE;
    const t = (Date.now() % 900) / 900;
    ctx.fillStyle = '#7fc4ff';
    [-4, 4].forEach(dx => {
      ctx.beginPath();
      ctx.arc(px + dx, py - 2 + t * 10, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  const LETTER = [
    'Untuk teman-teman dan Pak Bima,',
    'Maaf kalau aku terlihat keras kepala. Aku cuma takut teman-teman yang diam saat rapat merasa tidak pernah dianggap. Aku sendiri juga belum yakin suara terbanyak itu benar-benar adil.',
    'Aku menulis ini sambil duduk di dekat gedung sekolah, tempat kita dulu sering berdiskusi bersama. Aku kangen waktu semua orang masih mau saling mendengar.',
    'Naya'
  ];
  function openLetter() {
    state = 'letter';
    renderPanel();
  }
  function closeLetter() {
    if (state !== 'letter') return;
    state = 'explore';
    renderPanel();
  }
  function drawLetter() {
    // Surat di atas kertas, dengan bingkai kayu di luarnya dan margin yang cukup agar teks tidak di pinggir
    const maxW = 360;
    const items = [{ t: 'Surat dari Naya', f: '600 13px "Pixelify Sans", serif', h: 22 }];
    LETTER.forEach(p => {
      ctx.font = '12px "Pixelify Sans", serif';
      wrapText(p, maxW).forEach(line => items.push({ t: line, f: '12px "Pixelify Sans", serif', h: 18 }));
      items.push({ t: '', h: 8 });
    });
    const innerH = items.reduce((s, it) => s + it.h, 0);
    const w = 440, h = innerH + 40;
    const x = (LOGW - w) / 2, y0 = (MAP_H - h) / 2;
    rr(x + 4, y0 + 5, w + 24, h + 24, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fill();
    drawFrame('uiDark', x - 12, y0 - 12, w + 24, h + 24, 6);   // bingkai kayu
    drawFrame('uiPaper', x, y0, w, h, 5);                       // kertas surat
    ctx.textAlign = 'left';
    ctx.fillStyle = '#3b3026';
    let cy = y0 + 20;
    items.forEach(it => {
      if (it.t) {
        ctx.font = it.f || '12px "Pixelify Sans", serif';
        ctx.fillText(it.t, x + 40, cy + 13);
      }
      cy += it.h;
    });
    ctx.textAlign = 'center';
    ctx.font = '11px "Pixelify Sans", system-ui, sans-serif';
    ctx.fillStyle = '#7a6a55';
    ctx.fillText('Klik atau tekan E untuk menutup surat', LOGW / 2, y0 + h - 8);
  }

  function drawBubble() {
    if (state === 'dialog' && dlg) bubble(dlg.speaker, dlg.lines[dlg.i]);
    else if (state === 'choice' && choice) bubble(choice.speaker, choice.prompt);
  }

  // Ringkasan nilai di tengah peta saat level berakhir
  function drawResult() {
    const perfect = total() === 100;
    const w = 420, h = 170;
    const x = (LOGW - w) / 2, y = (MAP_H - h) / 2;
    const cx = LOGW / 2;
    drawFrame('uiDark', x, y, w, h, 6);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5fb3a0';
    ctx.font = '600 12px "Pixelify Sans", system-ui, sans-serif';
    ctx.fillText('RINGKASAN LEVEL ' + levelNo, cx, y + 34);
    ctx.fillStyle = perfect ? '#e3b04b' : '#e8efe9';
    ctx.font = '600 22px "Pixelify Sans", system-ui, sans-serif';
    ctx.fillText(perfect ? 'Sempurna!' : 'Kamu kurang tepat pada akhir game.', cx, y + 84);
    ctx.fillStyle = '#9fb3ab';
    ctx.font = '13px "Pixelify Sans", system-ui, sans-serif';
    const sub = levelNo < 3
      ? (perfect ? 'Level ' + (levelNo + 1) + ' sudah terbuka.' : 'Ulangi level ini untuk membuka Level ' + (levelNo + 1) + '.')
      : 'Terima kasih sudah memainkan demo ini.';
    ctx.fillText(sub, cx, y + 124);
  }

  // ---------- Suara (musik latar dan efek) ----------
  // Browser hanya memutar suara setelah pengguna menekan sesuatu, jadi musik dimulai saat interaksi pertama.
  const AUDIO_DIR = 'audio/';
  let musicVol = 0.25, sfxVol = 0.5;          // 0 sampai 1
  const VOL_STEPS = [0, 0.25, 0.5, 0.75, 1];  // langkah volume yang bisa dipilih di menu
  function nextStep(v) {
    const i = VOL_STEPS.findIndex(s => Math.abs(s - v) < 0.01);
    return VOL_STEPS[(i + 1) % VOL_STEPS.length];
  }
  const bgm = (() => {
    try { const a = new Audio(AUDIO_DIR + 'bgm.mp3'); a.loop = true; a.volume = 0.25; a.preload = 'auto'; return a; }
    catch (_) { return null; }
  })();
  const SFX = {};
  let stepT = 18;   // hitung mundur langkah kaki (sekitar 0,3 detik per langkah)
  ['complete', 'fail', 'correct', 'cursor', 'error', 'select', 'step'].forEach(k => {
    try { const a = new Audio(AUDIO_DIR + 'sfx-' + k + '.mp3'); a.preload = 'auto'; SFX[k] = a; } catch (_) {}
  });
  function playSfx(k) {
    if (sfxVol <= 0 || !SFX[k]) return;
    try { const a = SFX[k].cloneNode(); a.volume = sfxVol; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (_) {}
  }
  function audioStart() {
    if (musicVol <= 0 || !bgm || !bgm.paused) return;
    try { bgm.volume = musicVol; const p = bgm.play(); if (p && p.catch) p.catch(() => {}); } catch (_) {}
  }
  function audioApply() {
    if (!bgm) return;
    bgm.volume = musicVol;
    if (musicVol > 0) audioStart(); else bgm.pause();
  }

  // ---------- Joystick sentuh ----------
  const joy = { x: 0, y: 0 };   // arah -1..1 dari joystick
  (function setupJoy() {
    const base = document.getElementById('joy');
    const knob = document.getElementById('knob');
    if (!base || !knob) return;
    const R = 44;               // jarak maksimum knob dari pusat (px)
    let activeId = null;
    const move = e => {
      const r = base.getBoundingClientRect();
      let dx = e.clientX - (r.left + r.width / 2);
      let dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy);
      if (d > R) { dx = dx / d * R; dy = dy / d * R; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      const dead = d < 8;
      joy.x = dead ? 0 : dx / R;
      joy.y = dead ? 0 : dy / R;
    };
    const release = () => {
      activeId = null;
      joy.x = 0; joy.y = 0;
      knob.style.transform = '';
    };
    base.addEventListener('pointerdown', e => {
      activeId = e.pointerId;
      try { base.setPointerCapture(e.pointerId); } catch (_) {}
      move(e);
    });
    base.addEventListener('pointermove', e => { if (e.pointerId === activeId) move(e); });
    base.addEventListener('pointerup', e => { if (e.pointerId === activeId) release(); });
    base.addEventListener('pointercancel', release);
    base.addEventListener('lostpointercapture', release);
  })();

  // ---------- Slider volume (digambar di canvas) ----------
  let sliders = [];
  let dragSlider = null;
  function volSlider(label, value, x, y, w, onChange) {
    ctx.textAlign = 'left';
    ctx.font = '600 14px "Pixelify Sans", system-ui, sans-serif';
    ctx.fillStyle = '#e8efe9';
    ctx.fillText(label + ': ' + Math.round(value * 100) + '%', x, y);
    const ty = y + 16;
    rr(x, ty - 4, w, 8, 4);
    ctx.fillStyle = '#2c4549';
    ctx.fill();
    if (value > 0) { rr(x, ty - 4, Math.max(8, w * value), 8, 4); ctx.fillStyle = '#e3b04b'; ctx.fill(); }
    ctx.beginPath();
    ctx.arc(x + w * value, ty, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#f2c9a0';
    ctx.fill();
    sliders.push({ x, y: ty, w, set: onChange });
  }
  function canvasPoint(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * LOGW / r.width, y: (e.clientY - r.top) * LOGH / r.height };
  }
  function setSliderFromX(s, x) {
    const v = Math.min(1, Math.max(0, (x - s.x) / s.w));
    s.set(Math.round(v * 20) / 20);   // langkah 5 persen
  }
  canvas.addEventListener('pointerdown', e => {
    if (!(state === 'menu' || state === 'help' || state === 'paused')) return;
    const p = canvasPoint(e);
    const hit = sliders.find(s => p.x >= s.x - 14 && p.x <= s.x + s.w + 14 && p.y >= s.y - 16 && p.y <= s.y + 16);
    if (hit) { dragSlider = hit; setSliderFromX(hit, p.x); audioStart(); }
  });
  canvas.addEventListener('pointermove', e => {
    if (dragSlider) setSliderFromX(dragSlider, canvasPoint(e).x);
  });
  const endDrag = () => { dragSlider = null; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // Isi tas: sorot (mouse) atau ketuk (sentuhan) untuk melihat nama potongan
  const invSlotAt = e => {
    const p = canvasPoint(e);
    return invSlots.find(s => p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h) || null;
  };
  canvas.addEventListener('pointermove', e => {
    if (!showInv) { invHover = null; return; }
    const hit = invSlotAt(e);
    invHover = e.pointerType === 'mouse' && hit ? hit.i : null;
  });
  canvas.addEventListener('pointerleave', () => { invHover = null; });
  canvas.addEventListener('pointerdown', e => {
    if (!showInv) return;
    const hit = invSlotAt(e);
    invTap = hit ? (invTap === hit.i ? null : hit.i) : null;
  });

  // ---------- Menu awal ----------
  // Progres disimpan di browser ini saja (localStorage). Jika tidak tersedia, game tetap berjalan tanpa simpan.
  const SAVE_KEY = 'pancasila-progres-v1';
  function loadProgress() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (d && d.maxLevel >= 1 && d.maxLevel <= 3) return { maxLevel: d.maxLevel };
    } catch (_) {}
    return { maxLevel: 1 };
  }
  let progress = loadProgress();   // level tertinggi yang sudah terbuka
  function saveProgress() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (_) {}
  }
  function resetProgress() {
    progress = { maxLevel: 1 };
    try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
  }

  function startGame() { setLevel(progress.maxLevel); }

  function menuButton(x, y, w, h, label, fn, primary) {
    drawFrame('uiDark', x, y, w, h, 5);
    ctx.fillStyle = primary ? '#ffd98a' : '#e8efe9';
    ctx.font = '600 15px "Pixelify Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + h / 2 + 5);
    UI.push({ x, y, w, h, fn });
  }

  function drawMenu() {
    UI.length = 0;
    sliders.length = 0;
    const W = LOGW, H = LOGH, cx = W / 2;
    ctx.fillStyle = state === 'paused' ? 'rgba(15,26,28,0.82)' : 'rgba(15,26,28,0.94)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    if (state === 'paused') {
      ctx.fillStyle = '#e3b04b';
      ctx.font = '600 30px "Pixelify Sans", system-ui, sans-serif';
      ctx.fillText('Jeda', cx, 250);
      ctx.fillStyle = '#9fb3ab';
      ctx.font = '14px "Pixelify Sans", system-ui, sans-serif';
      ctx.fillText('Permainan tertahan. Tekan P atau Esc untuk melanjutkan.', cx, 282);
      let py = 320;
      const pbtn = (label, fn, primary) => { menuButton(cx - 130, py, 260, 40, label, fn, primary); py += 52; };
      pbtn('Lanjutkan', togglePause, true);
      pbtn('Kembali ke Menu', () => { state = 'menu'; }, false);
      volSlider('Musik', musicVol, cx - 130, py + 18, 260, v => { musicVol = v; audioApply(); });
      volSlider('Efek', sfxVol, cx - 130, py + 72, 260, v => { sfxVol = v; });
    } else if (state === 'menu') {
      ctx.fillStyle = '#5fb3a0';
      ctx.font = '600 13px "Pixelify Sans", system-ui, sans-serif';
      ctx.fillText('DEMO GAME PEMBELAJARAN', cx, 150);
      ctx.fillStyle = '#e3b04b';
      ctx.font = '600 40px "Pixelify Sans", system-ui, sans-serif';
      ctx.fillText('Pancasila', cx, 200);
      ctx.fillStyle = '#e8efe9';
      ctx.font = '600 22px "Pixelify Sans", system-ui, sans-serif';
      ctx.fillText('The Living Values', cx, 236);
      ctx.fillStyle = '#9fb3ab';
      ctx.font = '14px "Pixelify Sans", system-ui, sans-serif';
      ctx.fillText('Bantu warga Kota Harmoni mengambil keputusan yang adil dan bijak.', cx, 272);
      ctx.fillText('Tiga level: Suara Demokrasi, Solidaritas Sosial, Keadilan Bersama.', cx, 294);
      let by = 340;
      const btn = (label, fn, primary) => { menuButton(cx - 130, by, 260, 40, label, fn, primary); by += 52; };
      if (progress.maxLevel > 1) {
        btn('Lanjutkan Level ' + progress.maxLevel, () => setLevel(progress.maxLevel), true);
        btn('Mulai dari Level 1', () => setLevel(1), false);
      } else {
        btn('Mulai Permainan', () => setLevel(1), true);
      }
      btn('Cara Bermain', () => { state = 'help'; }, false);
      if (progress.maxLevel > 1) btn('Hapus Progres', resetProgress, false);
      volSlider('Musik', musicVol, cx - 130, by + 26, 260, v => { musicVol = v; audioApply(); });
      volSlider('Efek', sfxVol, cx - 130, by + 80, 260, v => { sfxVol = v; });
    } else {
      ctx.fillStyle = '#e3b04b';
      ctx.font = '600 26px "Pixelify Sans", system-ui, sans-serif';
      ctx.fillText('Cara Bermain', cx, 110);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#e8efe9';
      ctx.font = '14px "Pixelify Sans", system-ui, sans-serif';
      const lines = [
        'Jelajahi kota dan bicara dengan tokoh yang ada di peta.',
        'Dengarkan pendapat warga, lalu pilih keputusan yang paling adil.',
        'Jawab kuis dan refleksi di akhir. Level berikutnya terbuka jika kamu menjawab dengan sempurna.',
        '',
        'Di komputer: WASD atau panah untuk bergerak, E atau Spasi untuk bicara, angka 1 sampai 4 untuk memilih, C untuk clue.',
        'Di ponsel: joystick untuk bergerak dan tombol Pilih di bawah peta. Ketuk peta atau teks untuk melanjutkan dialog.'
      ];
      let y = 150;
      lines.forEach(l => {
        if (!l) { y += 10; return; }
        wrapText(l, W - 80).forEach(t => { ctx.fillText(t, 40, y); y += 21; });
      });
      ctx.textAlign = 'center';
      menuButton(cx - 130, y + 24, 260, 46, 'Kembali', () => { state = 'menu'; }, false);
    }
  }

  function frame() {
    if (state === 'explore') {
      const kx = ((keys.d || keys.arrowright) ? 1 : 0) - ((keys.a || keys.arrowleft) ? 1 : 0);
      const ky = ((keys.s || keys.arrowdown) ? 1 : 0) - ((keys.w || keys.arrowup) ? 1 : 0);
      // Saat duduk, gerakan (tombol arah atau joystick) langsung membuat pemain berdiri
      if (player.seated && (kx || ky || Math.hypot(joy.x, joy.y) > 0.25)) { player.seated = false; player.y = 7.5; }
      const dx = player.seated ? 0 : kx + joy.x;
      const dy = player.seated ? 0 : ky + joy.y;
      player.moving = !!(dx || dy);
      if (player.moving) { if (++stepT >= 18) { playSfx('step'); stepT = 0; } }
      else stepT = 18;
      if (dx || dy) {
        player.dir = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        // Keyboard: kecepatan tetap. Joystick: makin jauh didorong makin cepat, dengan batas yang lebih pelan.
        let mx = 0, my = 0;
        if (kx || ky) { const kl = Math.hypot(kx, ky); mx += kx / kl * 0.09; my += ky / kl * 0.09; }
        const jm = Math.min(1, Math.hypot(joy.x, joy.y));
        if (jm > 0) { const js = 0.065 * Math.pow(jm, 1.2) / jm; mx += joy.x * js; my += joy.y * js; }
        if (!blocked(player.x + mx, player.y)) player.x += mx;
        if (!blocked(player.x, player.y + my)) player.y += my;
      }
      checkPieces();
      const n = nearest();
      if (n !== lastNear) { lastNear = n; renderPanel(); }
    }
    draw();
    requestAnimationFrame(frame);
  }

  setLevel(1);
  state = 'menu';
  requestAnimationFrame(frame);
})();
