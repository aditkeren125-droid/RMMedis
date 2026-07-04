// ══════════════════════════════════════════════════════════════════
// FORM.JS — ERM Medis (dikonversi dari Form.html, logika tidak diubah)
// Berjalan di atas api.php (PHP/MySQL) via shim grun.js
// ══════════════════════════════════════════════════════════════════

// ────────────────────────────────────────────────────────────────
// HELPER RENDER
// ────────────────────────────────────────────────────────────────
function inp(id, placeholder, type) {
  type = type || "text";
  return '<input id="' + id + '" type="' + type + '" placeholder="' + (placeholder || '') + '" class="finp">';
}
function sel(id, opts) {
  return '<select id="' + id + '" class="finp">' + opts.map(function(o) { return '<option>' + o + '</option>'; }).join('') + '</select>';
}
function txt(id, rows, placeholder) {
  return '<textarea id="' + id + '" rows="' + (rows || 3) + '" placeholder="' + (placeholder || '') + '" class="finp"></textarea>';
}
function row(label, content) {
  return '<div class="form-row"><label>' + label + '</label><div class="form-val">' + content + '</div></div>';
}
function sec(title, color) {
  color = color || "#2563eb";
  return '<div class="sec-title" style="border-left:4px solid ' + color + ';color:' + color + ';background:' + color + '11">' + title + '</div>';
}
function radioG(name, opts, def) {
  return opts.map(function(o) {
    return '<label class="radio-lbl"><input type="radio" name="' + name + '" value="' + o + '" ' + (o === def ? 'checked' : '') + '>' + o + '</label>';
  }).join('');
}
function checkG(opts) {
  return opts.map(function(o) {
    return '<label class="chk-lbl"><input type="checkbox" value="' + o + '">' + o + '</label>';
  }).join('');
}
function getRadio(name) {
  var el = document.querySelector('input[name="' + name + '"]:checked');
  return el ? el.value : "";
}
function vv(id) { return (document.getElementById(id) && document.getElementById(id).value) || ""; }

// ────────────────────────────────────────────────────────────────
// TAB 1 — PENGKAJIAN AWAL RAWAT INAP
// ────────────────────────────────────────────────────────────────
function renderPengkajian(el) {
  el.innerHTML =
  '<div style="padding:20px">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
      '<h3 style="color:#2563eb;margin:0;font-size:16px">📋 Pengkajian Awal Rawat Inap</h3>' +
    '</div>' +
    '<p style="font-size:12px;color:#888;margin:0 0 10px">Pasien: <b>' + currentPasien.Nama + '</b> | ' + currentPasien.NoRM + '</p>' +
    '<hr>' +

    sec("1. Identitas Masuk") +
    '<div class="grid2">' +
      row("Tanggal Masuk", inp("tglMasuk","","date")) +
      row("Jam Masuk",     inp("jamMasuk","","time")) +
      row("Ruangan",       inp("ruangan","Nama bangsal")) +
      row("No. Bed",       inp("noBed","")) +
      row("Kelas",         sel("kelas",["VIP","Kelas 1","Kelas 2","Kelas 3"])) +
      row("Cara Masuk",    sel("caraMasuk",["IGD","Poli","Rujukan","Langsung"])) +
      row("Dokter DPJP",   inp("dpjp","Nama dokter DPJP")) +
      row("Perawat PJ",    inp("perawat","Nama perawat")) +
    '</div>' +

    sec("2. Anamnesis") +
    row("Cara Anamnesis", '<div class="radio-wrap">' + radioG("anamnesis",["Autoanamnesis","Alloanamnesis","Keduanya"],"Autoanamnesis") + '</div>') +
    row("Keluhan Utama",    txt("keluhan",2,"Keluhan utama pasien...")) +
    row("Riwayat Penyakit", txt("riwayatPenyakit",3,"Kronologi penyakit...")) +
    row("Alergi", '<div class="radio-wrap">' + radioG("alergi",["Tidak ada","Ada"],"Tidak ada") + '</div>' +
      '<input id="alergiDetail" class="finp" style="margin-top:6px" placeholder="Sebutkan jenis alergi...">') +
    row("Obat saat ini",    txt("obatLama",2,"Nama, dosis, frekuensi...")) +
    row("Riwayat Keluarga", inp("riwayatKeluarga","")) +
    row("Riwayat Operasi",  inp("riwayatOperasi","")) +

    sec("3. Tanda-Tanda Vital") +
    '<div class="grid4">' +
      '<div><label class="sl">Suhu (°C)</label>'     + inp("suhu","") + '</div>' +
      '<div><label class="sl">Nadi (x/mnt)</label>'  + inp("nadi","") + '</div>' +
      '<div><label class="sl">TD (mmHg)</label>'      + inp("td","120/80") + '</div>' +
      '<div><label class="sl">Nafas (x/mnt)</label>'  + inp("nafas","") + '</div>' +
      '<div><label class="sl">SpO2 (%)</label>'        + inp("spo2","") + '</div>' +
      '<div><label class="sl">GDA (mg/dL)</label>'    + inp("gda","") + '</div>' +
      '<div><label class="sl">BB (kg)</label>'         + inp("bb","") + '</div>' +
      '<div><label class="sl">TB (cm)</label>'         + inp("tb","") + '</div>' +
    '</div>' +
    '<div id="imtBox" class="imt-box">IMT: <b id="imtVal">—</b> kg/m²</div>' +

    sec("4. GCS (Glasgow Coma Scale)","#7b1fa2") +
    '<div class="grid3">' +
      '<div class="gcs-box" style="background:#f3e5f5">' +
        '<b style="color:#7b1fa2">👁 Eye</b>' +
        ["4 — Spontan","3 — Terhadap suara","2 — Terhadap nyeri","1 — Tidak ada"].map(function(o,i) {
          return '<label class="radio-lbl"><input type="radio" name="gcsEye" value="' + (4-i) + '" ' + (i===0?'checked':'') + '>' + o + '</label>';
        }).join('') +
      '</div>' +
      '<div class="gcs-box" style="background:#e3f2fd">' +
        '<b style="color:#1565c0">💬 Verbal</b>' +
        ["5 — Orientasi baik","4 — Membingungkan","3 — Kata tidak tepat","2 — Suara tidak jelas","1 — Tidak ada"].map(function(o,i) {
          return '<label class="radio-lbl"><input type="radio" name="gcsVerbal" value="' + (5-i) + '" ' + (i===0?'checked':'') + '>' + o + '</label>';
        }).join('') +
      '</div>' +
      '<div class="gcs-box" style="background:#e8f5e9">' +
        '<b style="color:#2e7d32">✋ Motorik</b>' +
        ["6 — Ikuti perintah","5 — Lokalisir nyeri","4 — Menarik","3 — Fleksi abnormal","2 — Ekstensi abnormal","1 — Tidak ada"].map(function(o,i) {
          return '<label class="radio-lbl"><input type="radio" name="gcsMotor" value="' + (6-i) + '" ' + (i===0?'checked':'') + '>' + o + '</label>';
        }).join('') +
      '</div>' +
    '</div>' +
    '<div id="gcsTotal" class="gcs-total"></div>' +

    sec("B1 – Breathing : Pernafasan","#0277bd") +
    row("Irama Napas",    '<div class="radio-wrap">' + radioG("b1Irama",["Teratur","Tidak teratur"],"Teratur") + '</div>') +
    row("Jenis Napas",    '<div class="chk-wrap" id="b1Jenis">'  + checkG(["Dispnea","Kusmaul","Chyne stokes","Lain-lain"]) + '</div>') +
    row("Bunyi Napas",    '<div class="chk-wrap" id="b1Bunyi">'  + checkG(["Vesikuler","Wheezing","Ronchi","Melemah","Menghilang"]) + '</div>') +
    row("Sesak Napas",    '<div class="radio-wrap">' + radioG("b1Sesak",["Ya","Tidak"],"Tidak") + '</div>') +
    row("Otot Bantu",     '<div class="radio-wrap">' + radioG("b1Otot",["Ya","Tidak"],"Tidak") + '</div>') +
    row("Batuk",          '<div class="radio-wrap">' + radioG("b1Batuk",["Ya","Tidak"],"Tidak") + '</div>') +
    row("Sputum", '<div class="radio-wrap">' + radioG("b1Sputum",["Ya","Tidak"],"Tidak") + '</div>' +
      '<div style="display:flex;gap:8px;margin-top:6px">' + inp("b1SputumWarna","Warna") + inp("b1SputumKons","Konsistensi") + '</div>') +
    row("Pergerakan Dada",  '<div class="radio-wrap">' + radioG("b1Dada",["Simetris","Asimetris"],"Simetris") + '</div>') +
    row("Alat Bantu Napas", '<div class="radio-wrap">' + radioG("b1AlatNapas",["Ya","Tidak"],"Tidak") + '</div>' +
      '<div style="display:flex;gap:8px;margin-top:6px">' + inp("b1AlatNapasJenis","Jenis") + inp("b1AlatNapasFlow","Flow") + inp("b1AlatNapasLpm","Lpm") + '</div>') +
    row("Lain-lain", inp("b1Lain","")) +

    sec("B2 – Bleeding : Kardiovaskuler","#c62828") +
    row("Irama Jantung",         '<div class="radio-wrap">' + radioG("b2Irama",["Reguler","Ireguler"],"Reguler") + '</div>') +
    row("S1/S2 Tunggal",         '<div class="radio-wrap">' + radioG("b2S1S2",["Ya","Tidak"],"Ya") + '</div><input id="b2S1S2Ket" class="finp" style="margin-top:6px" placeholder="Keterangan...">') +
    row("Nyeri Dada",            '<div class="radio-wrap">' + radioG("b2NyeriDada",["Ya","Tidak"],"Tidak") + '</div>') +
    row("Suara Jantung",         '<div class="radio-wrap">' + radioG("b2SuaraJantung",["Normal","Murmur","Gallop","Lain-lain"],"Normal") + '</div>') +
    row("CRT",                   '<div class="radio-wrap">' + radioG("b2CRT",["< 2 dtk","> 2 dtk"],"< 2 dtk") + '</div>') +
    row("Akral",                 '<div class="radio-wrap">' + radioG("b2Akral",["Hangat","Panas","Dingin kering","Dingin basah"],"Hangat") + '</div>') +
    row("Distensi Vena Jugular", '<div class="radio-wrap">' + radioG("b2DVJ",["Ya","Tidak"],"Tidak") + '</div>') +
    row("Cyanosis",              '<div class="radio-wrap">' + radioG("b2Cyan",["Ya","Tidak"],"Tidak") + '</div>') +
    row("Lain-lain", inp("b2Lain","")) +

    sec("B3 – Brain : Persarafan","#6a1b9a") +
    row("Refleks Fisiologis", '<div class="chk-wrap" id="b3RFisio">' + checkG(["Patella","Triseps","Biseps","Lain-lain"]) + '</div>') +
    row("Refleks Patologis",  '<div class="chk-wrap" id="b3RPato">'  + checkG(["Babinsky","Brudzinsky","Kernig","Lain-lain"]) + '</div>') +
    row("Keluhan Pusing",     '<div class="radio-wrap">' + radioG("b3Pusing",["Ya","Tidak"],"Tidak") + '</div>') +
    row("Pupil",              '<div class="radio-wrap">' + radioG("b3Pupil",["Isokor","Anisokor"],"Isokor") + '</div><input id="b3PupilUkuran" class="finp" style="margin-top:6px" placeholder="Ukuran mm">') +
    row("Sklera/Konjungtiva", '<div class="radio-wrap">' + radioG("b3Sklera",["Anemis","Ikterus","Normal"],"Normal") + '</div>') +
    row("Penglihatan",        '<div class="radio-wrap">' + radioG("b3Lht",["Normal","Kabur","Kacamata","Lensa kontak"],"Normal") + '</div>') +
    row("Pendengaran",        '<div class="radio-wrap">' + radioG("b3Dngar",["Bersih","Kotor","Tinitus"],"Bersih") + '</div>') +
    row("Pola Tidur",         '<div class="radio-wrap">' + radioG("b3Tidur",["Normal","Tidak normal"],"Normal") + '</div><input id="b3JamTidur" class="finp" style="margin-top:6px" placeholder="Jam/hari">') +

    sec("B4 – Bladder : Perkemihan","#00796b") +
    row("Kebersihan",               '<div class="radio-wrap">' + radioG("b4Kbr",["Bersih","Kotor"],"Bersih") + '</div>') +
    row("Urine",                    '<div style="display:flex;gap:8px">' + inp("b4Jml","Jumlah cc/hari") + inp("b4Warna","Warna") + inp("b4Bau","Bau") + '</div>') +
    row("Kateter",                  inp("b4Kateter","Jenis kateter")) +
    row("Kandung Kencing Membesar", '<div class="radio-wrap">' + radioG("b4Kndg",["Ya","Tidak"],"Tidak") + '</div>') +
    row("Nyeri Tekan",              '<div class="radio-wrap">' + radioG("b4Nyt",["Ya","Tidak"],"Tidak") + '</div>') +
    row("Gangguan", '<div class="chk-wrap" id="b4Gang">' + checkG(["Normal","Anuria","Oliguri","Retensi","Nokturia","Inkontinensia","Hematuri"]) + '</div>') +
    row("Intake Cairan", inp("b4Intake","cc/hari")) +

    sec("B5 – Bowel : Pencernaan","#e65100") +
    row("Porsi Makan",   '<div class="radio-wrap">' + radioG("b5Porsi",["Habis","Tidak"],"Habis") + '</div>') +
    row("Diet saat ini", inp("b5Diet","Jenis diet")) +
    row("Perubahan BB",  '<div class="radio-wrap">' + radioG("b5PBB",["Tidak","Ya"],"Tidak") + '</div><input id="b5PBBjml" class="finp" style="margin-top:6px" placeholder="kg/bulan">') +
    row("Mulut",         '<div class="radio-wrap">' + radioG("b5Mulut",["Bersih","Kotor","Berbau"],"Bersih") + '</div>') +
    row("Mukosa",        '<div class="radio-wrap">' + radioG("b5Mukosa",["Lembab","Kering","Stomatis"],"Lembab") + '</div>') +
    row("Abdomen",       '<div class="chk-wrap" id="b5Abdomen">' + checkG(["Normal","Tegang","Kembung","Asites"]) + '</div>') +
    row("Peristaltik",   inp("b5Peristaltik","x/menit")) +
    row("BAB", '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
      inp("b5BABFrek","x/hari") +
      '<div class="radio-wrap">' + radioG("b5BABTeratur",["Teratur","Tidak"],"Teratur") + '</div>' +
      '<span style="font-size:12px;color:#888;white-space:nowrap">Terakhir:</span>' +
      inp("b5BABTerakhir","","date") +
    '</div>') +

    sec("6. Skrining Nyeri","#f57f17") +
    '<div class="form-row"><label>Nilai Nyeri (0–10)</label><div class="form-val">' +
      '<input type="range" id="sliderNyeri" min="0" max="10" value="0" oninput="updateNyeri(this.value)" style="width:100%">' +
      '<div style="display:flex;justify-content:space-between;font-size:12px;color:#888;margin-top:4px">' +
        '<span>0 – Tidak nyeri</span>' +
        '<span id="nilaiNyeriLbl" style="font-size:18px;font-weight:bold;color:#2e7d32">0</span>' +
        '<span>10 – Nyeri hebat</span>' +
      '</div>' +
    '</div></div>' +
    row("Lokasi Nyeri", inp("lokasiNyeri","Lokasi nyeri")) +
    row("Sifat Nyeri",  sel("sifatNyeri",["","Tumpul","Tajam","Menjalar","Berdenyut","Seperti terbakar","Kram"])) +
    row("Frekuensi",    '<div class="radio-wrap">' + radioG("frekNyeri",["Terus-menerus","Hilang timbul","Saat aktivitas"],"Hilang timbul") + '</div>') +

    sec("7. Status Fungsional & Risiko Jatuh","#558b2f") +
    row("Status Fungsional", '<div class="radio-wrap">' + radioG("statusFung",["Mandiri","Dibantu sebagian","Tergantung penuh"],"Mandiri") + '</div>') +
    row("Risiko Jatuh",      '<div class="radio-wrap">' + radioG("risikoJatuh",["Rendah","Sedang","Tinggi"],"Rendah") + '</div>') +

    sec("8. Psikososial & Spiritual","#4a148c") +
    '<div class="grid2">' +
      row("Status Pernikahan", sel("statusNikah",["Menikah","Belum menikah","Janda/Duda","Cerai"])) +
      row("Agama",             sel("agama",["Islam","Kristen","Katolik","Hindu","Buddha","Konghucu"])) +
      row("Pendidikan",        sel("pendidikan",["SD","SMP","SMA","D3","S1","S2/S3","Tidak sekolah"])) +
      row("Pekerjaan",         inp("pekerjaan","")) +
      row("Status Psikologi",  sel("statusPsiko",["Tidak ada masalah","Cemas","Depresi","Gelisah","Marah"])) +
      row("Dukungan Keluarga", '<div class="radio-wrap">' + radioG("dukKel",["Ada","Tidak ada","Terbatas"],"Ada") + '</div>') +
    '</div>' +

    sec("9. Diagnosa Medis & Rencana","#1b5e20") +
    row("Diagnosa Medis",     txt("diagnosaMasuk",2,"Diagnosa medis sementara...")) +
    row("Rencana Terapi",     txt("rencanaTerapi",2,"Rencana tindakan medis...")) +
    row("Rencana Pemulangan", txt("rencanaPemulangan",2,"Estimasi kondisi pulang, edukasi...")) +

    sec("10. Diagnosa Keperawatan","#c62828") +
    '<div id="dxKepWrap"></div>' +
    '<button onclick="showFormDxKep()" class="btn-primary" style="margin-bottom:16px">+ Tambah Diagnosa Keperawatan</button>' +
    '<div id="formDxKep" style="display:none" class="dx-form">' +
      row("Diagnosa", '<div style="position:relative">' +
        '<input id="dxSearch" class="finp" placeholder="Ketik untuk cari diagnosa SDKI..." oninput="cariDxKep(this.value)">' +
        '<div id="dxSuggest" class="suggest-box"></div>' +
      '</div>') +
      row("Prioritas",               '<div class="radio-wrap">' + radioG("dxPrio",["Aktual","Risiko","Potensial"],"Aktual") + '</div>') +
      row("Data Subjektif",          txt("dxDS",2,"Keluhan pasien/keluarga...")) +
      row("Data Objektif",           txt("dxDO",2,"Hasil pemeriksaan, TTV, lab...")) +
      row("Tujuan & Kriteria Hasil", txt("dxTujuan",3,"Setelah tindakan keperawatan... pasien akan...")) +
      row("Intervensi",              txt("dxIntervensi",4,"1. Observasi...\n2. Terapeutik...\n3. Edukasi...\n4. Kolaborasi...")) +
      row("Status", '<div class="radio-wrap">' + radioG("dxStatus",["Belum teratasi","Teratasi sebagian","Teratasi"],"Belum teratasi") + '</div>') +
      '<div style="display:flex;gap:10px;margin-top:12px">' +
        '<button onclick="simpanDxKep()" class="btn-primary">💾 Simpan Diagnosa</button>' +
        '<button onclick="document.getElementById(\'formDxKep\').style.display=\'none\'" class="btn-sec">Batal</button>' +
      '</div>' +
    '</div>' +

    '<div id="pkjStatusBar" style="display:none;padding:10px 14px;border-radius:10px;margin-bottom:8px;font-size:13px;font-weight:600"></div>' +

    '<div style="position:sticky;top:70px;z-index:50;background:rgba(255,255,255,.95);' +
      'backdrop-filter:blur(8px);padding:10px 0;border-bottom:1px solid #e2e8f0;margin-bottom:8px">' +
      '<button onclick="simpanPengkajian()" class="btn-save" id="btnSimpanPkjTop" ' +
        'style="margin-top:0;padding:12px">💾 Simpan Pengkajian</button>' +
    '</div>' +

    '<button onclick="simpanPengkajian()" class="btn-save" id="btnSimpanPkj">💾 Simpan Pengkajian Awal</button>' +
  '</div>';

  document.querySelectorAll('input[name="gcsEye"],input[name="gcsVerbal"],input[name="gcsMotor"]')
    .forEach(function(r) { r.addEventListener("change", updateGCS); });
  updateGCS();

  ["bb","tb"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("input", updateIMT);
  });

  _loadPengkajianTersimpan();
  google.script.run
    .withSuccessHandler(function(dxList) {
      dxKepList = dxList || [];
      renderDxKepList();
    })
    .getDiagnosaByRM(currentPasien.NoRM);
}

function _loadPengkajianTersimpan() {
  var bar = document.getElementById("pkjStatusBar");
  if (!bar) return;
  bar.style.display = "block";
  bar.style.cssText += ";background:rgba(255,193,7,.08);color:#856404;border:1px solid rgba(255,193,7,.3)";
  bar.textContent = "⏳ Memuat data pengkajian tersimpan...";

  google.script.run
    .withSuccessHandler(function(dataList) {
      if (!dataList || !dataList.length) {
        var now = new Date();
        var tglEl = document.getElementById("tglMasuk");
        var jamEl = document.getElementById("jamMasuk");
        if (tglEl) tglEl.value = now.toISOString().split("T")[0];
        if (jamEl) jamEl.value = now.toTimeString().slice(0,5);
        bar.style.cssText = "display:block;padding:10px 14px;border-radius:10px;margin-bottom:8px;" +
          "font-size:13px;font-weight:600;background:transparent;color:#888;border:1px solid #ddd";
        bar.textContent = "📝 Belum ada pengkajian tersimpan — silakan isi dan simpan.";
        return;
      }
      var d = dataList[dataList.length - 1];
      setTimeout(function() { _isikanFormPengkajian(d); }, 100);
      bar.style.cssText = "display:block;padding:10px 14px;border-radius:10px;margin-bottom:8px;" +
        "font-size:13px;font-weight:600;background:rgba(74,222,128,.08);color:#15803d;border:1px solid rgba(74,222,128,.3)";
      bar.textContent = "✅ Data pengkajian berhasil dimuat — Tgl masuk: " + (d.TglMasuk || d.tglMasuk || "-");
      var btn  = document.getElementById("btnSimpanPkj");
      var btnT = document.getElementById("btnSimpanPkjTop");
      if (btn)  btn.textContent  = "🔄 Update Pengkajian";
      if (btnT) btnT.textContent = "🔄 Update Pengkajian";
    })
    .withFailureHandler(function(err) {
      var now = new Date();
      var tglEl = document.getElementById("tglMasuk");
      var jamEl = document.getElementById("jamMasuk");
      if (tglEl) tglEl.value = now.toISOString().split("T")[0];
      if (jamEl) jamEl.value = now.toTimeString().slice(0,5);
      bar.style.cssText = "display:block;padding:10px 14px;border-radius:10px;margin-bottom:8px;" +
        "font-size:13px;font-weight:600;color:#c62828;border:1px solid #fecdd3;background:#fff1f2";
      bar.textContent = "⚠️ Gagal memuat data: " + (err.message || err);
    })
    .getPengkajianByRM(currentPasien.NoRM);
}

function _isikanFormPengkajian(d) {
  function set(id, val) {
    var el = document.getElementById(id);
    if (!el || val === undefined || val === null || val === "") return;
    el.value = String(val);
  }
  function setRadio(name, val) {
    if (!val || !String(val).trim()) return;
    var v = String(val).trim();
    var el = document.querySelector('input[name="' + name + '"][value="' + v + '"]');
    if (!el) {
      document.querySelectorAll('input[name="' + name + '"]').forEach(function(r) {
        if (r.value.trim().toLowerCase() === v.toLowerCase()) el = r;
      });
    }
    if (el) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  function setChk(containerId, val) {
    if (!val || !String(val).trim()) return;
    var el = document.getElementById(containerId);
    if (!el) return;
    var values = String(val).split(",").map(function(s) { return s.trim().toLowerCase(); });
    el.querySelectorAll('input[type=checkbox]').forEach(function(cb) {
      cb.checked = values.includes(cb.value.trim().toLowerCase());
    });
  }
  function toInputDate(val) {
    if (!val) return "";
    val = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
    var p = val.split("/");
    if (p.length === 3 && p[2] && p[2].length === 4)
      return p[2] + "-" + p[1].padStart(2,"0") + "-" + p[0].padStart(2,"0");
    return val;
  }

  if (d.TglMasuk) { var tglEl = document.getElementById("tglMasuk"); if (tglEl) tglEl.value = toInputDate(d.TglMasuk); }
  set("jamMasuk",        d.JamMasuk);
  set("ruangan",         d.Ruangan);
  set("noBed",           d.NoBed);
  if (d.Kelas)     { var klsEl = document.getElementById("kelas");     if (klsEl) klsEl.value = d.Kelas; }
  if (d.CaraMasuk) { var cmEl  = document.getElementById("caraMasuk"); if (cmEl)  cmEl.value  = d.CaraMasuk; }
  set("dpjp",            d.DPJP);
  set("perawat",         d.Perawat);
  setRadio("anamnesis",  d.Anamnesis);
  set("keluhan",         d.Keluhan);
  set("riwayatPenyakit", d.RiwayatPenyakit);
  setRadio("alergi",     d.RiwayatAlergi);
  set("alergiDetail",    d.AlergiDetail);
  set("obatLama",        d.ObatLama);
  set("riwayatKeluarga", d.RiwayatKeluarga);
  set("riwayatOperasi",  d.RiwayatOperasi);

  set("suhu", d.Suhu); set("nadi", d.Nadi); set("td", d.TD);
  set("nafas", d.Nafas); set("spo2", d.SpO2); set("gda", d.GDA);
  set("bb", d.BB); set("tb", d.TB);
  setTimeout(updateIMT, 50);

  setRadio("gcsEye",    String(d.GCSEye    || "4"));
  setRadio("gcsVerbal", String(d.GCSVerbal || "5"));
  setRadio("gcsMotor",  String(d.GCSMotor  || "6"));
  setTimeout(updateGCS, 50);

  setRadio("b1Irama",  d.B1Irama);  setChk("b1Jenis", d.B1Jenis); setChk("b1Bunyi", d.B1Bunyi);
  setRadio("b1Sesak",  d.B1Sesak);  setRadio("b1Otot", d.B1Otot); setRadio("b1Batuk", d.B1Batuk);
  setRadio("b1Sputum", d.B1Sputum); set("b1SputumWarna", d.B1SputumWarna); set("b1SputumKons", d.B1SputumKons);
  setRadio("b1Dada",   d.B1Dada);   setRadio("b1AlatNapas", d.B1AlatNapas);
  set("b1AlatNapasJenis", d.B1AlatNapasJenis);
  set("b1AlatNapasFlow",  d.B1AlatNapasFlow);
  set("b1AlatNapasLpm",   d.B1AlatNapasLpm);
  set("b1Lain",           d.B1Lain);

  setRadio("b2Irama",      d.B2Irama);  setRadio("b2S1S2", d.B2S1S2); set("b2S1S2Ket", d.B2S1S2Ket);
  setRadio("b2NyeriDada",  d.B2NyeriDada); setRadio("b2SuaraJantung", d.B2SuaraJantung);
  setRadio("b2CRT",        d.B2CRT);    setRadio("b2Akral", d.B2Akral);
  setRadio("b2DVJ",        d.B2DVJ);    setRadio("b2Cyan", d.B2Cyan); set("b2Lain", d.B2Lain);

  setChk("b3RFisio", d.B3RFisio); setChk("b3RPato", d.B3RPato);
  setRadio("b3Pusing", d.B3Pusing); setRadio("b3Pupil", d.B3Pupil);
  set("b3PupilUkuran", d.B3PupilUkuran); setRadio("b3Sklera", d.B3Sklera);
  setRadio("b3Lht",    d.B3Lht);   setRadio("b3Dngar", d.B3Dngar);
  setRadio("b3Tidur",  d.B3Tidur); set("b3JamTidur", d.B3JamTidur);

  setRadio("b4Kbr", d.B4Kbr); set("b4Jml", d.B4Jml); set("b4Warna", d.B4Warna); set("b4Bau", d.B4Bau);
  set("b4Kateter", d.B4Kateter); setRadio("b4Kndg", d.B4Kndg); setRadio("b4Nyt", d.B4Nyt);
  setChk("b4Gang", d.B4Gang); set("b4Intake", d.B4Intake);

  setRadio("b5Porsi", d.B5Porsi); set("b5Diet", d.B5Diet);
  setRadio("b5PBB",   d.B5PBB);   set("b5PBBjml", d.B5PBBjml);
  setRadio("b5Mulut", d.B5Mulut); setRadio("b5Mukosa", d.B5Mukosa);
  setChk("b5Abdomen", d.B5Abdomen);
  set("b5Peristaltik", d.B5Peristaltik); set("b5BABFrek", d.B5BABFrek);
  setRadio("b5BABTeratur", d.B5BABTeratur);
  if (d.B5BABTerakhir) { var babEl = document.getElementById("b5BABTerakhir"); if (babEl) babEl.value = toInputDate(d.B5BABTerakhir); }

  if (d.NilaiNyeri !== undefined && d.NilaiNyeri !== null && String(d.NilaiNyeri).trim() !== "") {
    var sldr = document.getElementById("sliderNyeri");
    if (sldr) { sldr.value = d.NilaiNyeri; updateNyeri(d.NilaiNyeri); }
  }
  set("lokasiNyeri", d.LokasiNyeri);
  if (d.SifatNyeri) { var sfEl = document.getElementById("sifatNyeri"); if (sfEl) sfEl.value = d.SifatNyeri; }
  setRadio("frekNyeri",   d.FrekuensiNyeri);
  setRadio("statusFung",  d.StatusFungsional);
  setRadio("risikoJatuh", d.RisikoJatuh);
  if (d.StatusPernikahan) { var snEl = document.getElementById("statusNikah"); if (snEl) snEl.value = d.StatusPernikahan; }
  if (d.Agama)            { var agEl = document.getElementById("agama");       if (agEl) agEl.value = d.Agama; }
  if (d.Pendidikan)       { var pdEl = document.getElementById("pendidikan");  if (pdEl) pdEl.value = d.Pendidikan; }
  set("pekerjaan", d.Pekerjaan);
  if (d.StatusPsikologi)  { var spEl = document.getElementById("statusPsiko"); if (spEl) spEl.value = d.StatusPsikologi; }
  setRadio("dukKel",      d.DukunganKeluarga);
  set("diagnosaMasuk",    d.DiagnosaMasuk);
  set("rencanaTerapi",    d.RencanaTerapi);
  set("rencanaPemulangan",d.RencanaPemulangan);
}

function updateIMT() {
  var bb = parseFloat(vv("bb")), tb = parseFloat(vv("tb")) / 100;
  if (!bb || !tb) { document.getElementById("imtVal").textContent = "—"; return; }
  var imt = (bb / (tb * tb)).toFixed(1);
  var ket = imt < 18.5 ? "Underweight" : imt > 25 ? "Overweight" : "Normal";
  document.getElementById("imtVal").textContent = imt + " (" + ket + ")";
}

function updateGCS() {
  var e = parseInt(getRadio("gcsEye")    || 4);
  var v = parseInt(getRadio("gcsVerbal") || 5);
  var m = parseInt(getRadio("gcsMotor")  || 6);
  var total = e + v + m;
  var ket = total >= 13 ? "Ringan (GCS 13–15)" : total >= 9 ? "Sedang (GCS 9–12)" : "Berat (GCS ≤ 8)";
  var col = total >= 13 ? "#2e7d32" : total >= 9 ? "#f57f17" : "#c62828";
  var el  = document.getElementById("gcsTotal");
  if (el) el.innerHTML =
    '<span style="font-size:13px;color:#888">Total GCS: </span>' +
    '<span style="font-size:28px;font-weight:bold;color:' + col + ';font-family:var(--serif)">' + total + '</span>' +
    '<span style="font-size:13px;color:' + col + ';font-weight:600;margin-left:8px">' + ket + '</span>';
}

function updateNyeri(val) {
  var lbl = document.getElementById("nilaiNyeriLbl");
  if (!lbl) return;
  lbl.textContent = val;
  lbl.style.color = val >= 7 ? "#c62828" : val >= 4 ? "#f57f17" : "#2e7d32";
}

var DX_SDKI = [
  "Pola napas tidak efektif (D.0005)","Bersihan jalan napas tidak efektif (D.0001)",
  "Nyeri akut (D.0077)","Defisit nutrisi (D.0019)","Nausea (D.0076)",
  "Intoleransi aktivitas (D.0056)","Ketidakstabilan kadar gula darah (D.0027)",
  "Penurunan kapasitas adaptif intrakranial (D.0066)","Risiko jatuh (D.0143)",
  "Risiko termoregulasi tidak efektif (D.0148)","Perfusi perifer tidak efektif (D.0009)",
  "Nyeri akut post operasi (D.0077)","Hipervolemia (D.0022)","Ansietas (D.0080)",
  "Hipertermia (D.0130)","Nyeri akut pre operasi (D.0077)",
  "Gangguan mobilitas fisik (D.0054)","Risiko ketidakseimbangan elektrolit (D.0037)",
  "Penurunan curah jantung (D.0008)","Gangguan pertukaran gas (D.0003)",
  "Nyeri kronis (D.0078)","Hipotermia (D.0131)","Risiko defisit nutrisi (D.0032)",
  "Gangguan eliminasi urine (D.0040)","Retensi urine (D.0050)","Konstipasi (D.0049)",
  "Diare (D.0020)","Gangguan integritas kulit (D.0129)","Gangguan pola tidur (D.0055)",
  "Defisit perawatan diri (D.0109)","Risiko infeksi (D.0142)",
  "Risiko ketidakseimbangan cairan (D.0036)","Hipovolemia (D.0023)",
  "Risiko perdarahan (D.0012)","Keletihan (D.0057)","Defisit pengetahuan (D.0111)",
];

var dxKepList = [];

function showFormDxKep() {
  document.getElementById("formDxKep").style.display = "block";
  document.getElementById("formDxKep").scrollIntoView({ behavior:"smooth", block:"start" });
}

function cariDxKep(kw) {
  var box = document.getElementById("dxSuggest");
  if (kw.length < 2) { box.innerHTML = ""; return; }
  var found = DX_SDKI.filter(function(d) { return d.toLowerCase().includes(kw.toLowerCase()); }).slice(0, 6);
  box.innerHTML = found.map(function(d) {
    return '<div onclick="pilihDx(\'' + d.replace(/'/g,"\\'") + '\')" class="suggest-item">' + d + '</div>';
  }).join("");
}

function pilihDx(d) {
  document.getElementById("dxSearch").value = d;
  document.getElementById("dxSuggest").innerHTML = "";
}

function simpanDxKep() {
  var diagnosa = vv("dxSearch");
  if (!diagnosa) return alert("Diagnosa wajib diisi!");
  var dx = {
    noRM: currentPasien.NoRM, namaPasien: currentPasien.Nama,
    diagnosa: diagnosa, prioritas: getRadio("dxPrio"),
    dataSubjektif: vv("dxDS"), dataObjektif: vv("dxDO"),
    tujuan: vv("dxTujuan"), intervensi: vv("dxIntervensi"),
    status: getRadio("dxStatus"),
  };
  dxKepList.push(dx);
  google.script.run.simpanDiagnosaKep(dx);
  renderDxKepList();
  document.getElementById("formDxKep").style.display = "none";
  document.getElementById("dxSearch").value = "";
  ["dxDS","dxDO","dxTujuan","dxIntervensi"].forEach(function(id) {
    var el = document.getElementById(id); if (el) el.value = "";
  });
  toast("✅ Diagnosa keperawatan tersimpan!");
}

function renderDxKepList() {
  var wrap = document.getElementById("dxKepWrap");
  if (!wrap) return;
  if (!dxKepList.length) {
    wrap.innerHTML = '<p style="color:#888;text-align:center;font-size:13px;padding:16px">Belum ada diagnosa keperawatan</p>';
    return;
  }
  var pCol = { Aktual:"#c62828", Risiko:"#f57f17", Potensial:"#1a73e8" };
  var sCol = { "Belum teratasi":"#c62828", "Teratasi sebagian":"#f57f17", "Teratasi":"#2e7d32" };
  wrap.innerHTML = dxKepList.map(function(dx, i) {
    var diagnosa   = dx.Diagnosa   || dx.diagnosa   || "-";
    var prioritas  = dx.Prioritas  || dx.prioritas  || "-";
    var status     = dx.Status     || dx.status     || "-";
    var ds         = dx.DataSubjektif || dx.dataSubjektif || "";
    var dobj       = dx.DataObjektif  || dx.dataObjektif  || "";
    var intervensi = dx.Intervensi || dx.intervensi || "";
    var tujuan     = dx.Tujuan     || dx.tujuan     || "";
    var pc = pCol[prioritas] || "#888";
    var sc = sCol[status]    || "#888";
    return '<div style="border-left:4px solid ' + pc + ';border-radius:0 8px 8px 0;padding:14px;' +
      'margin-bottom:10px;background:#fafafa;border:1.5px solid ' + pc + '33">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px">' +
        '<div>' +
          '<span style="background:' + pc + '22;color:' + pc + ';padding:2px 8px;border-radius:4px;' +
            'font-size:11px;font-weight:bold;margin-right:6px">' + prioritas + '</span>' +
          '<b style="font-size:13px">' + (i+1) + '. ' + diagnosa + '</b>' +
        '</div>' +
        '<span style="background:' + sc + '22;color:' + sc + ';padding:2px 10px;border-radius:10px;' +
          'font-size:11px;font-weight:bold">' + status + '</span>' +
      '</div>' +
      (ds       ? '<p style="font-size:12px;color:#555;margin:3px 0"><b>DS:</b> ' + ds + '</p>' : '') +
      (dobj     ? '<p style="font-size:12px;color:#555;margin:3px 0"><b>DO:</b> ' + dobj + '</p>' : '') +
      (tujuan   ? '<p style="font-size:12px;color:#555;margin:3px 0"><b>Tujuan:</b> ' + tujuan + '</p>' : '') +
      (intervensi ? '<pre style="font-size:12px;color:#555;background:#f0f4ff;padding:8px 12px;' +
        'border-radius:6px;margin:6px 0;white-space:pre-wrap;font-family:inherit">' + intervensi + '</pre>' : '') +
    '</div>';
  }).join("");
}

function simpanPengkajian() {
  function getChk(containerId) {
    var el = document.getElementById(containerId);
    if (!el) return "";
    return Array.from(el.querySelectorAll('input[type=checkbox]:checked')).map(function(x) { return x.value; }).join(", ");
  }
  var data = {
    noRM: currentPasien.NoRM, nama: currentPasien.Nama,
    tglMasuk: vv("tglMasuk"), jamMasuk: vv("jamMasuk"), ruangan: vv("ruangan"),
    kelas: vv("kelas"), noBed: vv("noBed"), dpjp: vv("dpjp"), perawat: vv("perawat"),
    caraMasuk: vv("caraMasuk"), asalPasien: "",
    anamnesis: getRadio("anamnesis"), keluhan: vv("keluhan"), riwayatPenyakit: vv("riwayatPenyakit"),
    riwayatAlergi: getRadio("alergi"), alergiDetail: vv("alergiDetail"), riwayatObatLama: vv("obatLama"),
    riwayatKeluarga: vv("riwayatKeluarga"), riwayatOperasi: vv("riwayatOperasi"),
    suhu: vv("suhu"), nadi: vv("nadi"), td: vv("td"), nafas: vv("nafas"),
    spo2: vv("spo2"), gda: vv("gda"), bb: vv("bb"), tb: vv("tb"),
    gcsEye: getRadio("gcsEye"), gcsVerbal: getRadio("gcsVerbal"), gcsMotor: getRadio("gcsMotor"),
    diagnosaMasuk: vv("diagnosaMasuk"), rencanaTerapi: vv("rencanaTerapi"), rencanaPemulangan: vv("rencanaPemulangan"),
    nilaiNyeri: vv("sliderNyeri"), lokasiNyeri: vv("lokasiNyeri"), sifatNyeri: vv("sifatNyeri"),
    frekuensiNyeri: getRadio("frekNyeri"), statusFungsional: getRadio("statusFung"),
    risikoJatuh: getRadio("risikoJatuh"), statusPernikahan: vv("statusNikah"),
    agama: vv("agama"), pendidikan: vv("pendidikan"), pekerjaan: vv("pekerjaan"),
    statusPsikologi: vv("statusPsiko"), dukunganKeluarga: getRadio("dukKel"),
    b1Irama: getRadio("b1Irama"), b1Jenis: getChk("b1Jenis"), b1Bunyi: getChk("b1Bunyi"),
    b1Sesak: getRadio("b1Sesak"), b1Otot: getRadio("b1Otot"), b1Batuk: getRadio("b1Batuk"),
    b1Sputum: getRadio("b1Sputum"), b1SputumWarna: vv("b1SputumWarna"), b1SputumKons: vv("b1SputumKons"),
    b1Dada: getRadio("b1Dada"), b1AlatNapas: getRadio("b1AlatNapas"),
    b1AlatNapasJenis: vv("b1AlatNapasJenis"), b1AlatNapasFlow: vv("b1AlatNapasFlow"), b1AlatNapasLpm: vv("b1AlatNapasLpm"),
    b1Lain: vv("b1Lain"),
    b2Irama: getRadio("b2Irama"), b2S1S2: getRadio("b2S1S2"), b2S1S2Ket: vv("b2S1S2Ket"),
    b2NyeriDada: getRadio("b2NyeriDada"), b2SuaraJantung: getRadio("b2SuaraJantung"), b2CRT: getRadio("b2CRT"),
    b2Akral: getRadio("b2Akral"), b2DVJ: getRadio("b2DVJ"), b2Cyan: getRadio("b2Cyan"), b2Lain: vv("b2Lain"),
    b3RFisio: getChk("b3RFisio"), b3RPato: getChk("b3RPato"), b3Pusing: getRadio("b3Pusing"),
    b3Pupil: getRadio("b3Pupil"), b3PupilUkuran: vv("b3PupilUkuran"), b3Sklera: getRadio("b3Sklera"),
    b3Lht: getRadio("b3Lht"), b3Dngar: getRadio("b3Dngar"), b3Tidur: getRadio("b3Tidur"), b3JamTidur: vv("b3JamTidur"),
    b4Kbr: getRadio("b4Kbr"), b4Jml: vv("b4Jml"), b4Warna: vv("b4Warna"), b4Bau: vv("b4Bau"),
    b4Kateter: vv("b4Kateter"), b4Kndg: getRadio("b4Kndg"), b4Nyt: getRadio("b4Nyt"),
    b4Gang: getChk("b4Gang"), b4Intake: vv("b4Intake"),
    b5Porsi: getRadio("b5Porsi"), b5Diet: vv("b5Diet"), b5PBB: getRadio("b5PBB"), b5PBBjml: vv("b5PBBjml"),
    b5Mulut: getRadio("b5Mulut"), b5Mukosa: getRadio("b5Mukosa"), b5Abdomen: getChk("b5Abdomen"),
    b5Peristaltik: vv("b5Peristaltik"), b5BABFrek: vv("b5BABFrek"),
    b5BABTeratur: getRadio("b5BABTeratur"), b5BABTerakhir: vv("b5BABTerakhir"),
  };

  var btn  = document.getElementById("btnSimpanPkj");
  var btnT = document.getElementById("btnSimpanPkjTop");
  function setBtnState(saving) {
    if (btn)  { btn.disabled  = saving; btn.textContent  = saving ? "⏳ Menyimpan..." : "🔄 Update Pengkajian"; }
    if (btnT) { btnT.disabled = saving; btnT.textContent = saving ? "⏳ Menyimpan..." : "🔄 Update Pengkajian"; }
  }
  setBtnState(true);

  google.script.run
    .withSuccessHandler(function() {
      toast("✅ Pengkajian awal tersimpan!");
      setBtnState(false);
    })
    .withFailureHandler(function(err) {
      toast("❌ Gagal simpan: " + (err.message || err));
      setBtnState(false);
    })
    .simpanPengkajianRI(data);
}

// ────────────────────────────────────────────────────────────────
// TAB 2 — IMPLEMENTASI KEPERAWATAN
// ────────────────────────────────────────────────────────────────
var implList   = [];
var implEditId = null;

function renderImplementasi(el) {
  var now = new Date();
  el.innerHTML =
  '<div style="padding:20px">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;' +
      'margin-bottom:12px;flex-wrap:wrap;gap:10px">' +
      '<div>' +
        '<h3 style="color:#0277bd;margin:0;font-size:16px">🩺 Implementasi Keperawatan</h3>' +
        '<p style="font-size:12px;color:#888;margin:4px 0 0">Pasien: <b>' + currentPasien.Nama + '</b> | ' + currentPasien.NoRM + '</p>' +
      '</div>' +
      '<button onclick="toggleFormImpl()" id="btnTambahImpl" class="btn-primary">+ Tambah Implementasi</button>' +
    '</div>' +

    '<div id="formImpl" style="display:none;background:#e3f2fd;border:1.5px solid #90caf9;' +
      'border-radius:12px;padding:18px;margin-bottom:16px">' +
      '<div style="font-size:13px;font-weight:700;color:#0277bd;margin-bottom:12px;' +
        'padding-bottom:8px;border-bottom:1px solid #90caf9" id="implFormLabel">✏️ Tambah Catatan Implementasi</div>' +
      '<div class="grid4" style="margin-bottom:12px">' +
        '<div><label class="sl">Tanggal</label>' +
          '<input id="implTgl" type="date" class="finp" value="' + now.toISOString().split("T")[0] + '"></div>' +
        '<div><label class="sl">Jam</label>' +
          '<input id="implJam" type="time" class="finp" value="' + now.toTimeString().slice(0,5) + '"></div>' +
        '<div style="grid-column:span 2">' +
          '<label class="sl">Diagnosa Keperawatan</label>' +
          '<div style="position:relative">' +
            '<input id="implDxInput" class="finp" placeholder="Ketik atau pilih diagnosa kep..." ' +
              'oninput="cariDxImpl(this.value)">' +
            '<div id="implDxSuggest" class="suggest-box"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="grid2" style="margin-bottom:12px">' +
        '<div><label class="sl">Implementasi / Tindakan yang Dilakukan</label>' +
          '<textarea id="implTindakan" rows="5" class="finp" ' +
            'placeholder="1. Mengkaji tingkat nyeri pasien&#10;2. Memberikan posisi semi-fowler&#10;' +
            '3. Mengajarkan teknik relaksasi napas dalam&#10;4. Kolaborasi pemberian analgesik..."></textarea></div>' +
        '<div><label class="sl">Respon Pasien</label>' +
          '<textarea id="implRespon" rows="5" class="finp" ' +
            'placeholder="Pasien mengatakan nyeri berkurang dari skala 7 menjadi 4. Pasien tampak lebih rileks..."></textarea></div>' +
      '</div>' +
      '<div style="margin-bottom:14px">' +
        '<label class="sl">Paraf / Nama Perawat</label>' +
        '<input id="implParaf" class="finp" placeholder="Nama & paraf perawat pelaksana..." style="max-width:350px">' +
      '</div>' +
      '<div style="display:flex;gap:10px">' +
        '<button onclick="simpanImpl()" id="btnSimpanImpl" class="btn-primary">💾 Simpan</button>' +
        '<button onclick="batalImpl()" class="btn-sec">Batal</button>' +
      '</div>' +
    '</div>' +

    '<div style="display:flex;gap:10px;align-items:center;margin-bottom:14px;flex-wrap:wrap">' +
      '<span style="font-size:12px;color:#888;font-weight:600">Filter:</span>' +
      '<input id="implFilterTgl" type="date" class="finp" ' +
        'style="width:160px;font-size:12px;padding:6px 10px" oninput="filterImpl()">' +
      '<input id="implFilterCari" class="finp" style="width:220px;font-size:12px;padding:6px 10px" ' +
        'placeholder="🔍 Cari diagnosa/tindakan..." oninput="filterImpl()">' +
      '<button onclick="resetFilterImpl()" class="btn-sec" style="padding:6px 12px;font-size:12px">✕ Reset</button>' +
    '</div>' +

    '<div id="implTableWrap"></div>' +
  '</div>';

  implEditId = null;

  if (!dxKepList || !dxKepList.length) {
    google.script.run
      .withSuccessHandler(function(d) { dxKepList = d || []; })
      .getDiagnosaByRM(currentPasien.NoRM);
  }

  google.script.run
    .withSuccessHandler(function(data) {
      implList = data || [];
      renderImplTable(implList);
    })
    .withFailureHandler(function(err) {
      document.getElementById("implTableWrap").innerHTML =
        '<div style="color:#c62828;padding:20px;text-align:center">❌ Gagal memuat: ' + (err.message || err) + '</div>';
    })
    .getImplementasiByRM(currentPasien.NoRM);
}

function toggleFormImpl() {
  var f = document.getElementById("formImpl");
  if (f.style.display !== "none") {
    batalImpl();
  } else {
    implEditId = null;
    _resetFormImpl();
    document.getElementById("implFormLabel").textContent = "✏️ Tambah Catatan Implementasi";
    document.getElementById("btnSimpanImpl").textContent = "💾 Simpan";
    f.style.display = "block";
    f.scrollIntoView({ behavior:"smooth", block:"start" });
  }
}

function batalImpl() {
  implEditId = null;
  _resetFormImpl();
  document.getElementById("formImpl").style.display = "none";
}

function _resetFormImpl() {
  var now = new Date();
  function set(id, val) { var el = document.getElementById(id); if (el) el.value = val; }
  set("implTgl",     now.toISOString().split("T")[0]);
  set("implJam",     now.toTimeString().slice(0,5));
  set("implDxInput", "");
  set("implTindakan","");
  set("implRespon",  "");
  set("implParaf",   "");
  var sug = document.getElementById("implDxSuggest");
  if (sug) sug.innerHTML = "";
}

function cariDxImpl(kw) {
  var box = document.getElementById("implDxSuggest");
  if (!kw || kw.length < 1) { box.innerHTML = ""; return; }
  var kwl = kw.toLowerCase();
  var fromPasien = (dxKepList || []).map(function(d) { return d.Diagnosa || d.diagnosa || ""; }).filter(Boolean);
  var all = Array.from(new Set(fromPasien.concat(DX_SDKI)));
  var found = all.filter(function(d) { return d.toLowerCase().includes(kwl); }).slice(0, 7);
  if (!found.length) { box.innerHTML = ""; return; }
  box.innerHTML = found.map(function(d) {
    return '<div onclick="pilihDxImpl(\'' + d.replace(/'/g,"\\'") + '\')" class="suggest-item">' + d + '</div>';
  }).join("");
}

function pilihDxImpl(d) {
  document.getElementById("implDxInput").value = d;
  var sug = document.getElementById("implDxSuggest");
  if (sug) sug.innerHTML = "";
}

function editImpl(id) {
  var e = implList.find(function(x) { return (x.IDImpl || x.idImpl) === id; });
  if (!e) return;
  implEditId = id;

  function toInputDate(val) {
    if (!val) return "";
    val = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
    var p = val.split("/");
    if (p.length === 3 && p[2].length === 4)
      return p[2] + "-" + p[1].padStart(2,"0") + "-" + p[0].padStart(2,"0");
    return val;
  }
  function toInputJam(val) {
    if (!val) return "";
    val = String(val).trim();
    if (val.includes("1899") || val.includes("1900")) {
      var m = val.match(/(\d{2}:\d{2})/); return m ? m[1] : "";
    }
    var p = val.split(":");
    if (p.length >= 2) return p[0].padStart(2,"0") + ":" + p[1].padStart(2,"0");
    return val;
  }

  var f = document.getElementById("formImpl");
  f.style.display = "block";
  f.scrollIntoView({ behavior:"smooth", block:"start" });

  document.getElementById("implFormLabel").innerHTML =
    '✏️ Edit Implementasi <span style="font-size:11px;color:#666;font-weight:normal">— ' +
    (e.Tanggal || e.tanggal || "") + ' ' + toInputJam(e.Jam || e.jam || "") + '</span>';
  document.getElementById("btnSimpanImpl").textContent = "🔄 Update";

  function set(id, val) { var el = document.getElementById(id); if (el) el.value = val || ""; }
  set("implTgl",      toInputDate(e.Tanggal    || e.tanggal    || ""));
  set("implJam",      toInputJam( e.Jam        || e.jam        || ""));
  set("implDxInput",  e.DiagnosaKep  || e.diagnosaKep  || "");
  set("implTindakan", e.Implementasi || e.implementasi || "");
  set("implRespon",   e.ResponPasien || e.responPasien || "");
  set("implParaf",    e.ParafPerawat || e.parafPerawat || "");
}

function hapusImpl(id) {
  if (!confirm("Hapus catatan implementasi ini?")) return;
  google.script.run
    .withSuccessHandler(function(res) {
      if (res.success) {
        implList = implList.filter(function(x) { return (x.IDImpl || x.idImpl) !== id; });
        renderImplTable(implList);
        toast("🗑️ Catatan dihapus");
      } else {
        toast("❌ Gagal hapus");
      }
    })
    .hapusImplementasi(id);
}

function simpanImpl() {
  var tgl      = vv("implTgl");
  var jam      = vv("implJam");
  var dx       = vv("implDxInput");
  var tindakan = vv("implTindakan");
  var respon   = vv("implRespon");
  var paraf    = vv("implParaf");

  if (!tgl)      return alert("⚠️ Tanggal wajib diisi!");
  if (!dx)       return alert("⚠️ Diagnosa keperawatan wajib diisi!");
  if (!tindakan) return alert("⚠️ Implementasi/tindakan wajib diisi!");

  var btn = document.getElementById("btnSimpanImpl");
  btn.disabled = true;

  if (implEditId) {
    btn.textContent = "⏳ Mengupdate...";
    var dataEdit = {
      idImpl: implEditId, tanggal: tgl, jam: jam,
      diagnosaKep: dx, implementasi: tindakan,
      responPasien: respon, parafPerawat: paraf
    };
    google.script.run
      .withSuccessHandler(function(res) {
        btn.disabled = false; btn.textContent = "🔄 Update";
        if (res.success) {
          var idx = implList.findIndex(function(x) { return (x.IDImpl || x.idImpl) === implEditId; });
          if (idx >= 0) {
            implList[idx] = {
              IDImpl:       implEditId,
              NoRM:         currentPasien.NoRM,
              NamaPasien:   currentPasien.Nama,
              Tanggal:      tgl,
              Jam:          jam,
              DiagnosaKep:  dx,
              Implementasi: tindakan,
              ResponPasien: respon,
              ParafPerawat: paraf,
            };
          }
          toast("✅ Implementasi diperbarui!");
          batalImpl();
          renderImplTable(implList);
        } else {
          toast("❌ " + (res.message || "Gagal update"));
        }
      })
      .withFailureHandler(function(err) {
        btn.disabled = false; btn.textContent = "🔄 Update";
        toast("❌ " + (err.message || err));
      })
      .updateImplementasi(dataEdit);

  } else {
    btn.textContent = "⏳ Menyimpan...";
    var idImpl = "IMPL-" + Date.now();
    var dataNew = {
      idImpl: idImpl,
      noRM: currentPasien.NoRM, namaPasien: currentPasien.Nama,
      tanggal: tgl, jam: jam, diagnosaKep: dx,
      implementasi: tindakan, responPasien: respon, parafPerawat: paraf
    };
    google.script.run
      .withSuccessHandler(function(res) {
        btn.disabled = false; btn.textContent = "💾 Simpan";
        if (res.success) {
          implList.unshift({
            IDImpl:       idImpl,
            NoRM:         currentPasien.NoRM,
            NamaPasien:   currentPasien.Nama,
            Tanggal:      tgl,
            Jam:          jam,
            DiagnosaKep:  dx,
            Implementasi: tindakan,
            ResponPasien: respon,
            ParafPerawat: paraf,
          });
          toast("✅ Implementasi tersimpan!");
          batalImpl();
          renderImplTable(implList);
        } else {
          toast("❌ " + (res.message || "Gagal simpan"));
        }
      })
      .withFailureHandler(function(err) {
        btn.disabled = false; btn.textContent = "💾 Simpan";
        toast("❌ " + (err.message || err));
      })
      .simpanImplementasi(dataNew);
  }
}

function filterImpl() {
  var tgl  = vv("implFilterTgl");
  var cari = vv("implFilterCari").toLowerCase();
  var data = implList;
  if (tgl) {
    data = data.filter(function(x) {
      var t = String(x.Tanggal || x.tanggal || "");
      var p = t.split("/");
      if (p.length === 3)
        return (p[2] + "-" + p[1].padStart(2,"0") + "-" + p[0].padStart(2,"0")) === tgl;
      return t === tgl;
    });
  }
  if (cari) {
    data = data.filter(function(x) {
      return String(x.DiagnosaKep  || x.diagnosaKep  || "").toLowerCase().includes(cari) ||
             String(x.Implementasi || x.implementasi || "").toLowerCase().includes(cari) ||
             String(x.ParafPerawat || x.parafPerawat || "").toLowerCase().includes(cari);
    });
  }
  renderImplTable(data);
}

function resetFilterImpl() {
  var t = document.getElementById("implFilterTgl");  if (t) t.value = "";
  var c = document.getElementById("implFilterCari"); if (c) c.value = "";
  renderImplTable(implList);
}

function renderImplTable(data) {
  var wrap = document.getElementById("implTableWrap");
  if (!wrap) return;
  if (!data.length) {
    wrap.innerHTML =
      '<div style="text-align:center;padding:40px;color:#bbb">' +
      '<div style="font-size:48px">🩺</div>' +
      '<p style="margin-top:8px">Belum ada catatan implementasi</p></div>';
    return;
  }

  function normJam(val) {
    if (!val) return "-";
    val = String(val).trim();
    if (val.includes("1899") || val.includes("1900")) {
      var m = val.match(/(\d{2}:\d{2})/); return m ? m[1] : "-";
    }
    var p = val.split(":");
    if (p.length >= 2) return p[0].padStart(2,"0") + ":" + p[1].padStart(2,"0");
    return val;
  }

  wrap.innerHTML =
    '<div style="overflow-x:auto">' +
    '<table class="tbl" style="min-width:900px">' +
    '<thead><tr>' +
      '<th style="width:110px">Tgl / Jam</th>' +
      '<th style="width:220px">Diagnosa Keperawatan</th>' +
      '<th>Implementasi / Tindakan</th>' +
      '<th style="width:200px">Respon Pasien</th>' +
      '<th style="width:130px">Paraf Perawat</th>' +
      '<th style="width:90px">Aksi</th>' +
    '</tr></thead>' +
    '<tbody>' +
    data.map(function(x, i) {
      var id  = x.IDImpl       || x.idImpl       || ("IMPL-" + i);
      var tgl = x.Tanggal      || x.tanggal      || "-";
      var jam = normJam(x.Jam  || x.jam          || "");
      var dx  = x.DiagnosaKep  || x.diagnosaKep  || "-";
      var imp = x.Implementasi || x.implementasi || "-";
      var res = x.ResponPasien || x.responPasien || "-";
      var par = x.ParafPerawat || x.parafPerawat || "-";
      return '<tr>' +
        '<td>' +
          '<div style="font-weight:700;color:#0277bd;font-size:13px">📅 ' + tgl + '</div>' +
          '<div style="color:#888;font-size:12px">🕐 ' + jam + '</div>' +
        '</td>' +
        '<td><span style="background:#e3f2fd;color:#0277bd;padding:3px 8px;border-radius:6px;' +
          'font-size:11.5px;font-weight:600;display:inline-block;line-height:1.4">' + dx + '</span></td>' +
        '<td><div style="font-size:13px;white-space:pre-wrap;color:#475569;line-height:1.5">' + imp + '</div></td>' +
        '<td><div style="font-size:13px;white-space:pre-wrap;color:#475569">' + res + '</div></td>' +
        '<td><div style="font-size:13px;font-weight:600">✍️ ' + par + '</div></td>' +
        '<td>' +
          '<div style="display:flex;flex-direction:column;gap:4px">' +
            '<button onclick="editImpl(\'' + id + '\')" ' +
              'style="background:#e8f0fe;color:#1a73e8;border:none;padding:5px 10px;' +
              'border-radius:6px;cursor:pointer;font-size:11px;font-weight:700">✏️ Edit</button>' +
            '<button onclick="hapusImpl(\'' + id + '\')" ' +
              'style="background:#fce8e6;color:#c62828;border:none;padding:5px 10px;' +
              'border-radius:6px;cursor:pointer;font-size:11px;font-weight:700">🗑️ Hapus</button>' +
          '</div>' +
        '</td>' +
      '</tr>';
    }).join("") +
    '</tbody></table></div>' +
    '<div style="padding:10px 0;font-size:12px;color:#888;text-align:right">Total: ' + data.length + ' catatan</div>';
}

// ────────────────────────────────────────────────────────────────
// TAB 3 — CPPT
// ────────────────────────────────────────────────────────────────
var cpptList      = [];
var cpptEditIndex = -1;
var cpptEditKey   = null;

var PROFESI = ["Dokter","Perawat","Bidan","Farmasi","Gizi","Fisioterapi","Analis"];
var PCOL    = {
  Dokter:"#1a73e8", Perawat:"#2e7d32", Bidan:"#e91e63",
  Farmasi:"#7b1fa2", Gizi:"#e65100", Fisioterapi:"#0277bd", Analis:"#558b2f"
};

function renderCPPT(el) {
  var now = new Date();
  el.innerHTML =
  '<div style="padding:20px">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">' +
      '<h3 style="color:#1a73e8;margin:0;font-size:16px">📝 CPPT — Catatan Perkembangan Pasien Terintegrasi</h3>' +
      '<button onclick="toggleFormCPPT()" id="btnFormCPPT" class="btn-primary">+ Tambah Catatan</button>' +
    '</div>' +

    '<div id="formCPPT" style="display:none;border-radius:12px;padding:18px;margin-bottom:16px;' +
      'background:#f8faff;border:1.5px solid #e2e8f0">' +
      '<div id="cpptFormLabel" style="font-size:13px;font-weight:700;color:#2563eb;margin-bottom:12px;' +
        'padding-bottom:8px;border-bottom:1px solid #e2e8f0">✏️ Tambah Catatan Baru</div>' +
      '<div class="grid4" style="margin-bottom:12px">' +
        '<div><label class="sl">Tanggal</label>' +
          '<input id="cpptTgl" type="date" class="finp" value="' + now.toISOString().split("T")[0] + '"></div>' +
        '<div><label class="sl">Jam</label>' +
          '<input id="cpptJam" type="time" class="finp" value="' + now.toTimeString().slice(0,5) + '"></div>' +
        '<div><label class="sl">Profesi</label>' + sel("cpptProfesi", PROFESI) + '</div>' +
        '<div><label class="sl">Nama PPA</label>' +
          '<input id="cpptNama" class="finp" placeholder="Nama petugas..."></div>' +
      '</div>' +
      '<div class="grid2" style="margin-bottom:12px">' +
        ['S','O','A','P'].map(function(huruf, i) {
          var id    = ['cpptS','cpptO','cpptA','cpptP'][i];
          var warna = ['#1a73e8','#0277bd','#2e7d32','#7b1fa2'][i];
          var label = ['S — Subjektif','O — Objektif','A — Assessment','P — Planning'][i];
          var ph    = ['Keluhan pasien/keluarga...','TTV, lab, pemeriksaan fisik...',
                       'Diagnosa / analisa...','Rencana tindakan...'][i];
          return '<div style="border:1.5px solid #ddd;border-radius:8px;overflow:hidden">' +
            '<div style="background:' + warna + ';color:white;padding:6px 12px;font-size:12px;font-weight:bold">' + label + '</div>' +
            '<textarea id="' + id + '" rows="4" placeholder="' + ph + '" ' +
              'style="width:100%;padding:8px;border:none;outline:none;font-size:13px;resize:vertical;box-sizing:border-box"></textarea>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<div class="grid2" style="margin-bottom:12px">' +
        row("Instruksi DPJP",  txt("cpptInstruksi",2,"Instruksi terapi, obat...")) +
        row("Verifikasi DPJP", txt("cpptVerifikasi",2,"Nama & paraf DPJP...")) +
      '</div>' +
      '<div style="display:flex;gap:10px">' +
        '<button onclick="simpanCPPT()" id="btnSimpanCPPT" class="btn-primary">💾 Simpan</button>' +
        '<button onclick="batalEditCPPT()" class="btn-sec">Batal</button>' +
      '</div>' +
    '</div>' +

    '<div id="cpptList"></div>' +
  '</div>';

  cpptEditIndex = -1; cpptEditKey = null;
  google.script.run
    .withSuccessHandler(function(data) {
      cpptList = data || [];
      renderCPPTList();
    })
    .withFailureHandler(function(err) {
      document.getElementById("cpptList").innerHTML =
        '<div style="color:#c62828;padding:20px;text-align:center">❌ Gagal memuat CPPT: ' + (err.message || err) + '</div>';
    })
    .getCPPTByRM(currentPasien.NoRM);
}

function toggleFormCPPT() {
  var f = document.getElementById("formCPPT");
  if (f.style.display !== "none") {
    batalEditCPPT();
  } else {
    cpptEditIndex = -1; cpptEditKey = null;
    _resetFormCPPT();
    document.getElementById("cpptFormLabel").textContent = "✏️ Tambah Catatan Baru";
    document.getElementById("btnSimpanCPPT").textContent = "💾 Simpan";
    f.style.display = "block";
    f.scrollIntoView({ behavior:"smooth", block:"start" });
  }
}

function batalEditCPPT() {
  cpptEditIndex = -1; cpptEditKey = null;
  _resetFormCPPT();
  document.getElementById("formCPPT").style.display = "none";
}

function _resetFormCPPT() {
  var now = new Date();
  function set(id, val) { var el = document.getElementById(id); if (el) el.value = val; }
  set("cpptTgl", now.toISOString().split("T")[0]);
  set("cpptJam", now.toTimeString().slice(0,5));
  set("cpptProfesi","Dokter"); set("cpptNama","");
  set("cpptS",""); set("cpptO",""); set("cpptA",""); set("cpptP","");
  set("cpptInstruksi",""); set("cpptVerifikasi","");
}

function editCPPT(index) {
  cpptEditIndex = index;
  var e = cpptList[index];

  function toInputDate(val) {
    if (!val) return "";
    val = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
    var p = val.split("/");
    if (p.length === 3 && p[2].length === 4)
      return p[2] + "-" + p[1].padStart(2,"0") + "-" + p[0].padStart(2,"0");
    return val;
  }
  function toInputJam(val) {
    if (!val) return "";
    val = String(val).trim();
    if (val.includes("1899") || val.includes("1900")) {
      var m = val.match(/(\d{2}:\d{2})/); return m ? m[1] : "";
    }
    var p = val.split(":");
    if (p.length >= 2) return p[0].padStart(2,"0") + ":" + p[1].padStart(2,"0");
    return val;
  }
  function get(k1, k2) { return e[k1] || e[k2] || ""; }

  var rawTgl     = get("Tanggal","tanggal");
  var rawJam     = get("Jam","jam");
  var rawProfesi = get("Profesi","profesi");
  var rawNama    = get("NamaPPA","nama");

  cpptEditKey = {
    tanggalLama: rawTgl,
    jamLama:     rawJam,
    profesiLama: rawProfesi,
    namaLama:    rawNama,
  };

  var f = document.getElementById("formCPPT");
  f.style.display = "block";
  f.scrollIntoView({ behavior:"smooth", block:"start" });

  document.getElementById("cpptFormLabel").innerHTML =
    '✏️ Edit Catatan <span style="font-size:11px;color:#888;font-weight:normal">— ' +
    rawProfesi + ' · ' + rawNama + ' · ' + rawTgl + ' ' + toInputJam(rawJam) + '</span>';
  document.getElementById("btnSimpanCPPT").textContent = "🔄 Update Catatan";

  function set(id, val) { var el = document.getElementById(id); if (el) el.value = val || ""; }
  set("cpptTgl",        toInputDate(rawTgl));
  set("cpptJam",        toInputJam(rawJam));
  set("cpptProfesi",    rawProfesi);
  set("cpptNama",       rawNama);
  set("cpptS",          get("Subjektif","subjektif"));
  set("cpptO",          get("Objektif","objektif"));
  set("cpptA",          get("Assessment","assessment"));
  set("cpptP",          get("Planning","planning"));
  set("cpptInstruksi",  get("Instruksi","instruksi"));
  set("cpptVerifikasi", get("Verifikasi","verifikasi"));
}

function simpanCPPT() {
  var data = {
    noRM:       currentPasien.NoRM,
    namaPasien: currentPasien.Nama,
    tanggal:    vv("cpptTgl"),
    jam:        vv("cpptJam"),
    profesi:    vv("cpptProfesi"),
    nama:       vv("cpptNama"),
    subjektif:  vv("cpptS"),
    objektif:   vv("cpptO"),
    assessment: vv("cpptA"),
    planning:   vv("cpptP"),
    instruksi:  vv("cpptInstruksi"),
    verifikasi: vv("cpptVerifikasi"),
  };

  if (!data.tanggal) return alert("⚠️ Tanggal wajib diisi!");
  if (!data.nama)    return alert("⚠️ Nama PPA wajib diisi!");

  var btn = document.getElementById("btnSimpanCPPT");
  btn.disabled = true;

  if (cpptEditIndex >= 0) {
    btn.textContent = "⏳ Mengupdate...";
    var payload = Object.assign({}, data, cpptEditKey);
    google.script.run
      .withSuccessHandler(function(res) {
        btn.disabled = false;
        if (res.success) {
          cpptList[cpptEditIndex] = {
            NoRM:       currentPasien.NoRM,
            NamaPasien: currentPasien.Nama,
            Tanggal:    data.tanggal,
            Jam:        data.jam,
            Profesi:    data.profesi,
            NamaPPA:    data.nama,
            Subjektif:  data.subjektif,
            Objektif:   data.objektif,
            Assessment: data.assessment,
            Planning:   data.planning,
            Instruksi:  data.instruksi,
            Verifikasi: data.verifikasi,
            _edited:    true,
          };
          toast("✅ CPPT diperbarui!");
          cpptEditIndex = -1; cpptEditKey = null;
          batalEditCPPT();
          renderCPPTList();
        } else {
          toast("⚠️ " + (res.message || "Gagal update"));
          btn.textContent = "🔄 Update Catatan";
        }
      })
      .withFailureHandler(function(err) {
        btn.disabled = false;
        btn.textContent = "🔄 Update Catatan";
        toast("❌ " + (err.message || err));
      })
      .updateCPPT(payload);

  } else {
    btn.textContent = "⏳ Menyimpan...";
    google.script.run
      .withSuccessHandler(function() {
        btn.disabled = false;
        btn.textContent = "💾 Simpan";
        cpptList.unshift({
          NoRM:       currentPasien.NoRM,
          NamaPasien: currentPasien.Nama,
          Tanggal:    data.tanggal,
          Jam:        data.jam,
          Profesi:    data.profesi,
          NamaPPA:    data.nama,
          Subjektif:  data.subjektif,
          Objektif:   data.objektif,
          Assessment: data.assessment,
          Planning:   data.planning,
          Instruksi:  data.instruksi,
          Verifikasi: data.verifikasi,
        });
        batalEditCPPT();
        renderCPPTList();
        toast("✅ CPPT tersimpan!");
      })
      .withFailureHandler(function(err) {
        btn.disabled = false;
        btn.textContent = "💾 Simpan";
        toast("❌ " + (err.message || err));
      })
      .simpanCPPT(data);
  }
}

function renderCPPTList() {
  var el = document.getElementById("cpptList");
  if (!el) return;

  function normJam(val) {
    if (!val) return "-";
    val = String(val).trim();
    if (val.includes("1899") || val.includes("1900")) {
      var m = val.match(/(\d{2}:\d{2})/); return m ? m[1] : "-";
    }
    var p = val.split(":");
    if (p.length >= 2) return p[0].padStart(2,"0") + ":" + p[1].padStart(2,"0");
    return val;
  }

  if (!cpptList.length) {
    el.innerHTML = '<div style="text-align:center;padding:40px;color:#bbb">' +
      '<div style="font-size:40px">📋</div><p>Belum ada catatan</p></div>';
    return;
  }

  el.innerHTML = cpptList.map(function(e, i) {
    var profesi = e.Profesi   || e.profesi   || "?";
    var col     = PCOL[profesi] || "#555";
    var S   = e.Subjektif  || e.subjektif  || "";
    var O   = e.Objektif   || e.objektif   || "";
    var A   = e.Assessment || e.assessment || "";
    var P   = e.Planning   || e.planning   || "";
    var tgl = e.Tanggal    || e.tanggal    || "";
    var jam = normJam(e.Jam || e.jam || "");
    var nama = e.NamaPPA   || e.nama       || "-";
    var editedBadge = e._edited
      ? '<span style="font-size:10px;background:#fef9c3;color:#ca8a04;border:1px solid #fde047;' +
        'padding:1px 7px;border-radius:10px;margin-left:6px">✏️ diedit</span>'
      : "";

    function soCard(huruf, isi, warna) {
      if (!isi) return "";
      return '<div style="background:' + warna + '11;border-left:3px solid ' + warna + ';' +
        'padding:6px 10px;border-radius:0 6px 6px 0">' +
        '<div style="font-size:11px;font-weight:bold;color:' + warna + ';margin-bottom:4px">' + huruf + '</div>' +
        '<div style="font-size:13px;white-space:pre-wrap">' + isi + '</div></div>';
    }

    return '<div style="display:flex;gap:12px;margin-bottom:14px;align-items:flex-start">' +
      '<div style="width:40px;height:40px;border-radius:50%;background:' + col + ';color:white;' +
        'display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:bold;flex-shrink:0">' +
        profesi.slice(0,2).toUpperCase() + '</div>' +
      '<div style="flex:1;border:1.5px solid #e0e0e0;border-radius:10px;overflow:hidden">' +
        '<div style="background:' + col + '11;padding:8px 14px;border-bottom:1px solid #f0f0f0;' +
          'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
            '<span style="background:' + col + ';color:white;padding:2px 8px;border-radius:10px;' +
              'font-size:11px;font-weight:bold">' + profesi + '</span>' +
            '<b style="font-size:13px">' + nama + '</b>' +
            '<span style="font-size:12px;color:#888">📅 ' + tgl + ' 🕐 ' + jam + '</span>' +
            editedBadge +
          '</div>' +
          '<button onclick="editCPPT(' + i + ')" ' +
            'style="background:#eff6ff;color:#2563eb;border:1.5px solid #bfdbfe;padding:5px 14px;' +
            'border-radius:7px;cursor:pointer;font-size:11px;font-weight:700;font-family:inherit">' +
            '✏️ Edit</button>' +
        '</div>' +
        '<div style="padding:12px;display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
          soCard("S — Subjektif",  S, "#1a73e8") +
          soCard("O — Objektif",   O, "#0277bd") +
          soCard("A — Assessment", A, "#2e7d32") +
          soCard("P — Planning",   P, "#7b1fa2") +
        '</div>' +
      '</div>' +
    '</div>';
  }).join("");
}

// ────────────────────────────────────────────────────────────────
// TAB 4 — DISCHARGE PLANNING
// ────────────────────────────────────────────────────────────────
function renderDischarge(el) {
  el.innerHTML =
  '<div style="padding:20px">' +
    '<h3 style="color:#1a73e8;margin:0 0 6px;font-size:16px">🏠 Discharge Planning</h3>' +
    '<p style="font-size:12px;color:#888;margin:0 0 14px">Pasien: <b>' + currentPasien.Nama + '</b> | ' + currentPasien.NoRM + '</p>' +
    '<div id="dcStatusBar" style="padding:10px 14px;border-radius:10px;margin-bottom:12px;font-size:13px;' +
      'font-weight:600;background:rgba(255,193,7,.08);color:#856404;border:1px solid rgba(255,193,7,.3)">' +
      '⏳ Memuat data discharge planning...' +
    '</div><hr>' +

    sec("1. Rencana Pemulangan","#1a73e8") +
    '<div class="grid2">' +
      row("Tgl Rencana Pulang", inp("dcTgl","","date")) +
      row("Kondisi Pulang",     '<div class="radio-wrap">' + radioG("dcKondisi",["Baik","Sedang","Buruk","APS","Meninggal"],"Baik") + '</div>') +
      row("Cara Pulang",        '<div class="radio-wrap">' + radioG("dcCara",["Pulang biasa","Rujuk","Pulang paksa"],"Pulang biasa") + '</div>') +
      row("Transportasi",       '<div class="radio-wrap">' + radioG("dcTransport",["Kendaraan pribadi","Ambulans","Ojek/taxi"],"Kendaraan pribadi") + '</div>') +
      row("Diantar oleh",       '<div class="radio-wrap">' + radioG("dcPengantar",["Keluarga","Sendiri","Petugas RS"],"Keluarga") + '</div>') +
      row("Tujuan Pulang",      '<div class="radio-wrap">' + radioG("dcTujuan",["Rumah","Panti","RS Lain","Lain-lain"],"Rumah") + '</div>') +
    '</div>' +

    sec("2. Obat Pulang","#34a853") +
    '<div style="display:grid;grid-template-columns:2fr 1fr 1fr 1fr auto;gap:8px;margin-bottom:8px;align-items:end">' +
      '<div><label class="sl">Nama Obat</label><input id="obNama" class="finp" placeholder="Nama obat..."></div>' +
      '<div><label class="sl">Dosis</label><input id="obDosis" class="finp" placeholder="mg"></div>' +
      '<div><label class="sl">Frekuensi</label><input id="obFrek" class="finp" placeholder="3x1"></div>' +
      '<div><label class="sl">Rute</label><input id="obRute" class="finp" placeholder="Oral"></div>' +
      '<button onclick="tambahObatDC()" class="btn-primary" style="margin-top:18px">+ Tambah</button>' +
    '</div>' +
    '<div id="obatPulangList"></div>' +

    sec("3. Jadwal Kontrol","#e65100") +
    '<div class="grid2">' +
      row("Poliklinik",     inp("dcPoli","Nama poliklinik")) +
      row("Jadwal Kontrol", inp("dcJadwal","","date")) +
      row("Dokter Kontrol", inp("dcDokter","Nama dokter")) +
    '</div>' +

    sec("4. Edukasi","#0277bd") +
    row("Pemahaman Pasien",   '<div class="radio-wrap">' + radioG("dcPemPasien",["Baik","Cukup","Kurang"],"Baik") + '</div>') +
    row("Pemahaman Keluarga", '<div class="radio-wrap">' + radioG("dcPemKel",["Baik","Cukup","Kurang"],"Baik") + '</div>') +

    sec("5. Petugas & Catatan","#455a64") +
    row("Nama Petugas", inp("dcPetugas","Nama perawat/PPA")) +
    row("Catatan",      txt("dcCatatan",3,"Catatan tambahan...")) +

    '<button onclick="simpanDischarge()" class="btn-save" id="btnSimpanDC">💾 Simpan Discharge Planning</button>' +
  '</div>';

  window._obatDC = [];
  renderObatDCList();

  google.script.run
    .withSuccessHandler(function(dataList) {
      var bar = document.getElementById("dcStatusBar");
      if (!dataList || !dataList.length) {
        if (bar) {
          bar.style.cssText = "padding:10px 14px;border-radius:10px;margin-bottom:12px;font-size:13px;" +
            "font-weight:600;background:transparent;color:#888;border:1px solid #ddd";
          bar.textContent = "📝 Belum ada data discharge planning — silakan isi dan simpan.";
        }
        return;
      }
      var d = dataList[dataList.length - 1];
      function toInputDate(val) {
        if (!val) return ""; val = String(val).trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
        var p = val.split("/");
        if (p.length === 3 && p[2].length === 4)
          return p[2] + "-" + p[1].padStart(2,"0") + "-" + p[0].padStart(2,"0");
        return val;
      }
      function setVal(id, val) {
        var el = document.getElementById(id);
        if (el && val != null && String(val).trim() !== "") el.value = String(val).trim();
      }
      function setRadioVal(name, val) {
        if (!val || !String(val).trim()) return;
        var el = document.querySelector('input[name="' + name + '"][value="' + String(val).trim() + '"]');
        if (el) el.checked = true;
      }

      var tglEl = document.getElementById("dcTgl");
      if (tglEl) tglEl.value = toInputDate(d.TglRencana || "");
      setRadioVal("dcKondisi",   d.KondisiPulang);
      setRadioVal("dcCara",      d.CaraPulang);
      setRadioVal("dcTransport", d.Transportasi);
      setRadioVal("dcPengantar", d.Pengantar);
      setRadioVal("dcTujuan",    d.TujuanPulang);
      setVal("dcPoli",    d.KontrolPoli);
      var jadwalEl = document.getElementById("dcJadwal");
      if (jadwalEl) jadwalEl.value = toInputDate(d.JadwalKontrol || "");
      setVal("dcDokter",  d.DokterKontrol);
      setRadioVal("dcPemPasien", d.PemahamanPasien);
      setRadioVal("dcPemKel",    d.PemahamanKeluarga);
      setVal("dcPetugas", d.NamaPetugas);
      setVal("dcCatatan", d.Catatan);
      try {
        var obatArr = JSON.parse(d.ObatPulang || "[]");
        if (Array.isArray(obatArr) && obatArr.length) {
          window._obatDC = obatArr;
          renderObatDCList();
        }
      } catch(e) {}

      if (bar) {
        bar.style.cssText = "padding:10px 14px;border-radius:10px;margin-bottom:12px;font-size:13px;" +
          "font-weight:600;background:rgba(74,222,128,.08);color:#15803d;border:1px solid rgba(74,222,128,.3)";
        bar.textContent = "✅ Data discharge planning berhasil dimuat";
      }
      var btn = document.getElementById("btnSimpanDC");
      if (btn) btn.textContent = "🔄 Update Discharge Planning";
    })
    .withFailureHandler(function(err) {
      var bar = document.getElementById("dcStatusBar");
      if (bar) {
        bar.style.cssText = "padding:10px 14px;border-radius:10px;margin-bottom:12px;font-size:13px;" +
          "font-weight:600;color:#c62828;border:1px solid #fecdd3;background:#fff1f2";
        bar.textContent = "⚠️ Gagal memuat data: " + (err.message || err);
      }
    })
    .getDischargeByRM(currentPasien.NoRM);
}

function tambahObatDC() {
  var nama = vv("obNama"); if (!nama) return;
  window._obatDC = window._obatDC || [];
  window._obatDC.push({ nama: nama, dosis: vv("obDosis"), frekuensi: vv("obFrek"), rute: vv("obRute") });
  ["obNama","obDosis","obFrek","obRute"].forEach(function(id) {
    var el = document.getElementById(id); if (el) el.value = "";
  });
  renderObatDCList();
}

function renderObatDCList() {
  var el = document.getElementById("obatPulangList"); if (!el) return;
  var list = window._obatDC || [];
  if (!list.length) {
    el.innerHTML = '<p style="color:#bbb;font-size:13px;text-align:center;padding:10px">Belum ada obat pulang</p>';
    return;
  }
  el.innerHTML = '<table class="tbl"><thead><tr><th>No</th><th>Nama Obat</th><th>Dosis</th><th>Frekuensi</th><th>Rute</th><th></th></tr></thead><tbody>' +
    list.map(function(o, i) {
      return '<tr><td>' + (i+1) + '</td><td><b>' + o.nama + '</b></td><td>' + o.dosis + '</td>' +
        '<td>' + o.frekuensi + '</td><td>' + o.rute + '</td>' +
        '<td><button onclick="hapusObatDC(' + i + ')" style="background:#fce8e6;color:#c62828;' +
        'border:none;padding:2px 8px;border-radius:4px;cursor:pointer;font-size:11px">Hapus</button></td></tr>';
    }).join("") +
  '</tbody></table>';
}

function hapusObatDC(i) { window._obatDC.splice(i, 1); renderObatDCList(); }

function simpanDischarge() {
  var data = {
    noRM: currentPasien.NoRM, namaPasien: currentPasien.Nama,
    tglRencana: vv("dcTgl"), kondisiPulang: getRadio("dcKondisi"), caraPulang: getRadio("dcCara"),
    transportasi: getRadio("dcTransport"), pengantar: getRadio("dcPengantar"), tujuanPulang: getRadio("dcTujuan"),
    kontrolPoliklinik: vv("dcPoli"), jadwalKontrol: vv("dcJadwal"), dokterKontrol: vv("dcDokter"),
    pemahamanPasien: getRadio("dcPemPasien"), pemahamanKeluarga: getRadio("dcPemKel"),
    namaPetugas: vv("dcPetugas"), catatan: vv("dcCatatan"),
    obatPulang: window._obatDC || [], perluRujukan: "Tidak", tujuanRujukan: "",
  };
  var btn = document.getElementById("btnSimpanDC");
  if (btn) { btn.disabled = true; btn.textContent = "⏳ Menyimpan..."; }
  google.script.run
    .withSuccessHandler(function() {
      if (btn) { btn.disabled = false; btn.textContent = "🔄 Update Discharge Planning"; }
      toast("✅ Discharge Planning tersimpan!");
    })
    .withFailureHandler(function(err) {
      if (btn) { btn.disabled = false; btn.textContent = "💾 Simpan Discharge Planning"; }
      toast("❌ Gagal: " + (err.message || err));
    })
    .simpanDischarge(data);
}

// ────────────────────────────────────────────────────────────────
// TAB 5 — RIWAYAT PEMERIKSAAN
// ────────────────────────────────────────────────────────────────
var riwayatList = [];
var RKATEGORI = [
  { id:"lab",       label:"🧪 Lab",       color:"#1a73e8" },
  { id:"radiologi", label:"🩻 Radiologi", color:"#7b1fa2" },
  { id:"ekg",       label:"❤️ EKG",       color:"#c62828" },
  { id:"usg",       label:"🔊 USG",       color:"#0277bd" },
  { id:"patologi",  label:"🔬 Patologi",  color:"#558b2f" },
  { id:"lain",      label:"📄 Lain-lain", color:"#e65100" },
];

function renderRiwayat(el) {
  el.innerHTML =
  '<div style="padding:20px">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">' +
      '<h3 style="color:#1a73e8;margin:0;font-size:16px">🕐 Riwayat Pemeriksaan</h3>' +
      '<button onclick="toggleFormRiwayat()" id="btnRiwayat" class="btn-primary">+ Upload Hasil</button>' +
    '</div>' +

    '<div id="formRiwayat" style="display:none;background:#f8faff;border:1.5px solid #c5d8fc;' +
      'border-radius:12px;padding:18px;margin-bottom:16px">' +
      '<div class="grid3">' +
        '<div><label class="sl">Tanggal</label>' +
          '<input id="rwTgl" type="date" class="finp"></div>' +
        '<div><label class="sl">Kategori</label>' +
          '<select id="rwKat" class="finp">' +
          RKATEGORI.map(function(k) { return '<option value="' + k.id + '">' + k.label + '</option>'; }).join("") +
          '</select></div>' +
        '<div><label class="sl">Nama Pemeriksaan</label>' +
          '<input id="rwJudul" class="finp" placeholder="Darah lengkap, Thorax PA..."></div>' +
      '</div>' +
      '<div style="margin:10px 0">' +
        '<label class="sl">Keterangan / Interpretasi</label>' +
        '<textarea id="rwKet" class="finp" rows="2" placeholder="Hasil interpretasi..."></textarea>' +
      '</div>' +
      '<div id="dropZone" ' +
        'ondragover="event.preventDefault();this.style.borderColor=\'#1a73e8\'" ' +
        'ondragleave="this.style.borderColor=\'#bbb\'" ' +
        'ondrop="handleDrop(event)" ' +
        'onclick="document.getElementById(\'fileInput\').click()" ' +
        'style="border:2px dashed #bbb;border-radius:10px;padding:28px;text-align:center;' +
          'cursor:pointer;background:#fafafa;transition:all 0.2s">' +
        '<input id="fileInput" type="file" accept="image/*,.pdf,.doc,.docx,.xls,.xlsx" ' +
          'style="display:none" onchange="handleFileSelect(this.files[0])">' +
        '<div id="dropContent">' +
          '<div style="font-size:36px;margin-bottom:8px">☁️</div>' +
          '<p style="font-size:14px;color:#555;font-weight:bold">Drag & drop atau klik untuk upload</p>' +
          '<p style="font-size:12px;color:#999">JPG, PNG, PDF, DOC, XLS (maks 4MB)</p>' +
        '</div>' +
      '</div>' +
      '<div id="rwUploadProgress" style="display:none;margin-top:8px;font-size:12px;color:#1a73e8;font-weight:600"></div>' +
      '<div style="display:flex;gap:10px;margin-top:12px">' +
        '<button onclick="simpanRiwayat()" id="btnSimpanRw" class="btn-primary">💾 Simpan</button>' +
        '<button onclick="toggleFormRiwayat()" class="btn-sec">Batal</button>' +
      '</div>' +
    '</div>' +

    '<div id="rwFilter" style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap">' +
      '<button onclick="filterRiwayat(\'semua\',this)" class="filter-btn active">Semua</button>' +
      RKATEGORI.map(function(k) {
        return '<button onclick="filterRiwayat(\'' + k.id + '\',this)" class="filter-btn" ' +
          'style="display:none" id="fBtn_' + k.id + '">' + k.label + '</button>';
      }).join("") +
    '</div>' +

    '<div id="rwLoadingMsg" style="text-align:center;padding:20px;color:#888;font-size:13px">' +
      '⏳ Memuat riwayat pemeriksaan...' +
    '</div>' +
    '<div id="rwGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px"></div>' +

    '<div id="rwPreview" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.75);' +
      'z-index:300;align-items:center;justify-content:center;padding:20px">' +
      '<div style="background:white;border-radius:14px;width:90%;max-width:800px;max-height:90vh;' +
        'display:flex;flex-direction:column;overflow:hidden">' +
        '<div id="rwPreviewHdr" style="padding:12px 16px;border-bottom:1px solid #eee;' +
          'display:flex;justify-content:space-between;align-items:center"></div>' +
        '<div id="rwPreviewBody" style="flex:1;overflow:auto;padding:16px"></div>' +
      '</div>' +
    '</div>' +
  '</div>';

  document.getElementById("rwTgl").value = new Date().toISOString().split("T")[0];
  window._rwFile = null;

  google.script.run
    .withSuccessHandler(function(data) {
      riwayatList = (data || []).map(function(r) {
        if (r.FileBase64 && r.TipeFile) {
          try {
            var byteStr = atob(r.FileBase64);
            var ab = new ArrayBuffer(byteStr.length);
            var ia = new Uint8Array(ab);
            for (var i = 0; i < byteStr.length; i++) ia[i] = byteStr.charCodeAt(i);
            var blob = new Blob([ab], { type: r.TipeFile });
            r._blobUrl = URL.createObjectURL(blob);
          } catch(e) { r._blobUrl = ""; }
        }
        return r;
      });
      document.getElementById("rwLoadingMsg").style.display = "none";
      riwayatList.forEach(function(r) {
        var btn = document.getElementById("fBtn_" + r.Kategori);
        if (btn) btn.style.display = "inline-block";
      });
      renderRwGrid("semua");
    })
    .withFailureHandler(function() {
      document.getElementById("rwLoadingMsg").textContent = "⚠️ Gagal memuat riwayat.";
    })
    .getRiwayatByRM(currentPasien.NoRM);
}

function toggleFormRiwayat() {
  var f = document.getElementById("formRiwayat");
  f.style.display = f.style.display === "none" ? "block" : "none";
  if (f.style.display === "block") {
    window._rwFile = null;
    document.getElementById("dropContent").innerHTML =
      '<div style="font-size:36px">☁️</div>' +
      '<p style="font-size:14px;color:#555;font-weight:bold">Drag & drop atau klik upload</p>' +
      '<p style="font-size:12px;color:#999">JPG, PNG, PDF, DOC, XLS (maks 4MB)</p>';
  }
}

function handleDrop(e) {
  e.preventDefault();
  document.getElementById("dropZone").style.borderColor = "#bbb";
  handleFileSelect(e.dataTransfer.files[0]);
}

function handleFileSelect(file) {
  if (!file) return;
  if (file.size > 4 * 1024 * 1024) {
    alert("⚠️ File terlalu besar! Maksimal 4MB.");
    return;
  }
  var reader = new FileReader();
  reader.onload = function(ev) {
    var base64 = ev.target.result.split(",")[1];
    window._rwFile = {
      name:    file.name,
      type:    file.type,
      base64:  base64,
      blobUrl: URL.createObjectURL(file),
    };
    var dc = document.getElementById("dropContent");
    var isImg = file.type.startsWith("image/");
    dc.innerHTML = isImg
      ? '<img src="' + window._rwFile.blobUrl + '" style="max-height:120px;border-radius:8px;margin-bottom:8px"><br>' +
        '<span style="font-size:13px;color:#1a73e8;font-weight:bold">' + file.name + '</span>'
      : '<div style="font-size:40px">' + (file.type === "application/pdf" ? "📄" : "📎") + '</div>' +
        '<p style="color:#1a73e8;font-weight:bold">' + file.name + '</p>';
  };
  reader.readAsDataURL(file);
}

function simpanRiwayat() {
  if (!vv("rwJudul"))  return alert("Nama pemeriksaan wajib diisi!");
  if (!window._rwFile) return alert("File wajib diupload!");

  var katId = vv("rwKat");
  var kat   = RKATEGORI.find(function(k) { return k.id === katId; });
  var btn   = document.getElementById("btnSimpanRw");
  var prog  = document.getElementById("rwUploadProgress");

  btn.disabled = true;
  btn.textContent = "⏳ Menyimpan...";
  if (prog) { prog.style.display = "block"; prog.textContent = "⏳ Mengunggah file ke server..."; }

  var dataRw = {
    idRiwayat:  "RW-" + Date.now(),
    noRM:       currentPasien.NoRM,
    namaPasien: currentPasien.Nama,
    tanggal:    vv("rwTgl"),
    kategori:   katId,
    katLabel:   kat ? kat.label : katId,
    judul:      vv("rwJudul"),
    keterangan: vv("rwKet"),
    namaFile:   window._rwFile.name,
    tipeFile:   window._rwFile.type,
    fileBase64: window._rwFile.base64,
  };

  google.script.run
    .withSuccessHandler(function(res) {
      btn.disabled = false; btn.textContent = "💾 Simpan";
      if (prog) prog.style.display = "none";
      if (res.success) {
        riwayatList.unshift(Object.assign({
          IDRiwayat: dataRw.idRiwayat,
          NoRM:      dataRw.noRM,
          Tanggal:   dataRw.tanggal,
          Kategori:  dataRw.kategori,
          KatLabel:  dataRw.katLabel,
          Judul:     dataRw.judul,
          Keterangan:dataRw.keterangan,
          NamaFile:  dataRw.namaFile,
          TipeFile:  dataRw.tipeFile,
          _blobUrl:  window._rwFile.blobUrl,
        }, {}));
        var fBtn = document.getElementById("fBtn_" + katId);
        if (fBtn) fBtn.style.display = "inline-block";
        toggleFormRiwayat();
        window._rwFile = null;
        renderRwGrid("semua");
        toast("✅ File berhasil disimpan!");
      } else {
        toast("❌ Gagal: " + (res.message || "Error"));
      }
    })
    .withFailureHandler(function(err) {
      btn.disabled = false; btn.textContent = "💾 Simpan";
      if (prog) prog.style.display = "none";
      toast("❌ Gagal upload: " + (err.message || err));
    })
    .simpanRiwayat(dataRw);
}

function filterRiwayat(kat, btn) {
  document.querySelectorAll(".filter-btn").forEach(function(b) { b.classList.remove("active"); });
  btn.classList.add("active");
  renderRwGrid(kat);
}

function renderRwGrid(kat) {
  var data = kat === "semua" ? riwayatList : riwayatList.filter(function(f) { return f.Kategori === kat; });
  var el   = document.getElementById("rwGrid"); if (!el) return;
  if (!data.length) {
    el.innerHTML = '<div style="text-align:center;padding:40px;color:#bbb;grid-column:1/-1">' +
      '<div style="font-size:40px">📂</div><p>Belum ada file</p></div>';
    return;
  }
  el.innerHTML = data.map(function(f) {
    var id      = f.IDRiwayat || f.idRiwayat || "";
    var tipe    = f.TipeFile  || f.tipeFile  || "";
    var blobUrl = f._blobUrl  || "";
    var katCol  = (RKATEGORI.find(function(k) { return k.id === (f.Kategori || f.kategori); }) || {}).color || "#888";
    var katLbl  = f.KatLabel  || f.katLabel  || f.Kategori || "";
    var judul   = f.Judul     || f.judul     || "-";
    var tgl     = f.Tanggal   || f.tanggal   || "-";
    var namaFile= f.NamaFile  || f.namaFile  || "";

    var thumbHtml = blobUrl && tipe.startsWith("image/")
      ? '<img src="' + blobUrl + '" style="width:100%;height:100%;object-fit:cover">'
      : '<div style="text-align:center"><div style="font-size:44px">' +
        (tipe === "application/pdf" ? "📄" : "📎") +
        '</div><div style="font-size:11px;color:#888;padding:0 8px;overflow:hidden;' +
        'text-overflow:ellipsis;white-space:nowrap">' + namaFile + '</div></div>';

    return '<div style="border:1.5px solid #e0e0e0;border-radius:10px;overflow:hidden;' +
      'background:white;box-shadow:0 2px 6px rgba(0,0,0,0.06)">' +
      '<div onclick="bukaPreviewRw(\'' + id + '\')" ' +
        'style="height:120px;background:#f5f5f5;display:flex;align-items:center;justify-content:center;' +
        'cursor:pointer;overflow:hidden;position:relative">' +
        thumbHtml +
        '<div style="position:absolute;top:6px;left:6px;background:' + katCol + ';color:white;' +
          'padding:2px 7px;border-radius:10px;font-size:10px;font-weight:bold">' + katLbl + '</div>' +
      '</div>' +
      '<div style="padding:10px 12px">' +
        '<div style="font-weight:bold;font-size:13px;overflow:hidden;text-overflow:ellipsis;' +
          'white-space:nowrap;margin-bottom:3px">' + judul + '</div>' +
        '<div style="font-size:11px;color:#888;margin-bottom:8px">📅 ' + tgl + '</div>' +
        '<div style="display:flex;gap:6px">' +
          '<button onclick="bukaPreviewRw(\'' + id + '\')" ' +
            'style="flex:1;padding:5px;background:#e8f0fe;color:#1a73e8;border:none;' +
            'border-radius:5px;cursor:pointer;font-size:11px;font-weight:bold">👁 Lihat</button>' +
          '<button onclick="hapusRw(\'' + id + '\')" ' +
            'style="padding:5px 10px;background:#fce8e6;color:#c62828;border:none;' +
            'border-radius:5px;cursor:pointer;font-size:11px">🗑️</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join("");
}

function bukaPreviewRw(id) {
  var f = riwayatList.find(function(x) { return (x.IDRiwayat || x.idRiwayat) === id; });
  if (!f) return;
  var wrap = document.getElementById("rwPreview");
  wrap.style.display = "flex";
  var tipe    = f.TipeFile  || f.tipeFile  || "";
  var blobUrl = f._blobUrl  || "";
  var judul   = f.Judul     || f.judul     || "-";
  var tgl     = f.Tanggal   || f.tanggal   || "-";
  var ket     = f.Keterangan|| f.keterangan|| "";
  var namaFile= f.NamaFile  || f.namaFile  || "file";
  var katCol  = (RKATEGORI.find(function(k) { return k.id === (f.Kategori || f.kategori); }) || {}).color || "#888";
  var katLbl  = f.KatLabel  || f.katLabel  || "";

  document.getElementById("rwPreviewHdr").innerHTML =
    '<div>' +
      '<span style="background:' + katCol + ';color:white;padding:2px 8px;border-radius:8px;' +
        'font-size:11px;font-weight:bold;margin-right:8px">' + katLbl + '</span>' +
      '<b style="font-size:14px">' + judul + '</b>' +
      '<span style="font-size:12px;color:#888;margin-left:10px">📅 ' + tgl + '</span>' +
    '</div>' +
    '<button onclick="tutupPreviewRw()" style="background:none;border:none;font-size:22px;cursor:pointer;color:#666">✕</button>';

  var bodyHtml = ket
    ? '<div style="background:#f8f9fa;border-radius:8px;padding:10px 14px;margin-bottom:14px;' +
      'font-size:13px;border-left:4px solid #1a73e8"><b>Keterangan:</b> ' + ket + '</div>'
    : "";

  if (blobUrl) {
    if (tipe.startsWith("image/")) {
      bodyHtml += '<img src="' + blobUrl + '" style="width:100%;border-radius:8px">';
    } else if (tipe === "application/pdf") {
      bodyHtml += '<iframe src="' + blobUrl + '" style="width:100%;height:500px;border:none;border-radius:8px"></iframe>';
    } else {
      bodyHtml += '<div style="text-align:center;padding:40px"><div style="font-size:60px">📎</div>' +
        '<p style="font-weight:bold">' + namaFile + '</p>' +
        '<a href="' + blobUrl + '" download="' + namaFile + '" ' +
          'style="display:inline-block;margin-top:12px;padding:9px 20px;background:#1a73e8;' +
          'color:white;border-radius:8px;text-decoration:none">⬇️ Download</a></div>';
    }
  } else {
    bodyHtml += '<div style="text-align:center;padding:40px;color:#bbb">' +
      '<div style="font-size:48px">📂</div>' +
      '<p style="margin-top:8px">Preview tidak tersedia (file disimpan di server).</p>' +
      '<p style="font-size:12px;margin-top:4px">Nama file: ' + namaFile + '</p></div>';
  }

  document.getElementById("rwPreviewBody").innerHTML = bodyHtml;
}

function tutupPreviewRw() {
  document.getElementById("rwPreview").style.display = "none";
}

function hapusRw(id) {
  if (!confirm("Hapus file pemeriksaan ini?\nData akan dihapus permanen dari server.")) return;
  google.script.run
    .withSuccessHandler(function(res) {
      if (res.success) {
        riwayatList = riwayatList.filter(function(f) { return (f.IDRiwayat || f.idRiwayat) !== id; });
        renderRwGrid("semua");
        toast("🗑️ File berhasil dihapus");
      } else {
        toast("❌ Gagal hapus");
      }
    })
    .hapusRiwayat(id);
}

// ────────────────────────────────────────────────────────────────
// OPERAN JAGA
// ────────────────────────────────────────────────────────────────
var operanList   = [];
var operanEditId = null;

var IKP_OPTIONS = [
  "Plebitis","Transfusi reaksi","Risiko jatuh","Dekubitus",
  "Kesalahan obat (medication error)","Identifikasi pasien salah",
  "Infeksi luka operasi","Pneumonia ventilator (VAP)",
  "Infeksi saluran kemih (CAUTI)","Cedera akibat prosedur",
  "Reaksi alergi obat","Pasien kabur / meninggalkan RS",
  "Kekerasan pada pasien","Lain-lain"
];

function renderOperanDashboard() {
  var el = document.getElementById("operanSection");
  el.innerHTML =
  '<div style="padding:0">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px">' +
      '<div>' +
        '<h3 style="margin:0;font-size:16px;color:#00897b">🔄 Operan Jaga</h3>' +
        '<p style="margin:4px 0 0;font-size:12px;color:#888">Pencatatan serah terima dinas perawat</p>' +
      '</div>' +
      '<button onclick="showFormOperan(null)" class="btn-primary" style="background:#00897b;border-color:#00897b">' +
        '➕ Buat Operan Baru' +
      '</button>' +
    '</div>' +
    '<div id="formOperanWrap" style="display:none"></div>' +
    '<div id="operanListWrap">' +
      '<div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap">' +
        '<span style="font-size:13px;font-weight:700;color:#555;align-self:center">Filter Shift:</span>' +
        ['Semua','Pagi','Sore','Malam'].map(function(s, i) {
          return '<button onclick="filterOperan(\'' + s + '\',this)" ' +
            'style="padding:5px 14px;border-radius:20px;border:1.5px solid #ddd;' +
            'background:' + (i===0?'#00897b':'white') + ';color:' + (i===0?'white':'#555') + ';' +
            'font-size:12px;font-weight:600;cursor:pointer;font-family:inherit">' + s + '</button>';
        }).join('') +
      '</div>' +
      '<div id="operanCards"></div>' +
    '</div>' +
  '</div>';

  google.script.run
    .withSuccessHandler(function(data) { operanList = data || []; renderOperanCards(operanList); })
    .withFailureHandler(function()     { operanList = [];         renderOperanCards([]);         })
    .getAllOperan();
}

function filterOperan(shift, btn) {
  document.querySelectorAll("#operanListWrap button").forEach(function(b) {
    b.style.background = "white"; b.style.color = "#555";
  });
  btn.style.background = "#00897b"; btn.style.color = "white";
  renderOperanCards(shift === "Semua" ? operanList : operanList.filter(function(o) { return o.Shift === shift; }));
}

function renderOperanCards(data) {
  var el = document.getElementById("operanCards"); if (!el) return;
  if (!data.length) {
    el.innerHTML = '<div style="text-align:center;padding:40px;color:#bbb">' +
      '<div style="font-size:48px">🔄</div><p>Belum ada data operan jaga</p></div>';
    return;
  }
  var shiftCol = { Pagi:"#f57f17", Sore:"#1565c0", Malam:"#4a148c" };
  el.innerHTML = data.map(function(o) {
    var col = shiftCol[o.Shift] || "#555";
    var ikpArr = []; try { ikpArr = JSON.parse(o.M5IKP || "[]"); } catch(e) {}
    var total = Math.max(0, parseInt(o.M3JmlAwal||0)+parseInt(o.M3Baru||0)-parseInt(o.M3Meninggal||0)-parseInt(o.M3Pulang||0));
    return '<div style="border:1.5px solid #e0e0e0;border-radius:12px;overflow:hidden;margin-bottom:12px;' +
      'background:white;box-shadow:0 2px 8px rgba(0,0,0,.05)">' +
      '<div style="background:' + col + '15;border-bottom:1px solid ' + col + '30;padding:12px 16px;' +
        'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">' +
        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
          '<span style="background:' + col + ';color:white;padding:3px 12px;border-radius:12px;font-size:12px;font-weight:bold">' + (o.Shift||"-") + '</span>' +
          '<b style="font-size:14px">📅 ' + (o.Tanggal||"-") + '</b>' +
          '<span style="font-size:12px;color:#888">🏥 ' + (o.Ruangan||"-") + '</span>' +
          '<span style="background:' + (o.StatusOperan==='Selesai'?'#e8f5e9':'#fff3e0') + ';' +
            'color:' + (o.StatusOperan==='Selesai'?'#2e7d32':'#e65100') + ';' +
            'padding:2px 10px;border-radius:10px;font-size:11px;font-weight:700">' + (o.StatusOperan||"Draft") + '</span>' +
        '</div>' +
        '<div style="display:flex;gap:6px">' +
          '<button onclick="showFormOperan(\'' + o.IDOperan + '\')" ' +
            'style="padding:5px 14px;background:#fff3e0;color:#e65100;border:1.5px solid #ffcc80;' +
            'border-radius:7px;cursor:pointer;font-size:12px;font-weight:600;font-family:inherit">✏️ Edit</button>' +
          '<button onclick="lihatDetailOperan(\'' + o.IDOperan + '\')" ' +
            'style="padding:5px 14px;background:#e8f0fe;color:#1a73e8;border:none;' +
            'border-radius:7px;cursor:pointer;font-size:12px;font-weight:600">👁 Lihat</button>' +
        '</div>' +
      '</div>' +
      '<div style="padding:12px 16px;display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px">' +
        [
          {icon:"👩‍⚕️", val:o.M1JmlPerawat||0, lbl:"Perawat Dinas", col:"#1a73e8"},
          {icon:"🛏",   val:total,              lbl:"Total Pasien",  col:"#2e7d32"},
          {icon:"🏥",   val:o.M4BPJS||0,        lbl:"BPJS",         col:"#7b1fa2"},
          {icon:"💰",   val:o.M4Umum||0,         lbl:"Umum",         col:"#e65100"},
        ].map(function(x) {
          return '<div style="text-align:center;padding:8px;background:#f8f9fa;border-radius:8px">' +
            '<div style="font-size:20px">' + x.icon + '</div>' +
            '<div style="font-size:18px;font-weight:bold;color:' + x.col + '">' + x.val + '</div>' +
            '<div style="font-size:11px;color:#888">' + x.lbl + '</div></div>';
        }).join('') +
        (o.M3Pulang && parseInt(o.M3Pulang) > 0
          ? '<div style="text-align:center;padding:8px;background:#f8f9fa;border-radius:8px">' +
            '<div style="font-size:20px">🏠</div>' +
            '<div style="font-size:18px;font-weight:bold;color:#9c27b0">' + o.M3Pulang + '</div>' +
            '<div style="font-size:11px;color:#888">Pasien Pulang</div></div>' : '') +
        (ikpArr.length
          ? '<div style="grid-column:1/-1;padding:6px 10px;background:#fce8e6;border-radius:8px;border-left:3px solid #c62828">' +
            '<span style="font-size:11px;font-weight:bold;color:#c62828">⚠️ IKP: </span>' +
            '<span style="font-size:12px;color:#555">' + ikpArr.join(", ") + '</span>' +
            (o.M5Ket ? '<div style="font-size:12px;color:#555;margin-top:4px"><b>Keterangan:</b> ' + o.M5Ket + '</div>' : '') +
            '</div>' : '') +
        '<div style="grid-column:1/-1;border-top:1px solid #f0f0f0;padding-top:8px;font-size:12px;color:#888">' +
          '<b>Pemberi:</b> ' + (o.TTDPemberi||"-") + ' &nbsp;→&nbsp; <b>Penerima:</b> ' + (o.TTDPenerima||"-") +
        '</div>' +
      '</div>' +
    '</div>';
  }).join("");
}

function showFormOperan(idOperan) {
  var wrap = document.getElementById("formOperanWrap");
  wrap.style.display = "block";
  if (idOperan) {
    operanEditId = idOperan;
    var o = operanList.find(function(x) { return x.IDOperan === idOperan || String(x.IDOperan) === String(idOperan); });
    wrap.innerHTML = _buildFormOperan(o || {});
    _initFormOperan();
    if (o) _isikanFormOperan(o);
  } else {
    operanEditId = null;
    wrap.innerHTML = _buildFormOperan({});
    _initFormOperan();
  }
  wrap.scrollIntoView({ behavior:"smooth", block:"start" });
}

function _isikanFormOperan(o) {
  function set(id, val) { var el = document.getElementById(id); if (el && val != null) el.value = String(val); }
  function toInputDate(val) {
    if (!val) return ""; val = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
    var p = val.split("/");
    if (p.length === 3 && p[2].length === 4) return p[2]+"-"+p[1].padStart(2,"0")+"-"+p[0].padStart(2,"0");
    return val;
  }
  var tglEl = document.getElementById("ojTgl");
  if (tglEl) tglEl.value = toInputDate(o.Tanggal || "");
  set("ojShift",   o.Shift   || "Pagi");
  set("ojRuangan", o.Ruangan || "");
  try { window._m1Perawat = JSON.parse(o.M1NamaPerawat || "[]"); } catch(e) { window._m1Perawat = []; }
  set("ojM1Jml", o.M1JmlPerawat || window._m1Perawat.length);
  renderM1Chips();
  try { window._m2Alat = JSON.parse(o.M2Alat || "[]"); } catch(e) { window._m2Alat = []; }
  renderM2Table();
  set("ojM3Awal",      o.M3JmlAwal   || "");
  set("ojM3Baru",      o.M3Baru      || "");
  set("ojM3Meninggal", o.M3Meninggal || "");
  set("ojM3Pulang",    o.M3Pulang    || "");
  set("ojM3Minimal",   o.M3Minimal   || "");
  set("ojM3Parsial",   o.M3Parsial   || "");
  set("ojM3Total",     o.M3Total     || "");
  set("ojM3Ket",       o.M3Ket       || "");
  updateM3Total();
  set("ojM4BPJS", o.M4BPJS || "");
  set("ojM4Umum",  o.M4Umum  || "");
  set("ojM4Ket",   o.M4Ket   || "");
  set("ojM5Ket",   o.M5Ket   || "");
  var ikpArr = []; try { ikpArr = JSON.parse(o.M5IKP || "[]"); } catch(e) {}
  document.querySelectorAll("input[name='ikpItem']").forEach(function(cb) {
    cb.checked = ikpArr.includes(cb.value);
    styleIKPLabel(cb);
  });
  set("ojTTDPemberi",  o.TTDPemberi  || "");
  set("ojTTDPenerima", o.TTDPenerima || "");
  var hdr = document.querySelector("#formOperanWrap .oj-form-title");
  if (hdr) hdr.textContent = "✏️ Edit Operan Jaga — " + (o.Shift||"") + " " + (o.Tanggal||"");

  // Muat kembali gambar tanda tangan jika ada (fitur tambahan)
  function loadSig(canvasId, imgData) {
    if (!imgData) return;
    var c = document.getElementById(canvasId);
    if (!c) return;
    var ctx = c.getContext("2d");
    var img = new Image();
    img.onload = function() { ctx.drawImage(img, 0, 0, c.width, c.height); };
    img.src = imgData;
  }
  setTimeout(function() {
    loadSig("canvasPemberi",  o.TTDPemberiImg);
    loadSig("canvasPenerima", o.TTDPenerimaImg);
  }, 60);
}

function _buildFormOperan(d) {
  var now = new Date();
  function toIso(val) {
    if (!val) return now.toISOString().split("T")[0];
    val = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
    var p = val.split("/");
    if (p.length === 3 && p[2].length === 4) return p[2]+"-"+p[1].padStart(2,"0")+"-"+p[0].padStart(2,"0");
    return now.toISOString().split("T")[0];
  }
  var isEdit = !!d.IDOperan;
  return (
  '<div style="border:2px solid #00897b33;border-radius:14px;overflow:hidden;margin-bottom:20px;' +
    'background:white;box-shadow:0 4px 16px rgba(0,137,123,.1)">' +
    '<div style="background:linear-gradient(135deg,#00897b,#00695c);padding:16px 20px;' +
      'display:flex;justify-content:space-between;align-items:center">' +
      '<div>' +
        '<h3 class="oj-form-title" style="color:white;margin:0;font-size:16px">' +
          (isEdit ? "✏️ Edit Operan Jaga" : "🔄 Form Operan Jaga Baru") + '</h3>' +
        '<p style="color:#b2dfdb;margin:4px 0 0;font-size:12px">Isi semua bagian M1 hingga M5 dan tanda tangan</p>' +
      '</div>' +
      '<button onclick="tutupFormOperan()" style="background:rgba(255,255,255,.2);color:white;' +
        'border:none;border-radius:8px;padding:6px 14px;cursor:pointer;font-size:13px">✕ Tutup</button>' +
    '</div>' +
    '<div style="padding:20px">' +

      '<div style="background:#f0fdf4;border:1.5px solid #00897b33;border-radius:10px;padding:14px;margin-bottom:20px">' +
        '<div style="font-weight:700;color:#00695c;font-size:13px;margin-bottom:10px">📌 Informasi Operan</div>' +
        '<div class="grid3">' +
          '<div><label class="sl">Tanggal</label><input id="ojTgl" type="date" class="finp" value="' + toIso(d.Tanggal) + '"></div>' +
          '<div><label class="sl">Shift</label>' +
            '<select id="ojShift" class="finp">' +
            ['Pagi','Sore','Malam'].map(function(s) { return '<option ' + ((d.Shift||'')=== s?'selected':'') + '>' + s + '</option>'; }).join('') +
            '</select></div>' +
          '<div><label class="sl">Ruangan / Bangsal</label>' +
            '<input id="ojRuangan" class="finp" placeholder="Nama ruangan..." value="' + (d.Ruangan||'') + '"></div>' +
        '</div>' +
      '</div>' +

      '<div class="oj-section" style="border-left-color:#1a73e8">' +
        '<div class="oj-sec-hdr" style="background:#1a73e811;color:#1a73e8">👩‍⚕️ M1 — Man (Ketenagaan)</div>' +
        '<div style="padding:14px">' +
          '<div style="display:flex;gap:12px;align-items:flex-end;margin-bottom:12px;flex-wrap:wrap">' +
            '<div style="flex:0 0 140px"><label class="sl">Jumlah Perawat Dinas</label>' +
              '<input id="ojM1Jml" type="number" min="0" class="finp" placeholder="0"></div>' +
            '<div style="flex:1;min-width:200px"><label class="sl">Nama Perawat Dinas</label>' +
              '<div style="display:flex;gap:6px">' +
                '<input id="ojM1NamaInput" class="finp" placeholder="Nama perawat..." style="flex:1" ' +
                  'onkeydown="if(event.key===\'Enter\'){event.preventDefault();tambahPerawatM1()}">' +
                '<button onclick="tambahPerawatM1()" class="btn-primary" style="white-space:nowrap;padding:8px 14px">+ Tambah</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div id="m1PerawatList" style="display:flex;flex-wrap:wrap;gap:6px;min-height:32px;' +
            'padding:8px;background:#f8f9fa;border-radius:8px;border:1px dashed #ccc"></div>' +
        '</div>' +
      '</div>' +

      '<div class="oj-section" style="border-left-color:#7b1fa2">' +
        '<div class="oj-sec-hdr" style="background:#7b1fa211;color:#7b1fa2">🔧 M2 — Material (Alat & Logistik)</div>' +
        '<div style="padding:14px">' +
          '<div style="display:grid;grid-template-columns:2fr 80px 80px 120px 1.5fr auto;gap:8px;align-items:end;margin-bottom:8px">' +
            '<div><label class="sl">Nama Alat</label><input id="ojM2Nama" class="finp" placeholder="Nama alat..."></div>' +
            '<div><label class="sl">Terpakai</label><input id="ojM2Terpakai" type="number" min="0" class="finp" placeholder="0"></div>' +
            '<div><label class="sl">Tersedia</label><input id="ojM2Tersedia" type="number" min="0" class="finp" placeholder="0"></div>' +
            '<div><label class="sl">Kondisi</label><select id="ojM2Kondisi" class="finp"><option>Baik</option><option>Buruk</option><option>Rusak</option></select></div>' +
            '<div><label class="sl">Keterangan</label><input id="ojM2Ket" class="finp" placeholder="Ket..."></div>' +
            '<button onclick="tambahAlatM2()" class="btn-primary" style="margin-top:18px;white-space:nowrap;padding:8px 14px">+ Tambah</button>' +
          '</div>' +
          '<div id="m2AlatTable"><p style="text-align:center;color:#bbb;font-size:13px;padding:10px">Belum ada alat</p></div>' +
        '</div>' +
      '</div>' +

      '<div class="oj-section" style="border-left-color:#2e7d32">' +
        '<div class="oj-sec-hdr" style="background:#2e7d3211;color:#2e7d32">🛏 M3 — Method (Klasifikasi Pasien)</div>' +
        '<div style="padding:14px">' +
          '<div class="grid3" style="margin-bottom:12px">' +
            '<div><label class="sl">Jumlah Pasien Awal</label><input id="ojM3Awal" type="number" min="0" class="finp" placeholder="0" oninput="updateM3Total()"></div>' +
            '<div><label class="sl">Pasien Baru Masuk</label><input id="ojM3Baru" type="number" min="0" class="finp" placeholder="0" oninput="updateM3Total()"></div>' +
            '<div><label class="sl">Pasien Meninggal</label><input id="ojM3Meninggal" type="number" min="0" class="finp" placeholder="0" oninput="updateM3Total()"></div>' +
            '<div><label class="sl" style="color:#9c27b0">🏠 Pasien Pulang</label><input id="ojM3Pulang" type="number" min="0" class="finp" placeholder="0" style="border-color:#ce93d8" oninput="updateM3Total()"></div>' +
          '</div>' +
          '<div style="background:#e8f5e9;border-radius:8px;padding:10px 14px;margin-bottom:12px;border:1px solid #a5d6a7">' +
            '<span style="font-size:13px;color:#2e7d32;font-weight:600">Total Pasien Saat Ini: </span>' +
            '<span id="m3TotalDisplay" style="font-size:22px;font-weight:bold;color:#1b5e20">0</span>' +
            '<span id="m3TotalCalc" style="font-size:12px;color:#666;margin-left:8px"></span>' +
          '</div>' +
          '<div style="font-size:12px;font-weight:700;color:#555;margin-bottom:8px;border-bottom:1px solid #eee;padding-bottom:4px">📊 Klasifikasi Tingkat Ketergantungan</div>' +
          '<div class="grid3">' +
            '<div><label class="sl" style="color:#2e7d32">🟢 Minimal Care</label><input id="ojM3Minimal" type="number" min="0" class="finp" placeholder="0"><div style="font-size:11px;color:#888;margin-top:3px">Pasien mandiri sebagian besar</div></div>' +
            '<div><label class="sl" style="color:#f57f17">🟡 Parsial Care</label><input id="ojM3Parsial" type="number" min="0" class="finp" placeholder="0"><div style="font-size:11px;color:#888;margin-top:3px">Pasien perlu bantuan sebagian</div></div>' +
            '<div><label class="sl" style="color:#c62828">🔴 Total Care</label><input id="ojM3Total" type="number" min="0" class="finp" placeholder="0"><div style="font-size:11px;color:#888;margin-top:3px">Pasien tergantung penuh</div></div>' +
          '</div>' +
          '<div style="margin-top:12px"><label class="sl">Keterangan M3</label>' +
            '<textarea id="ojM3Ket" class="finp" rows="2" placeholder="Keterangan tambahan..."></textarea></div>' +
        '</div>' +
      '</div>' +

      '<div class="oj-section" style="border-left-color:#e65100">' +
        '<div class="oj-sec-hdr" style="background:#e6500011;color:#e65100">💳 M4 — Money (Penjamin Pasien)</div>' +
        '<div style="padding:14px"><div class="grid3">' +
          '<div><label class="sl">Jumlah Pasien BPJS</label><input id="ojM4BPJS" type="number" min="0" class="finp" placeholder="0"></div>' +
          '<div><label class="sl">Jumlah Pasien Umum</label><input id="ojM4Umum" type="number" min="0" class="finp" placeholder="0"></div>' +
          '<div><label class="sl">Keterangan</label><input id="ojM4Ket" class="finp" placeholder="Asuransi lain, dsb..."></div>' +
        '</div></div>' +
      '</div>' +

      '<div class="oj-section" style="border-left-color:#c62828">' +
        '<div class="oj-sec-hdr" style="background:#c6282811;color:#c62828">⚠️ M5 — Mutu (IKP)</div>' +
        '<div style="padding:14px">' +
          '<p style="font-size:12px;color:#888;margin:0 0 10px">Centang semua insiden yang terjadi selama shift ini:</p>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px">' +
          IKP_OPTIONS.map(function(opt) {
            return '<label style="display:flex;align-items:center;gap:8px;padding:8px 12px;' +
              'border:1.5px solid #eee;border-radius:8px;cursor:pointer;background:#fafafa;' +
              'font-size:13px;transition:all .15s" ' +
              'onmouseover="if(!this.querySelector(\'input\').checked){this.style.borderColor=\'#c62828\';this.style.background=\'#fce8e6\'}" ' +
              'onmouseout="if(!this.querySelector(\'input\').checked){this.style.borderColor=\'#eee\';this.style.background=\'#fafafa\'}">' +
              '<input type="checkbox" name="ikpItem" value="' + opt + '" onchange="styleIKPLabel(this)">' +
              '<span>' + opt + '</span></label>';
          }).join('') +
          '</div>' +
          '<div style="margin-top:12px"><label class="sl">Keterangan M5</label>' +
            '<textarea id="ojM5Ket" class="finp" rows="2" placeholder="Keterangan tambahan..."></textarea></div>' +
        '</div>' +
      '</div>' +

      '<div class="oj-section" style="border-left-color:#455a64">' +
        '<div class="oj-sec-hdr" style="background:#455a6411;color:#455a64">✍️ Serah Terima & Tanda Tangan</div>' +
        '<div style="padding:14px">' +
          '<div class="grid2">' +
            ['Pemberi','Penerima'].map(function(pihak) {
              var idName   = 'ojTTD' + pihak;
              var idCanvas = 'canvas' + pihak;
              var warna    = pihak === 'Pemberi' ? '#1a73e8' : '#2e7d32';
              var ikon     = pihak === 'Pemberi' ? '📤' : '📥';
              return '<div style="border:1.5px solid #e0e0e0;border-radius:10px;overflow:hidden">' +
                '<div style="background:' + warna + ';color:white;padding:8px 14px;font-size:13px;font-weight:bold">' +
                  ikon + ' ' + pihak + ' Operan</div>' +
                '<div style="padding:12px">' +
                  '<label class="sl">Nama Lengkap</label>' +
                  '<input id="' + idName + '" class="finp" placeholder="Nama perawat ' + pihak.toLowerCase() + ' operan...">' +
                  '<div style="margin-top:10px">' +
                    '<label class="sl">Tanda Tangan Digital</label>' +
                    '<canvas id="' + idCanvas + '" width="280" height="90" ' +
                      'style="border:1.5px dashed #bbb;border-radius:8px;width:100%;cursor:crosshair;' +
                      'touch-action:none;background:white;display:block"></canvas>' +
                    '<button onclick="clearCanvas(\'' + idCanvas + '\')" ' +
                      'style="margin-top:4px;font-size:11px;color:#888;background:none;border:none;cursor:pointer">🗑 Hapus TTD</button>' +
                  '</div>' +
                '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div style="display:flex;gap:10px;margin-top:20px;padding-top:16px;border-top:1.5px solid #eee">' +
        '<button onclick="simpanOperanJaga(\'Selesai\')" class="btn-save" ' +
          'style="flex:2;background:linear-gradient(135deg,#00897b,#00695c);border:none;margin-top:0">' +
          '✅ ' + (isEdit?"Update &":"Simpan &") + ' Selesaikan Operan</button>' +
        '<button onclick="simpanOperanJaga(\'Draft\')" class="btn-primary" ' +
          'style="flex:1;background:#455a64;border-color:#455a64">💾 Simpan Draft</button>' +
        '<button onclick="tutupFormOperan()" class="btn-sec" style="flex:1">Batal</button>' +
      '</div>' +
    '</div>' +
  '</div>');
}

function _initFormOperan() {
  window._m1Perawat = [];
  window._m2Alat    = [];
  _initCanvas("canvasPemberi");
  _initCanvas("canvasPenerima");
}

function tambahPerawatM1() {
  var el = document.getElementById("ojM1NamaInput");
  var nama = (el ? el.value : "").trim(); if (!nama) return;
  window._m1Perawat = window._m1Perawat || [];
  window._m1Perawat.push(nama); el.value = "";
  var jmlEl = document.getElementById("ojM1Jml");
  if (jmlEl) jmlEl.value = window._m1Perawat.length;
  renderM1Chips(); el.focus();
}
function hapusPerawatM1(i) {
  window._m1Perawat.splice(i, 1);
  var jmlEl = document.getElementById("ojM1Jml");
  if (jmlEl) jmlEl.value = window._m1Perawat.length;
  renderM1Chips();
}
function renderM1Chips() {
  var el = document.getElementById("m1PerawatList"); if (!el) return;
  if (!window._m1Perawat.length) {
    el.innerHTML = '<span style="color:#bbb;font-size:12px;padding:4px">Belum ada perawat ditambahkan</span>';
    return;
  }
  el.innerHTML = window._m1Perawat.map(function(n, i) {
    return '<span style="background:#e8f0fe;color:#1a73e8;padding:5px 12px;border-radius:20px;' +
      'font-size:12px;font-weight:600;display:flex;align-items:center;gap:6px">' +
      '👩‍⚕️ ' + n +
      '<button onclick="hapusPerawatM1(' + i + ')" style="background:none;border:none;cursor:pointer;' +
        'color:#c62828;font-size:14px;line-height:1;padding:0">×</button></span>';
  }).join("");
}

function tambahAlatM2() {
  var nama = (document.getElementById("ojM2Nama") && document.getElementById("ojM2Nama").value || "").trim();
  if (!nama) return alert("Nama alat wajib diisi!");
  window._m2Alat = window._m2Alat || [];
  window._m2Alat.push({
    nama:     nama,
    terpakai: document.getElementById("ojM2Terpakai") ? document.getElementById("ojM2Terpakai").value : "0",
    tersedia: document.getElementById("ojM2Tersedia") ? document.getElementById("ojM2Tersedia").value : "0",
    kondisi:  document.getElementById("ojM2Kondisi")  ? document.getElementById("ojM2Kondisi").value  : "Baik",
    ket:      document.getElementById("ojM2Ket")      ? document.getElementById("ojM2Ket").value      : "",
  });
  ["ojM2Nama","ojM2Terpakai","ojM2Tersedia","ojM2Ket"].forEach(function(id) {
    var e = document.getElementById(id); if (e) e.value = "";
  });
  renderM2Table();
}
function hapusAlatM2(i) { window._m2Alat.splice(i,1); renderM2Table(); }
function renderM2Table() {
  var el = document.getElementById("m2AlatTable"); if (!el) return;
  if (!window._m2Alat.length) {
    el.innerHTML = '<p style="text-align:center;color:#bbb;font-size:13px;padding:10px">Belum ada alat</p>'; return;
  }
  var kCol = { Baik:"#2e7d32", Buruk:"#f57f17", Rusak:"#c62828" };
  el.innerHTML = '<table class="tbl" style="font-size:13px"><thead><tr>' +
    '<th>No</th><th>Nama Alat</th><th>Terpakai</th><th>Tersedia</th><th>Kondisi</th><th>Keterangan</th><th></th>' +
    '</tr></thead><tbody>' +
    window._m2Alat.map(function(a,i) {
      return '<tr><td style="text-align:center">' + (i+1) + '</td><td><b>' + a.nama + '</b></td>' +
        '<td style="text-align:center">' + a.terpakai + '</td><td style="text-align:center">' + a.tersedia + '</td>' +
        '<td style="text-align:center"><span style="background:' + (kCol[a.kondisi]||'#888') + '22;' +
          'color:' + (kCol[a.kondisi]||'#888') + ';padding:2px 8px;border-radius:8px;font-size:11px;font-weight:bold">' + a.kondisi + '</span></td>' +
        '<td style="color:#888">' + (a.ket||"-") + '</td>' +
        '<td><button onclick="hapusAlatM2(' + i + ')" style="background:#fce8e6;color:#c62828;' +
          'border:none;padding:3px 8px;border-radius:5px;cursor:pointer;font-size:11px">Hapus</button></td></tr>';
    }).join("") +
  '</tbody></table>';
}

function updateM3Total() {
  var awal      = parseInt(document.getElementById("ojM3Awal")      && document.getElementById("ojM3Awal").value      || 0);
  var baru      = parseInt(document.getElementById("ojM3Baru")      && document.getElementById("ojM3Baru").value      || 0);
  var meninggal = parseInt(document.getElementById("ojM3Meninggal") && document.getElementById("ojM3Meninggal").value || 0);
  var pulang    = parseInt(document.getElementById("ojM3Pulang")    && document.getElementById("ojM3Pulang").value    || 0);
  var total     = Math.max(0, awal + baru - meninggal - pulang);
  var elT = document.getElementById("m3TotalDisplay");
  var elC = document.getElementById("m3TotalCalc");
  if (elT) { elT.textContent = total; elT.style.color = total > 20 ? "#c62828" : total > 10 ? "#f57f17" : "#1b5e20"; }
  if (elC) elC.textContent = "(" + awal + " awal + " + baru + " baru − " + meninggal + " meninggal − " + pulang + " pulang)";
}

function styleIKPLabel(cb) {
  var lbl = cb.closest("label"); if (!lbl) return;
  lbl.style.borderColor = cb.checked ? "#c62828" : "#eee";
  lbl.style.background  = cb.checked ? "#fce8e6" : "#fafafa";
  lbl.style.fontWeight  = cb.checked ? "600"     : "normal";
}

function _initCanvas(id) {
  var canvas = document.getElementById(id); if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var drawing = false, lastX = 0, lastY = 0;
  function getPos(e) {
    var rect = canvas.getBoundingClientRect();
    var sx = canvas.width / rect.width, sy = canvas.height / rect.height;
    var src = e.touches ? e.touches[0] : e;
    return { x: (src.clientX - rect.left)*sx, y: (src.clientY - rect.top)*sy };
  }
  function start(e) { e.preventDefault(); drawing=true; var p=getPos(e); lastX=p.x; lastY=p.y; ctx.beginPath(); ctx.arc(p.x,p.y,1,0,Math.PI*2); ctx.fillStyle="#1a1a2e"; ctx.fill(); }
  function draw(e)  { if(!drawing) return; e.preventDefault(); var p=getPos(e); ctx.beginPath(); ctx.moveTo(lastX,lastY); ctx.lineTo(p.x,p.y); ctx.strokeStyle="#1a1a2e"; ctx.lineWidth=1.8; ctx.lineCap="round"; ctx.lineJoin="round"; ctx.stroke(); lastX=p.x; lastY=p.y; }
  function end()    { drawing=false; }
  canvas.addEventListener("mousedown",  start);
  canvas.addEventListener("mousemove",  draw);
  canvas.addEventListener("mouseup",    end);
  canvas.addEventListener("mouseleave", end);
  canvas.addEventListener("touchstart", start, {passive:false});
  canvas.addEventListener("touchmove",  draw,  {passive:false});
  canvas.addEventListener("touchend",   end);
}

function clearCanvas(id) {
  var c = document.getElementById(id); if (!c) return;
  c.getContext("2d").clearRect(0, 0, c.width, c.height);
}

function _getCanvasData(id) {
  var c = document.getElementById(id); if (!c) return "";
  var blank = document.createElement("canvas");
  blank.width = c.width; blank.height = c.height;
  if (c.toDataURL() === blank.toDataURL()) return "";
  return c.toDataURL("image/png");
}

function simpanOperanJaga(status) {
  var tgl     = document.getElementById("ojTgl")       && document.getElementById("ojTgl").value;
  var shift   = document.getElementById("ojShift")     && document.getElementById("ojShift").value;
  var ruangan = document.getElementById("ojRuangan")   && document.getElementById("ojRuangan").value;
  var pemberi = document.getElementById("ojTTDPemberi")  && document.getElementById("ojTTDPemberi").value;
  var penerima= document.getElementById("ojTTDPenerima") && document.getElementById("ojTTDPenerima").value;

  if (!tgl)      return alert("⚠️ Tanggal wajib diisi!");
  if (!shift)    return alert("⚠️ Shift wajib dipilih!");
  if (!ruangan)  return alert("⚠️ Ruangan wajib diisi!");
  if (!pemberi)  return alert("⚠️ Nama pemberi operan wajib diisi!");
  if (!penerima) return alert("⚠️ Nama penerima operan wajib diisi!");

  var ikpChecked = Array.from(document.querySelectorAll("input[name='ikpItem']:checked"))
    .map(function(cb) { return cb.value; });
  var idOperan = operanEditId || ("OJ-" + Date.now());

  var ttdPemberiImg  = _getCanvasData("canvasPemberi");
  var ttdPenerimaImg = _getCanvasData("canvasPenerima");

  var data = {
    idOperan:     idOperan,
    tanggal:      tgl,
    shift:        shift,
    ruangan:      ruangan,
    m1JmlPerawat: document.getElementById("ojM1Jml") ? document.getElementById("ojM1Jml").value : (window._m1Perawat||[]).length,
    m1NamaPerawat:JSON.stringify(window._m1Perawat || []),
    m2Alat:       JSON.stringify(window._m2Alat    || []),
    m3JmlAwal:    document.getElementById("ojM3Awal")      ? document.getElementById("ojM3Awal").value      : "0",
    m3Baru:       document.getElementById("ojM3Baru")      ? document.getElementById("ojM3Baru").value      : "0",
    m3Meninggal:  document.getElementById("ojM3Meninggal") ? document.getElementById("ojM3Meninggal").value : "0",
    m3Pulang:     document.getElementById("ojM3Pulang")    ? document.getElementById("ojM3Pulang").value    : "0",
    m3Minimal:    document.getElementById("ojM3Minimal")   ? document.getElementById("ojM3Minimal").value   : "0",
    m3Parsial:    document.getElementById("ojM3Parsial")   ? document.getElementById("ojM3Parsial").value   : "0",
    m3Total:      document.getElementById("ojM3Total")     ? document.getElementById("ojM3Total").value     : "0",
    m3Ket:        document.getElementById("ojM3Ket")       ? document.getElementById("ojM3Ket").value       : "",
    m4BPJS:       document.getElementById("ojM4BPJS")      ? document.getElementById("ojM4BPJS").value      : "0",
    m4Umum:       document.getElementById("ojM4Umum")      ? document.getElementById("ojM4Umum").value      : "0",
    m4Ket:        document.getElementById("ojM4Ket")       ? document.getElementById("ojM4Ket").value       : "",
    m5IKP:        JSON.stringify(ikpChecked),
    m5Ket:        document.getElementById("ojM5Ket")       ? document.getElementById("ojM5Ket").value       : "",
    ttdPemberi:   pemberi,
    ttdPenerima:  penerima,
    ttdPemberiImg:  ttdPemberiImg,
    ttdPenerimaImg: ttdPenerimaImg,
    statusOperan: status,
  };

  var btnS = document.querySelector("button[onclick=\"simpanOperanJaga('Selesai')\"]");
  var btnD = document.querySelector("button[onclick=\"simpanOperanJaga('Draft')\"]");
  var btn  = status === "Selesai" ? btnS : btnD;
  if (btn) { btn.disabled = true; btn.textContent = "⏳ Menyimpan..."; }

  google.script.run
    .withSuccessHandler(function(res) {
      if (res.success) {
        toast(operanEditId ? "✅ Operan berhasil diperbarui!" : "✅ Operan Jaga berhasil disimpan!");
        var card = {
          IDOperan: idOperan, Tanggal: tgl, Shift: shift, Ruangan: ruangan, StatusOperan: status,
          M1JmlPerawat: data.m1JmlPerawat, M1NamaPerawat: data.m1NamaPerawat, M2Alat: data.m2Alat,
          M3JmlAwal: data.m3JmlAwal, M3Baru: data.m3Baru, M3Meninggal: data.m3Meninggal, M3Pulang: data.m3Pulang,
          M3Minimal: data.m3Minimal, M3Parsial: data.m3Parsial, M3Total: data.m3Total, M3Ket: data.m3Ket,
          M4BPJS: data.m4BPJS, M4Umum: data.m4Umum, M4Ket: data.m4Ket,
          M5IKP: data.m5IKP, M5Ket: data.m5Ket,
          TTDPemberi: pemberi, TTDPenerima: penerima,
          TTDPemberiImg: ttdPemberiImg, TTDPenerimaImg: ttdPenerimaImg,
        };
        if (operanEditId) {
          var idx = operanList.findIndex(function(x) { return x.IDOperan === operanEditId; });
          if (idx >= 0) operanList[idx] = card; else operanList.unshift(card);
        } else {
          operanList.unshift(card);
        }
        operanEditId = null;
        tutupFormOperan();
        renderOperanCards(operanList);
      } else {
        toast("❌ Gagal: " + (res.message || "Error"));
        if (btn) { btn.disabled = false; btn.textContent = status==="Selesai" ? "✅ Simpan & Selesaikan" : "💾 Simpan Draft"; }
      }
    })
    .withFailureHandler(function(err) {
      toast("❌ Gagal: " + (err.message || err));
      if (btn) { btn.disabled = false; btn.textContent = status==="Selesai" ? "✅ Simpan & Selesaikan" : "💾 Simpan Draft"; }
    })
    .simpanOperanJaga(data);
}

function tutupFormOperan() {
  var wrap = document.getElementById("formOperanWrap");
  if (wrap) wrap.style.display = "none";
  operanEditId = null;
}

function lihatDetailOperan(id) {
  var o = operanList.find(function(x) { return x.IDOperan === id || String(x.IDOperan) === String(id); });
  if (!o) return;
  var namaArr=[], alatArr=[], ikpArr=[];
  try { namaArr = JSON.parse(o.M1NamaPerawat || "[]"); } catch(e) {}
  try { alatArr = JSON.parse(o.M2Alat        || "[]"); } catch(e) {}
  try { ikpArr  = JSON.parse(o.M5IKP         || "[]"); } catch(e) {}
  var shiftCol = { Pagi:"#f57f17", Sore:"#1565c0", Malam:"#4a148c" };
  var col = shiftCol[o.Shift] || "#555";
  var total = Math.max(0, parseInt(o.M3JmlAwal||0)+parseInt(o.M3Baru||0)-parseInt(o.M3Meninggal||0)-parseInt(o.M3Pulang||0));

  var modal = document.getElementById("operanDetailModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "operanDetailModal";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:500;" +
      "display:flex;align-items:center;justify-content:center;padding:16px";
    document.body.appendChild(modal);
  }

  function statBox(icon, val, lbl, c) {
    return '<div style="text-align:center;padding:8px;background:white;border-radius:8px;border:1px solid #e0e0e0">' +
      '<div style="font-size:20px;font-weight:bold;color:' + c + '">' + (val||0) + '</div>' +
      '<div style="font-size:10px;color:#888">' + lbl + '</div></div>';
  }

  var sigHtml = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
    '<div style="border:1.5px solid #1a73e833;border-radius:10px;overflow:hidden">' +
      '<div style="background:#1a73e8;color:white;padding:8px 14px;font-size:12px;font-weight:bold">📤 Pemberi Operan</div>' +
      '<div style="padding:12px;text-align:center;font-weight:600;font-size:14px">' + (o.TTDPemberi||"-") +
      (o.TTDPemberiImg ? '<br><img src="' + o.TTDPemberiImg + '" style="max-height:70px;margin-top:6px">' : '') + '</div>' +
    '</div>' +
    '<div style="border:1.5px solid #2e7d3233;border-radius:10px;overflow:hidden">' +
      '<div style="background:#2e7d32;color:white;padding:8px 14px;font-size:12px;font-weight:bold">📥 Penerima Operan</div>' +
      '<div style="padding:12px;text-align:center;font-weight:600;font-size:14px">' + (o.TTDPenerima||"-") +
      (o.TTDPenerimaImg ? '<br><img src="' + o.TTDPenerimaImg + '" style="max-height:70px;margin-top:6px">' : '') + '</div>' +
    '</div>' +
  '</div>';

  modal.innerHTML =
  '<div style="background:white;border-radius:16px;width:100%;max-width:700px;max-height:90vh;' +
    'overflow:auto;box-shadow:0 8px 32px rgba(0,0,0,.2)">' +
    '<div style="background:linear-gradient(135deg,#00897b,#00695c);padding:16px 20px;' +
      'border-radius:16px 16px 0 0;display:flex;justify-content:space-between;align-items:center;' +
      'position:sticky;top:0;z-index:10">' +
      '<div>' +
        '<div style="color:white;font-size:16px;font-weight:700">🔄 Detail Operan Jaga</div>' +
        '<div style="color:#b2dfdb;font-size:12px;margin-top:3px">' +
          '<span style="background:' + col + ';padding:2px 10px;border-radius:10px;font-size:11px;font-weight:bold">' + o.Shift + '</span>' +
          '&nbsp;📅 ' + o.Tanggal + ' &nbsp;🏥 ' + o.Ruangan +
        '</div>' +
      '</div>' +
      '<button onclick="document.getElementById(\'operanDetailModal\').style.display=\'none\'" ' +
        'style="background:rgba(255,255,255,.2);color:white;border:none;border-radius:8px;' +
        'padding:6px 14px;cursor:pointer;font-size:14px">✕ Tutup</button>' +
    '</div>' +
    '<div style="padding:20px;display:flex;flex-direction:column;gap:14px">' +

      '<div style="border-left:4px solid #1a73e8;padding:12px 14px;background:#e8f0fe22;border-radius:0 8px 8px 0">' +
        '<div style="font-weight:700;color:#1a73e8;font-size:13px;margin-bottom:8px">👩‍⚕️ M1 — Ketenagaan</div>' +
        '<div><b>' + (o.M1JmlPerawat||0) + '</b> perawat dinas</div>' +
        (namaArr.length ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">' +
          namaArr.map(function(n) { return '<span style="background:#e8f0fe;color:#1a73e8;padding:4px 12px;border-radius:16px;font-size:12px;font-weight:600">👩‍⚕️ ' + n + '</span>'; }).join("") +
        '</div>' : '') +
      '</div>' +

      '<div style="border-left:4px solid #2e7d32;padding:12px 14px;background:#2e7d3222;border-radius:0 8px 8px 0">' +
        '<div style="font-weight:700;color:#2e7d32;font-size:13px;margin-bottom:10px">🛏 M3 — Klasifikasi Pasien</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px">' +
          statBox("","Pasien Awal",  o.M3JmlAwal,  "#1a73e8") +
          statBox("","Baru",         o.M3Baru,      "#2e7d32") +
          statBox("","Meninggal",    o.M3Meninggal, "#c62828") +
          statBox("","Pulang",       o.M3Pulang,    "#9c27b0") +
          statBox("","Total Saat Ini",total,         "#00897b") +
          statBox("","Minimal Care", o.M3Minimal,   "#2e7d32") +
          statBox("","Parsial Care", o.M3Parsial,   "#f57f17") +
          statBox("","Total Care",   o.M3Total,     "#c62828") +
        '</div>' +
        (o.M3Ket ? '<p style="margin:8px 0 0;font-size:13px;color:#555"><b>Ket:</b> ' + o.M3Ket + '</p>' : '') +
      '</div>' +

      '<div style="border-left:4px solid #e65100;padding:12px 14px;background:#e6500022;border-radius:0 8px 8px 0">' +
        '<div style="font-weight:700;color:#e65100;font-size:13px;margin-bottom:10px">💳 M4 — Penjamin</div>' +
        '<div style="display:flex;gap:12px;flex-wrap:wrap">' +
          '<div style="text-align:center;padding:10px 20px;background:white;border-radius:8px;border:1px solid #e0e0e0">' +
            '<div style="font-size:24px;font-weight:bold;color:#7b1fa2">' + (o.M4BPJS||0) + '</div>' +
            '<div style="font-size:12px;color:#888">Pasien BPJS</div></div>' +
          '<div style="text-align:center;padding:10px 20px;background:white;border-radius:8px;border:1px solid #e0e0e0">' +
            '<div style="font-size:24px;font-weight:bold;color:#e65100">' + (o.M4Umum||0) + '</div>' +
            '<div style="font-size:12px;color:#888">Pasien Umum</div></div>' +
        '</div>' +
      '</div>' +

      '<div style="border-left:4px solid #c62828;padding:12px 14px;background:#c6282822;border-radius:0 8px 8px 0">' +
        '<div style="font-weight:700;color:#c62828;font-size:13px;margin-bottom:8px">⚠️ M5 — IKP</div>' +
        (ikpArr.length
          ? '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
            ikpArr.map(function(ikp) { return '<span style="background:#fce8e6;color:#c62828;padding:4px 12px;border-radius:16px;font-size:12px;font-weight:600">⚠️ ' + ikp + '</span>'; }).join("") +
            '</div>'
          : '<span style="color:#2e7d32;font-size:13px">✅ Tidak ada insiden</span>') +
        (o.M5Ket ? '<div style="margin-top:8px;padding:8px 10px;background:white;border-radius:6px;font-size:13px;color:#555"><b>Keterangan:</b> ' + o.M5Ket + '</div>' : '') +
      '</div>' +

      sigHtml +

    '</div>' +
  '</div>';

  modal.style.display = "flex";
  modal.onclick = function(e) { if (e.target === modal) modal.style.display = "none"; };
}
