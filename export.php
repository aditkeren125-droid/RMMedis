<?php
// ============================================================
// export.php — Fitur Export Data ke Excel
// Diakses langsung lewat browser (bukan lewat api.php/fetch)
// karena perlu memicu download file.
// ============================================================
session_start();
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/functions.php';

if (!isset($_SESSION['user'])) {
    http_response_code(403);
    die('⚠️ Sesi berakhir, silakan login kembali lalu coba export ulang.');
}

$pdo  = getDB();
$type = $_GET['type'] ?? '';

function csvEscape($v) {
    return '"' . str_replace('"', '""', (string)$v) . '"';
}
function h($v) {
    return htmlspecialchars((string)($v ?? ''), ENT_QUOTES, 'UTF-8');
}

// ════════════════════════════════════════════════════════════
// EXPORT 1: DAFTAR PASIEN (CSV — langsung kebuka rapi di Excel)
// ════════════════════════════════════════════════════════════
if ($type === 'pasien') {
    $status = $_GET['status'] ?? 'semua'; // aktif | pulang | semua

    $pasien = $pdo->query("SELECT * FROM master_pasien ORDER BY tgl_daftar DESC")->fetchAll();
    $rmPulang = $pdo->query("SELECT DISTINCT no_rm FROM discharge_planning")->fetchAll(PDO::FETCH_COLUMN);
    $rmPulangSet = array_flip($rmPulang);

    if ($status === 'aktif') {
        $pasien = array_values(array_filter($pasien, function ($p) use ($rmPulangSet) {
            return !isset($rmPulangSet[$p['no_rm']]);
        }));
    } elseif ($status === 'pulang') {
        $pasien = array_values(array_filter($pasien, function ($p) use ($rmPulangSet) {
            return isset($rmPulangSet[$p['no_rm']]);
        }));
    }

    $filename = 'Daftar_Pasien_' . ucfirst($status) . '_' . date('Ymd_His') . '.csv';
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('Pragma: no-cache');
    header('Expires: 0');

    echo "\xEF\xBB\xBF"; // BOM supaya Excel baca karakter (é, spasi khusus, dll.) dgn benar

    $headers = ['No. RM','Nama','Gender','Umur','Tgl Lahir','Alamat','No. HP','Penjamin','No. Bed','Tgl Daftar','Status'];
    echo implode(',', array_map('csvEscape', $headers)) . "\r\n";

    foreach ($pasien as $p) {
        $statusLabel = isset($rmPulangSet[$p['no_rm']]) ? 'Pulang' : 'Aktif';
        $row = [
            $p['no_rm'], $p['nama'], $p['gender'], $p['umur'], $p['tgl_lahir'],
            $p['alamat'], $p['no_hp'], $p['penjamin'], $p['no_bed'], $p['tgl_daftar'], $statusLabel,
        ];
        echo implode(',', array_map('csvEscape', $row)) . "\r\n";
    }
    exit;
}

// ════════════════════════════════════════════════════════════
// EXPORT 2: REKAM MEDIS LENGKAP PER PASIEN (format Excel/.xls)
// ════════════════════════════════════════════════════════════
if ($type === 'rekam_medis') {
    $noRM = $_GET['noRM'] ?? '';
    if (!$noRM) die('⚠️ No. RM wajib diisi.');

    $st = $pdo->prepare("SELECT * FROM master_pasien WHERE no_rm = ?");
    $st->execute([$noRM]);
    $pasien = $st->fetch();
    if (!$pasien) die('⚠️ Data pasien dengan No. RM tersebut tidak ditemukan.');

    $st = $pdo->prepare("SELECT * FROM rawat_inap WHERE no_rm = ? ORDER BY id DESC LIMIT 1");
    $st->execute([$noRM]); $pk = $st->fetch();

    $st = $pdo->prepare("SELECT * FROM diagnosa_keperawatan WHERE no_rm = ? ORDER BY id ASC");
    $st->execute([$noRM]); $dxList = $st->fetchAll();

    $st = $pdo->prepare("SELECT * FROM implementasi_kep WHERE no_rm = ? ORDER BY tgl_input DESC, jam_input DESC");
    $st->execute([$noRM]); $implList = $st->fetchAll();

    $st = $pdo->prepare("SELECT * FROM cppt WHERE no_rm = ? ORDER BY id DESC");
    $st->execute([$noRM]); $cpptList = $st->fetchAll();

    $st = $pdo->prepare("SELECT * FROM discharge_planning WHERE no_rm = ? ORDER BY id DESC LIMIT 1");
    $st->execute([$noRM]); $dc = $st->fetch();

    $st = $pdo->prepare("SELECT * FROM riwayat_pemeriksaan WHERE no_rm = ? ORDER BY tgl_input DESC, jam_input DESC");
    $st->execute([$noRM]); $rwList = $st->fetchAll();

    $filename = 'Rekam_Medis_' . $noRM . '_' . date('Ymd_His') . '.xls';
    header('Content-Type: application/vnd.ms-excel; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('Pragma: no-cache');
    header('Expires: 0');

    echo "\xEF\xBB\xBF";
    ?>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family:Calibri, Arial, sans-serif; font-size:11pt;">

<h2 style="color:#1a73e8;">🏥 Rekam Medis Elektronik — <?= h($pasien['nama']) ?> (<?= h($noRM) ?>)</h2>
<p>Diexport pada: <?= date('d/m/Y H:i') ?></p>

<!-- ── DATA PASIEN ─────────────────────────────────── -->
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;">
  <tr><td colspan="2" style="background:#1a73e8;color:#fff;font-weight:bold;font-size:12pt;">DATA PASIEN</td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;width:200px;">No. RM</td><td><?= h($pasien['no_rm']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Nama</td><td><?= h($pasien['nama']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Gender</td><td><?= h($pasien['gender']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Umur</td><td><?= h($pasien['umur']) ?> tahun</td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Tgl Lahir</td><td><?= h($pasien['tgl_lahir']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Alamat</td><td><?= h($pasien['alamat']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">No. HP</td><td><?= h($pasien['no_hp']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Penjamin</td><td><?= h($pasien['penjamin']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">No. Bed</td><td><?= h($pasien['no_bed']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Tgl Daftar</td><td><?= h($pasien['tgl_daftar']) ?></td></tr>
</table>
<br>

<!-- ── PENGKAJIAN AWAL RAWAT INAP ──────────────────── -->
<?php if ($pk): ?>
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;">
  <tr><td colspan="2" style="background:#2563eb;color:#fff;font-weight:bold;font-size:12pt;">PENGKAJIAN AWAL RAWAT INAP</td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;width:200px;">Tgl / Jam Masuk</td><td><?= h($pk['tgl_masuk']) ?> <?= h($pk['jam_masuk']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Ruangan / Kelas / Bed</td><td><?= h($pk['ruangan']) ?> / <?= h($pk['kelas']) ?> / <?= h($pk['no_bed']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">DPJP</td><td><?= h($pk['dpjp']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Perawat</td><td><?= h($pk['perawat']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Cara Masuk</td><td><?= h($pk['cara_masuk']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Keluhan Utama</td><td><?= h($pk['keluhan']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Riwayat Penyakit</td><td><?= h($pk['riwayat_penyakit']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Alergi</td><td><?= h($pk['riwayat_alergi']) ?> <?= h($pk['alergi_detail']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Tanda Vital</td><td>Suhu <?= h($pk['suhu']) ?>°C | Nadi <?= h($pk['nadi']) ?>x/mnt | TD <?= h($pk['td']) ?> mmHg | RR <?= h($pk['nafas']) ?>x/mnt | SpO2 <?= h($pk['spo2']) ?>%</td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">BB / TB</td><td><?= h($pk['bb']) ?> kg / <?= h($pk['tb']) ?> cm</td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">GCS</td><td>E<?= h($pk['gcs_eye']) ?> V<?= h($pk['gcs_verbal']) ?> M<?= h($pk['gcs_motor']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Diagnosa Medis</td><td><?= h($pk['diagnosa_masuk']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Rencana Terapi</td><td><?= h($pk['rencana_terapi']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Rencana Pemulangan</td><td><?= h($pk['rencana_pemulangan']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Nilai Nyeri</td><td><?= h($pk['nilai_nyeri']) ?> / 10 — <?= h($pk['lokasi_nyeri']) ?> (<?= h($pk['sifat_nyeri']) ?>)</td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Status Fungsional</td><td><?= h($pk['status_fungsional']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Risiko Jatuh</td><td><?= h($pk['risiko_jatuh']) ?></td></tr>
</table>
<br>
<?php else: ?>
<p><i>Belum ada data Pengkajian Awal Rawat Inap.</i></p>
<?php endif; ?>

<!-- ── DIAGNOSA KEPERAWATAN ────────────────────────── -->
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;">
  <tr><td colspan="8" style="background:#c62828;color:#fff;font-weight:bold;font-size:12pt;">DIAGNOSA KEPERAWATAN</td></tr>
  <tr style="background:#f2f2f2;font-weight:bold;">
    <td>No</td><td>Tanggal</td><td>Diagnosa</td><td>Prioritas</td><td>Status</td>
    <td>Data Subjektif</td><td>Data Objektif</td><td>Tujuan & Intervensi</td>
  </tr>
  <?php if ($dxList): foreach ($dxList as $i => $d): ?>
  <tr>
    <td><?= $i + 1 ?></td>
    <td><?= h($d['tanggal']) ?></td>
    <td><?= h($d['diagnosa']) ?></td>
    <td><?= h($d['prioritas']) ?></td>
    <td><?= h($d['status']) ?></td>
    <td><?= h($d['data_subjektif']) ?></td>
    <td><?= h($d['data_objektif']) ?></td>
    <td><?= h($d['tujuan']) ?><br><?= h($d['intervensi']) ?></td>
  </tr>
  <?php endforeach; else: ?>
  <tr><td colspan="8"><i>Belum ada diagnosa keperawatan.</i></td></tr>
  <?php endif; ?>
</table>
<br>

<!-- ── IMPLEMENTASI KEPERAWATAN ────────────────────── -->
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;">
  <tr><td colspan="6" style="background:#0277bd;color:#fff;font-weight:bold;font-size:12pt;">IMPLEMENTASI KEPERAWATAN</td></tr>
  <tr style="background:#f2f2f2;font-weight:bold;">
    <td>Tanggal</td><td>Jam</td><td>Diagnosa Kep.</td><td>Implementasi</td><td>Respon Pasien</td><td>Paraf Perawat</td>
  </tr>
  <?php if ($implList): foreach ($implList as $im): ?>
  <tr>
    <td><?= h($im['tanggal']) ?></td>
    <td><?= h($im['jam']) ?></td>
    <td><?= h($im['diagnosa_kep']) ?></td>
    <td><?= h($im['implementasi']) ?></td>
    <td><?= h($im['respon_pasien']) ?></td>
    <td><?= h($im['paraf_perawat']) ?></td>
  </tr>
  <?php endforeach; else: ?>
  <tr><td colspan="6"><i>Belum ada catatan implementasi.</i></td></tr>
  <?php endif; ?>
</table>
<br>

<!-- ── CPPT ─────────────────────────────────────────── -->
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;">
  <tr><td colspan="8" style="background:#1a73e8;color:#fff;font-weight:bold;font-size:12pt;">CPPT (CATATAN PERKEMBANGAN PASIEN TERINTEGRASI)</td></tr>
  <tr style="background:#f2f2f2;font-weight:bold;">
    <td>Tanggal</td><td>Jam</td><td>Profesi</td><td>Nama PPA</td>
    <td>S (Subjektif)</td><td>O (Objektif)</td><td>A (Assessment)</td><td>P (Planning)</td>
  </tr>
  <?php if ($cpptList): foreach ($cpptList as $c): ?>
  <tr>
    <td><?= h($c['tanggal']) ?></td>
    <td><?= h($c['jam']) ?></td>
    <td><?= h($c['profesi']) ?></td>
    <td><?= h($c['nama_ppa']) ?></td>
    <td><?= h($c['subjektif']) ?></td>
    <td><?= h($c['objektif']) ?></td>
    <td><?= h($c['assessment']) ?></td>
    <td><?= h($c['planning']) ?></td>
  </tr>
  <?php endforeach; else: ?>
  <tr><td colspan="8"><i>Belum ada catatan CPPT.</i></td></tr>
  <?php endif; ?>
</table>
<br>

<!-- ── DISCHARGE PLANNING ──────────────────────────── -->
<?php if ($dc): ?>
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;">
  <tr><td colspan="2" style="background:#34a853;color:#fff;font-weight:bold;font-size:12pt;">DISCHARGE PLANNING</td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;width:200px;">Tgl Rencana Pulang</td><td><?= h($dc['tgl_rencana']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Kondisi Pulang</td><td><?= h($dc['kondisi_pulang']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Cara Pulang</td><td><?= h($dc['cara_pulang']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Transportasi</td><td><?= h($dc['transportasi']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Tujuan Pulang</td><td><?= h($dc['tujuan_pulang']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Kontrol Poliklinik</td><td><?= h($dc['kontrol_poli']) ?> — <?= h($dc['jadwal_kontrol']) ?> (<?= h($dc['dokter_kontrol']) ?>)</td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Nama Petugas</td><td><?= h($dc['nama_petugas']) ?></td></tr>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Catatan</td><td><?= h($dc['catatan']) ?></td></tr>
  <?php
    $obatArr = json_decode($dc['obat_pulang'] ?? '[]', true) ?: [];
    $obatStr = implode('; ', array_map(function ($o) {
        return ($o['nama'] ?? '') . ' ' . ($o['dosis'] ?? '') . ' (' . ($o['frekuensi'] ?? '') . ', ' . ($o['rute'] ?? '') . ')';
    }, $obatArr));
  ?>
  <tr><td style="font-weight:bold;background:#f2f2f2;">Obat Pulang</td><td><?= h($obatStr) ?></td></tr>
</table>
<br>
<?php else: ?>
<p><i>Belum ada data Discharge Planning.</i></p>
<?php endif; ?>

<!-- ── RIWAYAT PEMERIKSAAN ─────────────────────────── -->
<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;">
  <tr><td colspan="5" style="background:#e65100;color:#fff;font-weight:bold;font-size:12pt;">RIWAYAT PEMERIKSAAN</td></tr>
  <tr style="background:#f2f2f2;font-weight:bold;">
    <td>Tanggal</td><td>Kategori</td><td>Nama Pemeriksaan</td><td>Keterangan</td><td>Nama File</td>
  </tr>
  <?php if ($rwList): foreach ($rwList as $r): ?>
  <tr>
    <td><?= h($r['tanggal']) ?></td>
    <td><?= h($r['kat_label']) ?></td>
    <td><?= h($r['judul']) ?></td>
    <td><?= h($r['keterangan']) ?></td>
    <td><?= h($r['nama_file']) ?></td>
  </tr>
  <?php endforeach; else: ?>
  <tr><td colspan="5"><i>Belum ada riwayat pemeriksaan.</i></td></tr>
  <?php endif; ?>
</table>

</body>
</html>
<?php
    exit;
}

// Tipe export tidak dikenali
http_response_code(400);
die('⚠️ Jenis export tidak dikenali.');
