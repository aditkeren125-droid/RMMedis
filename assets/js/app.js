// ══════════════════════════════════════════════════════════════
// APP.JS — ERM Medis (dikonversi dari Index.html, logika tidak diubah)
// ══════════════════════════════════════════════════════════════

let allPasien      = [];
let currentUser    = null;
let currentPasien  = null;
let activeTab      = "pengkajian";
let pasienPulangSet = new Set();
let dashTab        = "aktif";

// ══════════════════════════════════════════════════════════════
// LOGIN / LOGOUT
// ══════════════════════════════════════════════════════════════
function doLogin() {
  const u = document.getElementById("username").value.trim();
  const p = document.getElementById("password").value.trim();
  if (!u || !p) return;

  const btn = document.getElementById("btnLogin");
  const err = document.getElementById("loginErr");
  btn.textContent = "Memuat...";
  btn.disabled    = true;
  err.style.display = "none";

  google.script.run
    .withSuccessHandler(function(res) {
      if (res.success) {
        currentUser = res;
        show("pageDash");
        hide("pageLogin");
        document.getElementById("namaUser").textContent  = res.nama;
        document.getElementById("badgeRole").textContent = res.role;
        muatDashboard();
      } else {
        err.style.display = "block";
        btn.textContent = "MASUK";
        btn.disabled    = false;
      }
    })
    .withFailureHandler(function() {
      err.style.display = "block";
      err.textContent   = "❌ Gagal terhubung ke server, coba lagi.";
      btn.textContent   = "MASUK";
      btn.disabled      = false;
    })
    .loginUser(u, p);
}

function doLogout() {
  google.script.run.logoutUser();
  currentUser   = null;
  currentPasien = null;
  allPasien     = [];
  pasienPulangSet = new Set();
  dashTab       = "aktif";

  show("pageLogin");
  hide("pageDash");
  hide("pageDetail");

  document.getElementById("username").value      = "";
  document.getElementById("password").value      = "";
  document.getElementById("loginErr").style.display = "none";
  document.getElementById("btnLogin").textContent   = "MASUK";
  document.getElementById("btnLogin").disabled      = false;
}

// ══════════════════════════════════════════════════════════════
// DASHBOARD — muat data
// ══════════════════════════════════════════════════════════════
function muatDashboard() {
  show("loadingMsg");
  hide("tblWrap");
  hide("operanSection");

  google.script.run
    .withSuccessHandler(function(res) {
      if (!res.success && !res.pasien) {
        _tampilkanErrorMuat(res.message || "Gagal memuat data");
        return;
      }
      allPasien       = res.pasien     || [];
      pasienPulangSet = new Set(res.noRMPulang || []);
      renderStats(allPasien);
      switchDashTab("aktif");
      hide("loadingMsg");
    })
    .withFailureHandler(function(err) {
      _tampilkanErrorMuat(err.message || err);
    })
    .getDashboardData();
}

function _tampilkanErrorMuat(msg) {
  hide("tblWrap");
  hide("operanSection");
  const el = document.getElementById("loadingMsg");
  el.innerHTML =
    '<div style="color:#c62828;padding:20px">❌ Gagal memuat data:<br><b>' + msg + '</b>' +
    '<br><br><button onclick="muatDashboard()" class="btn-primary">🔄 Coba lagi</button></div>';
  show("loadingMsg");
}

// ══════════════════════════════════════════════════════════════
// SWITCH TAB DASHBOARD
// ══════════════════════════════════════════════════════════════
function switchDashTab(tab) {
  dashTab = tab;

  const btnAktif  = document.getElementById("tabAktif");
  const btnPulang = document.getElementById("tabPulang");
  const btnOperan = document.getElementById("tabOperan");
  const judul     = document.getElementById("judulTabel");

  [btnAktif, btnPulang, btnOperan].forEach(function(b) {
    b.style.background = "#1e1e2e";
    b.style.color      = "#888";
  });

  hide("loadingMsg");
  hide("tblWrap");
  hide("operanSection");

  document.getElementById("searchInput").style.display      = "";
  document.getElementById("btnTambahPasien").style.display  = "";
  document.getElementById("btnExportExcel").style.display   = "";
  document.getElementById("searchInput").value              = "";

  if (tab === "aktif") {
    btnAktif.style.background = "#1a73e8";
    btnAktif.style.color      = "white";
    judul.textContent = "📋 Daftar Pasien Aktif";
    show("tblWrap");
    renderTabel(allPasien.filter(function(p) {
      return !pasienPulangSet.has(p.NoRM);
    }));

  } else if (tab === "pulang") {
    btnPulang.style.background = "#9c27b0";
    btnPulang.style.color      = "white";
    judul.textContent = "🏠 Daftar Pasien Pulang";
    show("tblWrap");
    renderTabel(allPasien.filter(function(p) {
      return pasienPulangSet.has(p.NoRM);
    }));

  } else if (tab === "operan") {
    btnOperan.style.background = "#00897b";
    btnOperan.style.color      = "white";
    judul.textContent = "🔄 Operan Jaga";
    document.getElementById("searchInput").style.display     = "none";
    document.getElementById("btnTambahPasien").style.display = "none";
    document.getElementById("btnExportExcel").style.display  = "none";
    show("operanSection");
    renderOperanDashboard();
  }
}

// ══════════════════════════════════════════════════════════════
// EXPORT KE EXCEL
// ══════════════════════════════════════════════════════════════
function exportPasienExcel() {
  var status = (dashTab === "aktif" || dashTab === "pulang") ? dashTab : "semua";
  window.location.href = "export.php?type=pasien&status=" + encodeURIComponent(status);
}

function exportRekamMedis() {
  if (!currentPasien || !currentPasien.NoRM) return;
  window.location.href = "export.php?type=rekam_medis&noRM=" + encodeURIComponent(currentPasien.NoRM);
}

// ══════════════════════════════════════════════════════════════
// RENDER STATS
// ══════════════════════════════════════════════════════════════
function renderStats(data) {
  const aktif  = data.filter(function(p) { return !pasienPulangSet.has(p.NoRM); }).length;
  const pulang = pasienPulangSet.size;
  const umum   = data.filter(function(p) { return p.Penjamin === "Umum"; }).length;

  var stats = [
    { icon:"👥", num:data.length, label:"Total Pasien",  color:"#1a73e8", tab:null   },
    { icon:"🏥", num:aktif,       label:"Pasien Aktif",  color:"#34a853", tab:"aktif"},
    { icon:"👤", num:umum,        label:"Pasien Umum",   color:"#fbbc04", tab:null   },
    { icon:"🏠", num:pulang,      label:"Pasien Pulang", color:"#9c27b0", tab:"pulang"},
  ];

  document.getElementById("statsRow").innerHTML = stats.map(function(s) {
    return '<div class="stat-card" style="border-left:5px solid ' + s.color + ';' +
      (s.tab ? 'cursor:pointer' : '') + '"' +
      (s.tab ? ' onclick="switchDashTab(\'' + s.tab + '\')"' : '') + '>' +
      '<span style="font-size:28px">' + s.icon + '</span>' +
      '<div><div class="stat-num">' + s.num + '</div>' +
      '<div class="stat-lbl">' + s.label +
      (s.tab ? ' <span style="font-size:10px;opacity:.6">↗</span>' : '') +
      '</div></div></div>';
  }).join("");
}

// ══════════════════════════════════════════════════════════════
// RENDER TABEL PASIEN
// ══════════════════════════════════════════════════════════════
function renderTabel(data) {
  const body  = document.getElementById("tblBody");
  const empty = document.getElementById("emptyMsg");
  if (!data.length) {
    body.innerHTML      = "";
    empty.style.display = "block";
    return;
  }
  empty.style.display = "none";
  body.innerHTML = data.map(function(p) {
    var noBedHtml = (p.NoBed !== undefined && p.NoBed !== null &&
      String(p.NoBed).trim() !== "" && String(p.NoBed).trim() !== "0")
      ? '<span style="background:#e8f0fe;color:#1a73e8;padding:2px 8px;border-radius:6px;font-size:12px;font-weight:600">🛏 ' + p.NoBed + '</span>'
      : '<span style="color:#bbb;font-size:12px">—</span>';

    var genderHtml = p.Gender === "Perempuan"
      ? '<span style="color:#e91e63">♀ Perempuan</span>'
      : '<span style="color:#1a73e8">♂ Laki-laki</span>';

    var penjaminClass = p.Penjamin === "BPJS" ? "bpjs"
      : p.Penjamin === "Asuransi" ? "asur" : "umum";

    return '<tr onmouseenter="this.style.background=\'#f8fbff\'" ' +
      'onmouseleave="this.style.background=\'white\'">' +
      '<td><span class="rm-badge">' + p.NoRM + '</span></td>' +
      '<td><b>' + p.Nama + '</b></td>' +
      '<td>' + genderHtml + '</td>' +
      '<td>' + p.Umur + ' thn</td>' +
      '<td>' + noBedHtml + '</td>' +
      '<td><span class="pjm-badge ' + penjaminClass + '">' + p.Penjamin + '</span></td>' +
      '<td style="font-size:12px;color:#555;max-width:180px;overflow:hidden;' +
        'text-overflow:ellipsis;white-space:nowrap" title="' + (p.Alamat || '-') + '">' +
        (p.Alamat || '<span style="color:#bbb">—</span>') + '</td>' +
      '<td>' + p.TglDaftar + '</td>' +
      '<td><button onclick=\'bukaPasien(' + JSON.stringify(p) + ')\' ' +
        'class="btn-buka">📂 Buka</button></td>' +
      '</tr>';
  }).join("");
}

function filterPasien(kw) {
  kw = kw.toLowerCase();
  var base = dashTab === "aktif"
    ? allPasien.filter(function(p) { return !pasienPulangSet.has(p.NoRM); })
    : allPasien.filter(function(p) { return  pasienPulangSet.has(p.NoRM); });
  renderTabel(base.filter(function(p) {
    return p.Nama.toLowerCase().includes(kw) || p.NoRM.toLowerCase().includes(kw);
  }));
}

// ══════════════════════════════════════════════════════════════
// MODAL PASIEN BARU
// ══════════════════════════════════════════════════════════════
function showModalPasienBaru() {
  document.getElementById("modalPasien").style.display = "flex";
}

function tutupModal() {
  document.getElementById("modalPasien").style.display = "none";
  ["pb_noRM","pb_nama","pb_tglLahir","pb_umur","pb_noBed","pb_alamat","pb_noHP"].forEach(
    function(id) { document.getElementById(id).value = ""; }
  );
  document.getElementById("pb_gender").selectedIndex  = 0;
  document.getElementById("pb_penjamin").selectedIndex = 0;
}

function hitungUmurPB() {
  var tgl = document.getElementById("pb_tglLahir").value;
  if (!tgl) return;
  var umur = new Date().getFullYear() - new Date(tgl).getFullYear();
  document.getElementById("pb_umur").value = umur + " tahun";
}

function simpanPasienBaru() {
  var tglLahir = document.getElementById("pb_tglLahir").value;
  var data = {
    noRM:     document.getElementById("pb_noRM").value.trim().toUpperCase(),
    nama:     document.getElementById("pb_nama").value.trim(),
    gender:   document.getElementById("pb_gender").value,
    tglLahir: tglLahir,
    umur:     tglLahir ? new Date().getFullYear() - new Date(tglLahir).getFullYear() : 0,
    noBed:    document.getElementById("pb_noBed").value.trim(),
    alamat:   document.getElementById("pb_alamat").value.trim(),
    noHP:     document.getElementById("pb_noHP").value.trim(),
    penjamin: document.getElementById("pb_penjamin").value,
  };

  if (!data.noRM)     return alert("⚠️ No. RM wajib diisi!");
  if (!data.nama)     return alert("⚠️ Nama Lengkap wajib diisi!");
  if (!data.tglLahir) return alert("⚠️ Tanggal Lahir wajib diisi!");

  google.script.run
    .withSuccessHandler(function(res) {
      if (!res.success) {
        alert("⚠️ " + (res.message || "Gagal menyimpan pasien"));
        return;
      }
      tutupModal();
      var alertEl = document.getElementById("alertSaved");
      alertEl.style.display = "block";
      alertEl.textContent   = "✅ Pasien baru berhasil ditambahkan! No.RM: " + res.noRM;
      setTimeout(function() { alertEl.style.display = "none"; }, 3000);
      muatDashboard();
    })
    .withFailureHandler(function(err) {
      alert("❌ Gagal: " + (err.message || err));
    })
    .simpanPasienBaru(data);
}

// ══════════════════════════════════════════════════════════════
// DETAIL PASIEN
// ══════════════════════════════════════════════════════════════
function bukaPasien(p) {
  currentPasien = p;
  hide("pageDash");
  show("pageDetail");
  document.getElementById("namaUser2").textContent  = currentUser.nama;
  document.getElementById("badgeRole2").textContent = currentUser.role;
  renderPasienHero(p);
  renderTabBar();
  bukaTab("pengkajian");
}

function kembaliDash() {
  hide("pageDetail");
  show("pageDash");
  currentPasien = null;
}

function renderPasienHero(p) {
  document.getElementById("pasienHero").innerHTML =
    '<div class="hero-avatar">' + (p.Gender === "Perempuan" ? "👩" : "👨") + '</div>' +
    '<div>' +
    '<h2>' + p.Nama + '</h2>' +
    '<p>' + p.Gender + ' &bull; ' + p.Umur + ' tahun &bull; Lahir: ' + p.TglLahir + '</p>' +
    '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">' +
    '<span class="hero-badge">' + p.NoRM + '</span>' +
    '<span class="hero-badge">' + p.Penjamin + '</span>' +
    (p.NoBed ? '<span class="hero-badge" style="background:#e8f0fe;color:#1a73e8">🛏 Bed ' + p.NoBed + '</span>' : '') +
    '</div></div>';
}

var TABS = [
  { id:"pengkajian",   label:"📋 Pengkajian Awal RI" },
  { id:"implementasi", label:"🩺 Implementasi"        },
  { id:"cppt",         label:"📝 CPPT"                },
  { id:"discharge",    label:"🏠 Discharge Planning"  },
  { id:"riwayat",      label:"🕐 Riwayat"             },
];

function renderTabBar() {
  document.getElementById("tabBar").innerHTML = TABS.map(function(t) {
    return '<button id="tab_' + t.id + '" onclick="bukaTab(\'' + t.id + '\')" ' +
      'class="tab-btn">' + t.label + '</button>';
  }).join("");
}

function bukaTab(id) {
  activeTab = id;
  TABS.forEach(function(t) {
    var btn = document.getElementById("tab_" + t.id);
    if (btn) btn.className = "tab-btn" + (t.id === id ? " active" : "");
  });

  var content = document.getElementById("tabContent");
  content.innerHTML = "";

  if      (id === "pengkajian")   renderPengkajian(content);
  else if (id === "implementasi") renderImplementasi(content);
  else if (id === "cppt")         renderCPPT(content);
  else if (id === "discharge")    renderDischarge(content);
  else if (id === "riwayat")      renderRiwayat(content);
}

// ══════════════════════════════════════════════════════════════
// UTILS
// ══════════════════════════════════════════════════════════════
function v(id)        { return (document.getElementById(id) && document.getElementById(id).value) || ""; }
function show(id)     { document.getElementById(id).style.display = "block"; }
function hide(id)     { document.getElementById(id).style.display = "none"; }
function showFlex(id) { document.getElementById(id).style.display = "flex"; }

function toast(msg) {
  var t = document.createElement("div");
  t.className   = "toast";
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(function() { if (t.parentNode) t.parentNode.removeChild(t); }, 3000);
}
