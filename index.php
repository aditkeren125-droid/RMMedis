<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ERM Medis</title>
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>

<!-- ========== LOGIN ========== -->
<div id="pageLogin">
  <div class="login-card">
    <div style="font-size:52px;margin-bottom:8px">🏥</div>
    <h2>ERM Medis</h2>
    <p class="sub">Electronic Record Management</p>
    <div class="input-wrap">
      <span>👤</span>
      <input id="username" type="text" placeholder="Username"
        onkeydown="if(event.key==='Enter')doLogin()">
    </div>
    <div class="input-wrap">
      <span>🔒</span>
      <input id="password" type="password" placeholder="Password"
        onkeydown="if(event.key==='Enter')doLogin()">
    </div>
    <p id="loginErr" class="err" style="display:none">❌ Username atau password salah!</p>
    <button id="btnLogin" onclick="doLogin()">MASUK</button>
    <div class="hint">
      <b>Akun demo (jalankan install.php dulu):</b><br>
      admin / admin123 &nbsp;|&nbsp; dokter1 / dokter123 &nbsp;|&nbsp; perawat1 / perawat123
    </div>
  </div>
</div>

<!-- ========== DASHBOARD ========== -->
<div id="pageDash" style="display:none">
  <nav class="navbar">
    <div class="nav-l">
      <span style="font-size:22px">🏥</span>
      <span class="nav-title">ERM Medis</span>
    </div>
    <div class="nav-r">
      <span id="namaUser"></span>
      <span id="badgeRole" class="badge"></span>
      <button onclick="doLogout()" class="btn-logout">⬅ Keluar</button>
    </div>
  </nav>

  <div class="main">
    <div id="alertSaved" class="alert-saved" style="display:none">
      ✅ Pasien baru berhasil ditambahkan!
    </div>

    <div class="stats-row" id="statsRow"></div>

    <div style="display:flex;gap:0;margin-bottom:0;border-radius:10px 10px 0 0;
                overflow:hidden;width:fit-content;border:1.5px solid #2a2a3a">
      <button id="tabAktif" onclick="switchDashTab('aktif')"
        style="padding:9px 28px;font-size:13px;font-weight:700;border:none;cursor:pointer;
               background:#1a73e8;color:white;font-family:inherit;letter-spacing:.5px">
        🏥 Pasien Aktif
      </button>
      <button id="tabPulang" onclick="switchDashTab('pulang')"
        style="padding:9px 28px;font-size:13px;font-weight:700;border:none;cursor:pointer;
               background:#1e1e2e;color:#888;font-family:inherit;letter-spacing:.5px">
        🏠 Pasien Pulang
      </button>
      <button id="tabOperan" onclick="switchDashTab('operan')"
        style="padding:9px 28px;font-size:13px;font-weight:700;border:none;cursor:pointer;
               background:#1e1e2e;color:#888;font-family:inherit;letter-spacing:.5px">
        🔄 Operan Jaga
      </button>
    </div>

    <div class="card" style="border-radius:0 12px 12px 12px">
      <div class="card-header">
        <h3 id="judulTabel">📋 Daftar Pasien Aktif</h3>
        <div style="display:flex;gap:10px">
          <input id="searchInput" placeholder="🔍 Cari nama / No. RM..."
            oninput="filterPasien(this.value)" class="search-inp">
          <button id="btnExportExcel" onclick="exportPasienExcel()" class="btn-sec">
            📥 Export Excel
          </button>
          <button id="btnTambahPasien" onclick="showModalPasienBaru()" class="btn-green">
            ➕ Pasien Baru
          </button>
        </div>
      </div>

      <div id="loadingMsg" class="loading">⏳ Memuat data...</div>

      <div id="operanSection" style="display:none;padding:20px"></div>

      <div id="tblWrap" style="display:none">
        <table class="tbl">
          <thead><tr>
            <th>No. RM</th><th>Nama Pasien</th><th>Gender</th>
            <th>Umur</th><th>No. Bed</th><th>Penjamin</th>
            <th>Alamat</th><th>Tgl Daftar</th><th>Aksi</th>
          </tr></thead>
          <tbody id="tblBody"></tbody>
        </table>
        <div id="emptyMsg" class="empty" style="display:none">🔍 Data tidak ditemukan</div>
      </div>
    </div>

  </div>
</div>

<!-- ========== DETAIL PASIEN ========== -->
<div id="pageDetail" style="display:none">
  <nav class="navbar">
    <div class="nav-l">
      <span style="font-size:22px">🏥</span>
      <span class="nav-title">ERM Medis</span>
      <span class="nav-sub">/ Detail Pasien</span>
    </div>
    <div class="nav-r">
      <span id="namaUser2"></span>
      <span id="badgeRole2" class="badge"></span>
      <button onclick="doLogout()" class="btn-logout">⬅ Keluar</button>
    </div>
  </nav>
  <div class="main">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
      <button onclick="kembaliDash()" class="btn-back" style="margin:18px 0 12px">← Kembali</button>
      <button onclick="exportRekamMedis()" class="btn-green" style="height:fit-content">
        📥 Export Rekam Medis (Excel)
      </button>
    </div>
    <div class="pasien-hero" id="pasienHero"></div>
    <div class="tab-bar" id="tabBar"></div>
    <div class="card" id="tabContent" style="border-radius:0 0 12px 12px"></div>
  </div>
</div>

<!-- ========== MODAL PASIEN BARU ========== -->
<div id="modalPasien" class="modal-overlay" style="display:none">
  <div class="modal-box">
    <div class="modal-hdr">
      <h3>➕ Daftar Pasien Baru</h3>
      <button onclick="tutupModal()" class="btn-close">✕</button>
    </div>
    <label>No. RM *</label>
    <input id="pb_noRM" type="text" class="finp"
      placeholder="Contoh: RM-000123" style="text-transform:uppercase">
    <label>Nama Lengkap *</label>
    <input id="pb_nama" type="text" class="finp">
    <label>Tanggal Lahir *</label>
    <input id="pb_tglLahir" type="date" class="finp" onchange="hitungUmurPB()">
    <label>Umur (otomatis)</label>
    <input id="pb_umur" type="text" class="finp" readonly style="background:#f5f5f5">
    <label>Gender</label>
    <select id="pb_gender" class="finp">
      <option>Perempuan</option><option>Laki-laki</option>
    </select>
    <label>No. Bed</label>
    <input id="pb_noBed" type="text" class="finp" placeholder="Contoh: A-12">
    <label>Alamat</label>
    <input id="pb_alamat" type="text" class="finp">
    <label>No. HP</label>
    <input id="pb_noHP" type="text" class="finp">
    <label>Penjamin</label>
    <select id="pb_penjamin" class="finp">
      <option>BPJS</option><option>Umum</option><option>Asuransi</option>
    </select>
    <div style="display:flex;gap:10px;margin-top:16px">
      <button onclick="simpanPasienBaru()" class="btn-primary" style="flex:1">
        💾 Simpan
      </button>
      <button onclick="tutupModal()" class="btn-sec" style="flex:1">Batal</button>
    </div>
  </div>
</div>

<!-- ========== JS ========== -->
<script src="assets/js/grun.js"></script>
<script src="assets/js/form.js"></script>
<script src="assets/js/app.js"></script>
<script>
  // Jika sesi login server masih aktif, langsung tampilkan dashboard
  (function () {
    google.script.run
      .withSuccessHandler(function (res) {
        if (res && res.success) {
          currentUser = res;
          show("pageDash");
          hide("pageLogin");
          document.getElementById("namaUser").textContent  = res.nama;
          document.getElementById("badgeRole").textContent = res.role;
          muatDashboard();
        }
      })
      .withFailureHandler(function () {})
      .cekSesi();
  })();
</script>
</body>
</html>
