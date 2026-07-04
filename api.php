<?php
// ============================================================
// ERM MEDIS — api.php
// Menggantikan seluruh fungsi backend Code.gs (Google Apps Script)
// Semua request dikirim via POST dengan field: action, data (JSON)
// ============================================================
session_start();
header('Content-Type: application/json; charset=utf-8');

// ── Agar error PHP tidak mencetak HTML dan merusak JSON ──────
error_reporting(E_ALL);
ini_set('display_errors', '0');   // jangan cetak HTML error ke output
ini_set('log_errors', '1');       // tetap dicatat ke error log PHP

set_exception_handler(function ($e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => false,
        'message' => 'Server error: ' . $e->getMessage(),
    ]);
    exit;
});

register_shutdown_function(function () {
    $err = error_get_last();
    if ($err && in_array($err['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR])) {
        if (!headers_sent()) {
            http_response_code(500);
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode([
            'success' => false,
            'message' => 'Fatal error: ' . $err['message'] . ' (' . basename($err['file']) . ':' . $err['line'] . ')',
        ]);
    }
});

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/functions.php';

$pdo    = getDB();
$action = $_POST['action'] ?? '';
$raw    = $_POST['data'] ?? '{}';
$data   = json_decode($raw, true);
if (!is_array($data)) $data = [];

// Aksi yang tidak butuh login
$publicActions = ['loginUser', 'cekSesi'];
if (!in_array($action, $publicActions)) {
    requireLogin();
}

switch ($action) {

    // ════════════════════════════════════════════════════════
    // AUTH
    // ════════════════════════════════════════════════════════
    case 'loginUser': {
        $username = trim($data['username'] ?? ($data[0] ?? ''));
        $password = trim($data['password'] ?? ($data[1] ?? ''));
        $stmt = $pdo->prepare("SELECT * FROM users WHERE username = ?");
        $stmt->execute([$username]);
        $u = $stmt->fetch();
        if (!$u) jsonResponse(['success' => false]);

        $hashedInput = hashPassword($password);
        // Mendukung password lama (plaintext) & hash baru, seperti Code.gs
        if ($u['password'] === $hashedInput || $u['password'] === $password) {
            $_SESSION['user'] = ['username' => $username, 'role' => $u['role'], 'nama' => $u['nama_lengkap']];
            jsonResponse(['success' => true, 'role' => $u['role'], 'nama' => $u['nama_lengkap']]);
        }
        jsonResponse(['success' => false]);
    }

    case 'logoutUser': {
        session_destroy();
        jsonResponse(['success' => true]);
    }

    case 'cekSesi': {
        if (isset($_SESSION['user'])) {
            jsonResponse(['success' => true, 'role' => $_SESSION['user']['role'], 'nama' => $_SESSION['user']['nama']]);
        }
        jsonResponse(['success' => false]);
    }

    // ════════════════════════════════════════════════════════
    // DASHBOARD (gabungan pasien + status pulang, satu panggilan)
    // ════════════════════════════════════════════════════════
    case 'getDashboardData': {
        try {
            $pasien = $pdo->query("SELECT * FROM master_pasien ORDER BY tgl_daftar DESC")->fetchAll();
            $rmPulangRows = $pdo->query("SELECT DISTINCT no_rm FROM discharge_planning")->fetchAll(PDO::FETCH_COLUMN);
            jsonResponse([
                'success'   => true,
                'pasien'    => array_map('mapPasienRow', $pasien),
                'noRMPulang'=> array_values($rmPulangRows),
            ]);
        } catch (Exception $e) {
            jsonResponse(['success' => false, 'message' => $e->getMessage(), 'pasien' => [], 'noRMPulang' => []]);
        }
    }

    // ════════════════════════════════════════════════════════
    // MASTER PASIEN
    // ════════════════════════════════════════════════════════
    case 'simpanPasienBaru': {
        $noRM = strtoupper(trim($data['noRM'] ?? ''));
        if ($noRM === '') jsonResponse(['success' => false, 'message' => 'No. RM wajib diisi!']);

        $chk = $pdo->prepare("SELECT no_rm FROM master_pasien WHERE no_rm = ?");
        $chk->execute([$noRM]);
        if ($chk->fetch()) {
            jsonResponse(['success' => false, 'message' => "No. RM '$noRM' sudah terdaftar!"]);
        }

        $stmt = $pdo->prepare("INSERT INTO master_pasien
            (no_rm, nama, gender, umur, tgl_lahir, alamat, no_hp, penjamin, no_bed, tgl_daftar)
            VALUES (?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([
            $noRM, $data['nama'] ?? '', $data['gender'] ?? '', $data['umur'] ?? 0,
            $data['tglLahir'] ?? '', $data['alamat'] ?? '', $data['noHP'] ?? '',
            $data['penjamin'] ?? '', $data['noBed'] ?? '', nowDate()
        ]);
        jsonResponse(['success' => true, 'noRM' => $noRM]);
    }

    // ════════════════════════════════════════════════════════
    // PENGKAJIAN AWAL RAWAT INAP
    // ════════════════════════════════════════════════════════
    case 'simpanPengkajianRI': {
        $noRM = $data['noRM'] ?? '';
        $chk = $pdo->prepare("SELECT id FROM rawat_inap WHERE no_rm = ?");
        $chk->execute([$noRM]);
        $existing = $chk->fetch();

        $cols = [
            'no_rm'=>$noRM, 'nama'=>$data['nama']??'', 'tgl_input'=>nowDate(), 'jam_input'=>nowTime(),
            'tgl_masuk'=>$data['tglMasuk']??'', 'jam_masuk'=>$data['jamMasuk']??'', 'ruangan'=>$data['ruangan']??'',
            'kelas'=>$data['kelas']??'', 'no_bed'=>$data['noBed']??'', 'dpjp'=>$data['dpjp']??'',
            'perawat'=>$data['perawat']??'', 'cara_masuk'=>$data['caraMasuk']??'', 'asal_pasien'=>$data['asalPasien']??'',
            'anamnesis'=>$data['anamnesis']??'', 'keluhan'=>$data['keluhan']??'', 'riwayat_penyakit'=>$data['riwayatPenyakit']??'',
            'riwayat_alergi'=>$data['riwayatAlergi']??'', 'alergi_detail'=>$data['alergiDetail']??'', 'obat_lama'=>$data['riwayatObatLama']??'',
            'riwayat_keluarga'=>$data['riwayatKeluarga']??'', 'riwayat_operasi'=>$data['riwayatOperasi']??'',
            'suhu'=>$data['suhu']??'', 'nadi'=>$data['nadi']??'', 'td'=>$data['td']??'', 'nafas'=>$data['nafas']??'',
            'spo2'=>$data['spo2']??'', 'gda'=>$data['gda']??'', 'bb'=>$data['bb']??'', 'tb'=>$data['tb']??'',
            'gcs_eye'=>$data['gcsEye']??'', 'gcs_verbal'=>$data['gcsVerbal']??'', 'gcs_motor'=>$data['gcsMotor']??'',
            'diagnosa_masuk'=>$data['diagnosaMasuk']??'', 'rencana_terapi'=>$data['rencanaTerapi']??'', 'rencana_pemulangan'=>$data['rencanaPemulangan']??'',
            'nilai_nyeri'=>$data['nilaiNyeri']??'', 'lokasi_nyeri'=>$data['lokasiNyeri']??'', 'sifat_nyeri'=>$data['sifatNyeri']??'',
            'frekuensi_nyeri'=>$data['frekuensiNyeri']??'', 'status_fungsional'=>$data['statusFungsional']??'', 'risiko_jatuh'=>$data['risikoJatuh']??'',
            'status_pernikahan'=>$data['statusPernikahan']??'', 'agama'=>$data['agama']??'', 'pendidikan'=>$data['pendidikan']??'',
            'pekerjaan'=>$data['pekerjaan']??'', 'status_psikologi'=>$data['statusPsikologi']??'', 'dukungan_keluarga'=>$data['dukunganKeluarga']??'',
            'b1_irama'=>$data['b1Irama']??'', 'b1_jenis'=>$data['b1Jenis']??'', 'b1_bunyi'=>$data['b1Bunyi']??'',
            'b1_sesak'=>$data['b1Sesak']??'', 'b1_otot'=>$data['b1Otot']??'', 'b1_batuk'=>$data['b1Batuk']??'',
            'b1_sputum'=>$data['b1Sputum']??'', 'b1_sputum_warna'=>$data['b1SputumWarna']??'', 'b1_sputum_kons'=>$data['b1SputumKons']??'',
            'b1_dada'=>$data['b1Dada']??'', 'b1_alat_napas'=>$data['b1AlatNapas']??'', 'b1_alat_napas_jenis'=>$data['b1AlatNapasJenis']??'',
            'b1_alat_napas_flow'=>$data['b1AlatNapasFlow']??'', 'b1_alat_napas_lpm'=>$data['b1AlatNapasLpm']??'', 'b1_lain'=>$data['b1Lain']??'',
            'b2_irama'=>$data['b2Irama']??'', 'b2_s1s2'=>$data['b2S1S2']??'', 'b2_s1s2_ket'=>$data['b2S1S2Ket']??'',
            'b2_nyeri_dada'=>$data['b2NyeriDada']??'', 'b2_suara_jantung'=>$data['b2SuaraJantung']??'', 'b2_crt'=>$data['b2CRT']??'',
            'b2_akral'=>$data['b2Akral']??'', 'b2_dvj'=>$data['b2DVJ']??'', 'b2_cyan'=>$data['b2Cyan']??'', 'b2_lain'=>$data['b2Lain']??'',
            'b3_r_fisio'=>$data['b3RFisio']??'', 'b3_r_pato'=>$data['b3RPato']??'', 'b3_pusing'=>$data['b3Pusing']??'',
            'b3_pupil'=>$data['b3Pupil']??'', 'b3_pupil_ukuran'=>$data['b3PupilUkuran']??'', 'b3_sklera'=>$data['b3Sklera']??'',
            'b3_lht'=>$data['b3Lht']??'', 'b3_dngar'=>$data['b3Dngar']??'', 'b3_tidur'=>$data['b3Tidur']??'', 'b3_jam_tidur'=>$data['b3JamTidur']??'',
            'b4_kbr'=>$data['b4Kbr']??'', 'b4_jml'=>$data['b4Jml']??'', 'b4_warna'=>$data['b4Warna']??'', 'b4_bau'=>$data['b4Bau']??'',
            'b4_kateter'=>$data['b4Kateter']??'', 'b4_kndg'=>$data['b4Kndg']??'', 'b4_nyt'=>$data['b4Nyt']??'',
            'b4_gang'=>$data['b4Gang']??'', 'b4_intake'=>$data['b4Intake']??'',
            'b5_porsi'=>$data['b5Porsi']??'', 'b5_diet'=>$data['b5Diet']??'', 'b5_pbb'=>$data['b5PBB']??'', 'b5_pbbjml'=>$data['b5PBBjml']??'',
            'b5_mulut'=>$data['b5Mulut']??'', 'b5_mukosa'=>$data['b5Mukosa']??'', 'b5_abdomen'=>$data['b5Abdomen']??'',
            'b5_peristaltik'=>$data['b5Peristaltik']??'', 'b5_bab_frek'=>$data['b5BABFrek']??'', 'b5_bab_teratur'=>$data['b5BABTeratur']??'',
            'b5_bab_terakhir'=>$data['b5BABTerakhir']??'',
        ];

        if ($existing) {
            $set = implode(',', array_map(fn($k) => "`$k` = :$k", array_keys($cols)));
            $stmt = $pdo->prepare("UPDATE rawat_inap SET $set WHERE id = :id");
            $cols['id'] = $existing['id'];
            $stmt->execute($cols);
        } else {
            $fields = implode(',', array_map(fn($k) => "`$k`", array_keys($cols)));
            $binds  = implode(',', array_map(fn($k) => ":$k", array_keys($cols)));
            $stmt = $pdo->prepare("INSERT INTO rawat_inap ($fields) VALUES ($binds)");
            $stmt->execute($cols);
        }
        jsonResponse(['success' => true]);
    }

    case 'getPengkajianByRM': {
        $noRM = $data[0] ?? $data['noRM'] ?? '';
        $stmt = $pdo->prepare("SELECT * FROM rawat_inap WHERE no_rm = ? ORDER BY id ASC");
        $stmt->execute([$noRM]);
        jsonResponse(array_map('mapPengkajianRow', $stmt->fetchAll()));
    }

    // ════════════════════════════════════════════════════════
    // DIAGNOSA KEPERAWATAN
    // ════════════════════════════════════════════════════════
    case 'simpanDiagnosaKep': {
        $stmt = $pdo->prepare("INSERT INTO diagnosa_keperawatan
            (no_rm, nama_pasien, tanggal, diagnosa, prioritas, data_subjektif, data_objektif, tujuan, intervensi, status)
            VALUES (?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([
            $data['noRM']??'', $data['namaPasien']??'', nowDate(), $data['diagnosa']??'', $data['prioritas']??'',
            $data['dataSubjektif']??'', $data['dataObjektif']??'', $data['tujuan']??'', $data['intervensi']??'', $data['status']??''
        ]);
        jsonResponse(['success' => true]);
    }

    case 'getDiagnosaByRM': {
        $noRM = $data[0] ?? $data['noRM'] ?? '';
        $stmt = $pdo->prepare("SELECT * FROM diagnosa_keperawatan WHERE no_rm = ? ORDER BY id ASC");
        $stmt->execute([$noRM]);
        jsonResponse(array_map('mapDxRow', $stmt->fetchAll()));
    }

    // ════════════════════════════════════════════════════════
    // IMPLEMENTASI KEPERAWATAN
    // ════════════════════════════════════════════════════════
    case 'simpanImplementasi': {
        $id = $data['idImpl'] ?? ('IMPL-' . round(microtime(true) * 1000));
        $stmt = $pdo->prepare("INSERT INTO implementasi_kep
            (id_impl, no_rm, nama_pasien, tanggal, jam, diagnosa_kep, implementasi, respon_pasien, paraf_perawat, tgl_input, jam_input)
            VALUES (?,?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([
            $id, $data['noRM']??'', $data['namaPasien']??'', $data['tanggal']??'', $data['jam']??'',
            $data['diagnosaKep']??'', $data['implementasi']??'', $data['responPasien']??'', $data['parafPerawat']??'',
            nowDate(), nowTime()
        ]);
        jsonResponse(['success' => true]);
    }

    case 'getImplementasiByRM': {
        $noRM = $data[0] ?? $data['noRM'] ?? '';
        $stmt = $pdo->prepare("SELECT * FROM implementasi_kep WHERE no_rm = ? ORDER BY tgl_input DESC, jam_input DESC");
        $stmt->execute([$noRM]);
        jsonResponse(array_map('mapImplRow', $stmt->fetchAll()));
    }

    case 'updateImplementasi': {
        $stmt = $pdo->prepare("UPDATE implementasi_kep SET
            tanggal=?, jam=?, diagnosa_kep=?, implementasi=?, respon_pasien=?, paraf_perawat=?
            WHERE id_impl = ?");
        $ok = $stmt->execute([
            $data['tanggal']??'', $data['jam']??'', $data['diagnosaKep']??'', $data['implementasi']??'',
            $data['responPasien']??'', $data['parafPerawat']??'', $data['idImpl']??''
        ]);
        jsonResponse(['success' => $ok && $stmt->rowCount() >= 0]);
    }

    case 'hapusImplementasi': {
        $id = $data[0] ?? $data['idImpl'] ?? '';
        $stmt = $pdo->prepare("DELETE FROM implementasi_kep WHERE id_impl = ?");
        $stmt->execute([$id]);
        jsonResponse(['success' => $stmt->rowCount() > 0]);
    }

    // ════════════════════════════════════════════════════════
    // CPPT
    // ════════════════════════════════════════════════════════
    case 'simpanCPPT': {
        $stmt = $pdo->prepare("INSERT INTO cppt
            (no_rm, nama_pasien, tanggal, jam, profesi, nama_ppa, subjektif, objektif, assessment, planning, instruksi, verifikasi)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([
            $data['noRM']??'', $data['namaPasien']??'', $data['tanggal']??'', $data['jam']??'',
            $data['profesi']??'', $data['nama']??'', $data['subjektif']??'', $data['objektif']??'',
            $data['assessment']??'', $data['planning']??'', $data['instruksi']??'', $data['verifikasi']??''
        ]);
        jsonResponse(['success' => true]);
    }

    case 'getCPPTByRM': {
        $noRM = $data[0] ?? $data['noRM'] ?? '';
        $stmt = $pdo->prepare("SELECT * FROM cppt WHERE no_rm = ? ORDER BY id DESC");
        $stmt->execute([$noRM]);
        jsonResponse(array_map('mapCpptRow', $stmt->fetchAll()));
    }

    case 'updateCPPT': {
        // Cari baris lama berdasarkan kombinasi tanggal+jam+profesi+nama lama (seperti Code.gs)
        $stmt = $pdo->prepare("SELECT id FROM cppt WHERE no_rm=? AND tanggal=? AND jam=? AND profesi=? AND nama_ppa=? LIMIT 1");
        $stmt->execute([
            $data['noRM']??'', $data['tanggalLama']??'', $data['jamLama']??'',
            $data['profesiLama']??'', $data['namaLama']??''
        ]);
        $row = $stmt->fetch();
        if (!$row) jsonResponse(['success' => false, 'message' => 'Data CPPT tidak ditemukan.']);

        $upd = $pdo->prepare("UPDATE cppt SET tanggal=?, jam=?, profesi=?, nama_ppa=?, subjektif=?, objektif=?, assessment=?, planning=?, instruksi=?, verifikasi=? WHERE id=?");
        $upd->execute([
            $data['tanggal']??'', $data['jam']??'', $data['profesi']??'', $data['nama']??'',
            $data['subjektif']??'', $data['objektif']??'', $data['assessment']??'', $data['planning']??'',
            $data['instruksi']??'', $data['verifikasi']??'', $row['id']
        ]);
        jsonResponse(['success' => true]);
    }

    // ════════════════════════════════════════════════════════
    // DISCHARGE PLANNING
    // ════════════════════════════════════════════════════════
    case 'simpanDischarge': {
        $stmt = $pdo->prepare("INSERT INTO discharge_planning
            (no_rm, nama_pasien, tgl_input, tgl_rencana, kondisi_pulang, cara_pulang, transportasi, pengantar,
             tujuan_pulang, kontrol_poli, jadwal_kontrol, dokter_kontrol, perlu_rujukan, tujuan_rujukan,
             pemahaman_pasien, pemahaman_keluarga, nama_petugas, catatan, obat_pulang)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([
            $data['noRM']??'', $data['namaPasien']??'', nowDate(), $data['tglRencana']??'',
            $data['kondisiPulang']??'', $data['caraPulang']??'', $data['transportasi']??'', $data['pengantar']??'',
            $data['tujuanPulang']??'', $data['kontrolPoliklinik']??'', $data['jadwalKontrol']??'', $data['dokterKontrol']??'',
            $data['perluRujukan']??'', $data['tujuanRujukan']??'', $data['pemahamanPasien']??'', $data['pemahamanKeluarga']??'',
            $data['namaPetugas']??'', $data['catatan']??'', json_encode($data['obatPulang'] ?? [])
        ]);
        jsonResponse(['success' => true]);
    }

    case 'getDischargeByRM': {
        $noRM = $data[0] ?? $data['noRM'] ?? '';
        $stmt = $pdo->prepare("SELECT * FROM discharge_planning WHERE no_rm = ? ORDER BY id ASC");
        $stmt->execute([$noRM]);
        jsonResponse(array_map('mapDischargeRow', $stmt->fetchAll()));
    }

    // ════════════════════════════════════════════════════════
    // RIWAYAT PEMERIKSAAN
    // ════════════════════════════════════════════════════════
    case 'simpanRiwayat': {
        $id = $data['idRiwayat'] ?? ('RW-' . round(microtime(true) * 1000));
        $stmt = $pdo->prepare("INSERT INTO riwayat_pemeriksaan
            (id_riwayat, no_rm, nama_pasien, tanggal, kategori, kat_label, judul, keterangan, nama_file, tipe_file, file_base64, tgl_input, jam_input)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([
            $id, $data['noRM']??'', $data['namaPasien']??'', $data['tanggal']??'', $data['kategori']??'',
            $data['katLabel']??'', $data['judul']??'', $data['keterangan']??'', $data['namaFile']??'',
            $data['tipeFile']??'', $data['fileBase64']??'', nowDate(), nowTime()
        ]);
        jsonResponse(['success' => true, 'idRiwayat' => $id]);
    }

    case 'getRiwayatByRM': {
        $noRM = $data[0] ?? $data['noRM'] ?? '';
        $stmt = $pdo->prepare("SELECT * FROM riwayat_pemeriksaan WHERE no_rm = ? ORDER BY tgl_input DESC, jam_input DESC");
        $stmt->execute([$noRM]);
        jsonResponse(array_map('mapRiwayatRow', $stmt->fetchAll()));
    }

    case 'hapusRiwayat': {
        $id = $data[0] ?? $data['idRiwayat'] ?? '';
        $stmt = $pdo->prepare("DELETE FROM riwayat_pemeriksaan WHERE id_riwayat = ?");
        $stmt->execute([$id]);
        jsonResponse(['success' => $stmt->rowCount() > 0]);
    }

    // ════════════════════════════════════════════════════════
    // OPERAN JAGA
    // ════════════════════════════════════════════════════════
    case 'simpanOperanJaga': {
        $id = $data['idOperan'] ?? ('OJ-' . round(microtime(true) * 1000));
        $chk = $pdo->prepare("SELECT id_operan, tgl_input, jam_input FROM operan_jaga WHERE id_operan = ?");
        $chk->execute([$id]);
        $existing = $chk->fetch();

        $cols = [
            'id_operan'=>$id, 'tanggal'=>$data['tanggal']??'', 'shift'=>$data['shift']??'', 'ruangan'=>$data['ruangan']??'',
            'm1_jml_perawat'=>$data['m1JmlPerawat']??'0', 'm1_nama_perawat'=>$data['m1NamaPerawat']??'[]',
            'm2_alat'=>$data['m2Alat']??'[]',
            'm3_jml_awal'=>$data['m3JmlAwal']??'0', 'm3_baru'=>$data['m3Baru']??'0', 'm3_meninggal'=>$data['m3Meninggal']??'0',
            'm3_pulang'=>$data['m3Pulang']??'0', 'm3_minimal'=>$data['m3Minimal']??'0', 'm3_parsial'=>$data['m3Parsial']??'0',
            'm3_total'=>$data['m3Total']??'0', 'm3_ket'=>$data['m3Ket']??'',
            'm4_bpjs'=>$data['m4BPJS']??'0', 'm4_umum'=>$data['m4Umum']??'0', 'm4_ket'=>$data['m4Ket']??'',
            'm5_ikp'=>$data['m5IKP']??'[]', 'm5_ket'=>$data['m5Ket']??'',
            'ttd_pemberi'=>$data['ttdPemberi']??'', 'ttd_penerima'=>$data['ttdPenerima']??'',
            'ttd_pemberi_img'=>$data['ttdPemberiImg']??'', 'ttd_penerima_img'=>$data['ttdPenerimaImg']??'',
            'status_operan'=>$data['statusOperan']??'Draft',
        ];

        if ($existing) {
            $cols['tgl_input'] = $existing['tgl_input'] ?: nowDate();
            $cols['jam_input'] = $existing['jam_input'] ?: nowTime();
            $set = implode(',', array_map(fn($k) => "`$k` = :$k", array_keys($cols)));
            $stmt = $pdo->prepare("UPDATE operan_jaga SET $set WHERE id_operan = :id_operan");
            $stmt->execute($cols);
            jsonResponse(['success' => true, 'idOperan' => $id, 'mode' => 'update']);
        } else {
            $cols['tgl_input'] = nowDate();
            $cols['jam_input'] = nowTime();
            $fields = implode(',', array_map(fn($k) => "`$k`", array_keys($cols)));
            $binds  = implode(',', array_map(fn($k) => ":$k", array_keys($cols)));
            $stmt = $pdo->prepare("INSERT INTO operan_jaga ($fields) VALUES ($binds)");
            $stmt->execute($cols);
            jsonResponse(['success' => true, 'idOperan' => $id, 'mode' => 'insert']);
        }
    }

    case 'getAllOperan': {
        $stmt = $pdo->query("SELECT * FROM operan_jaga ORDER BY id_operan DESC");
        jsonResponse(array_map('mapOperanRow', $stmt->fetchAll()));
    }

    default:
        jsonResponse(['success' => false, 'message' => 'Aksi tidak dikenali: ' . $action]);
}

// ============================================================
// MAPPER: ubah snake_case DB -> PascalCase (sesuai format asli
// Code.gs supaya JS frontend Form.html tidak perlu diubah)
// ============================================================
function mapPasienRow($r) {
    return [
        'NoRM'=>$r['no_rm'],'Nama'=>$r['nama'],'Gender'=>$r['gender'],'Umur'=>$r['umur'],
        'TglLahir'=>$r['tgl_lahir'],'Alamat'=>$r['alamat'],'NoHP'=>$r['no_hp'],
        'Penjamin'=>$r['penjamin'],'NoBed'=>$r['no_bed'],'TglDaftar'=>$r['tgl_daftar'],
    ];
}

function mapPengkajianRow($r) {
    $map = [
        'no_rm'=>'NoRM','nama'=>'Nama','tgl_input'=>'TglInput','jam_input'=>'JamInput',
        'tgl_masuk'=>'TglMasuk','jam_masuk'=>'JamMasuk','ruangan'=>'Ruangan','kelas'=>'Kelas','no_bed'=>'NoBed',
        'dpjp'=>'DPJP','perawat'=>'Perawat','cara_masuk'=>'CaraMasuk','asal_pasien'=>'AsalPasien',
        'anamnesis'=>'Anamnesis','keluhan'=>'Keluhan','riwayat_penyakit'=>'RiwayatPenyakit',
        'riwayat_alergi'=>'RiwayatAlergi','alergi_detail'=>'AlergiDetail','obat_lama'=>'ObatLama',
        'riwayat_keluarga'=>'RiwayatKeluarga','riwayat_operasi'=>'RiwayatOperasi',
        'suhu'=>'Suhu','nadi'=>'Nadi','td'=>'TD','nafas'=>'Nafas','spo2'=>'SpO2','gda'=>'GDA','bb'=>'BB','tb'=>'TB',
        'gcs_eye'=>'GCSEye','gcs_verbal'=>'GCSVerbal','gcs_motor'=>'GCSMotor',
        'diagnosa_masuk'=>'DiagnosaMasuk','rencana_terapi'=>'RencanaTerapi','rencana_pemulangan'=>'RencanaPemulangan',
        'nilai_nyeri'=>'NilaiNyeri','lokasi_nyeri'=>'LokasiNyeri','sifat_nyeri'=>'SifatNyeri','frekuensi_nyeri'=>'FrekuensiNyeri',
        'status_fungsional'=>'StatusFungsional','risiko_jatuh'=>'RisikoJatuh',
        'status_pernikahan'=>'StatusPernikahan','agama'=>'Agama','pendidikan'=>'Pendidikan','pekerjaan'=>'Pekerjaan',
        'status_psikologi'=>'StatusPsikologi','dukungan_keluarga'=>'DukunganKeluarga',
        'b1_irama'=>'B1Irama','b1_jenis'=>'B1Jenis','b1_bunyi'=>'B1Bunyi','b1_sesak'=>'B1Sesak','b1_otot'=>'B1Otot','b1_batuk'=>'B1Batuk',
        'b1_sputum'=>'B1Sputum','b1_sputum_warna'=>'B1SputumWarna','b1_sputum_kons'=>'B1SputumKons',
        'b1_dada'=>'B1Dada','b1_alat_napas'=>'B1AlatNapas','b1_alat_napas_jenis'=>'B1AlatNapasJenis',
        'b1_alat_napas_flow'=>'B1AlatNapasFlow','b1_alat_napas_lpm'=>'B1AlatNapasLpm','b1_lain'=>'B1Lain',
        'b2_irama'=>'B2Irama','b2_s1s2'=>'B2S1S2','b2_s1s2_ket'=>'B2S1S2Ket','b2_nyeri_dada'=>'B2NyeriDada',
        'b2_suara_jantung'=>'B2SuaraJantung','b2_crt'=>'B2CRT','b2_akral'=>'B2Akral','b2_dvj'=>'B2DVJ','b2_cyan'=>'B2Cyan','b2_lain'=>'B2Lain',
        'b3_r_fisio'=>'B3RFisio','b3_r_pato'=>'B3RPato','b3_pusing'=>'B3Pusing','b3_pupil'=>'B3Pupil','b3_pupil_ukuran'=>'B3PupilUkuran',
        'b3_sklera'=>'B3Sklera','b3_lht'=>'B3Lht','b3_dngar'=>'B3Dngar','b3_tidur'=>'B3Tidur','b3_jam_tidur'=>'B3JamTidur',
        'b4_kbr'=>'B4Kbr','b4_jml'=>'B4Jml','b4_warna'=>'B4Warna','b4_bau'=>'B4Bau','b4_kateter'=>'B4Kateter',
        'b4_kndg'=>'B4Kndg','b4_nyt'=>'B4Nyt','b4_gang'=>'B4Gang','b4_intake'=>'B4Intake',
        'b5_porsi'=>'B5Porsi','b5_diet'=>'B5Diet','b5_pbb'=>'B5PBB','b5_pbbjml'=>'B5PBBjml','b5_mulut'=>'B5Mulut','b5_mukosa'=>'B5Mukosa',
        'b5_abdomen'=>'B5Abdomen','b5_peristaltik'=>'B5Peristaltik','b5_bab_frek'=>'B5BABFrek','b5_bab_teratur'=>'B5BABTeratur','b5_bab_terakhir'=>'B5BABTerakhir',
    ];
    $out = [];
    foreach ($map as $k => $v) $out[$v] = $r[$k] ?? '';
    return $out;
}

function mapDxRow($r) {
    return [
        'NoRM'=>$r['no_rm'],'NamaPasien'=>$r['nama_pasien'],'Tanggal'=>$r['tanggal'],'Diagnosa'=>$r['diagnosa'],
        'Prioritas'=>$r['prioritas'],'DataSubjektif'=>$r['data_subjektif'],'DataObjektif'=>$r['data_objektif'],
        'Tujuan'=>$r['tujuan'],'Intervensi'=>$r['intervensi'],'Status'=>$r['status'],
    ];
}

function mapImplRow($r) {
    return [
        'IDImpl'=>$r['id_impl'],'NoRM'=>$r['no_rm'],'NamaPasien'=>$r['nama_pasien'],'Tanggal'=>$r['tanggal'],'Jam'=>$r['jam'],
        'DiagnosaKep'=>$r['diagnosa_kep'],'Implementasi'=>$r['implementasi'],'ResponPasien'=>$r['respon_pasien'],
        'ParafPerawat'=>$r['paraf_perawat'],
    ];
}

function mapCpptRow($r) {
    return [
        'NoRM'=>$r['no_rm'],'NamaPasien'=>$r['nama_pasien'],'Tanggal'=>$r['tanggal'],'Jam'=>$r['jam'],
        'Profesi'=>$r['profesi'],'NamaPPA'=>$r['nama_ppa'],'Subjektif'=>$r['subjektif'],'Objektif'=>$r['objektif'],
        'Assessment'=>$r['assessment'],'Planning'=>$r['planning'],'Instruksi'=>$r['instruksi'],'Verifikasi'=>$r['verifikasi'],
    ];
}

function mapDischargeRow($r) {
    return [
        'NoRM'=>$r['no_rm'],'NamaPasien'=>$r['nama_pasien'],'TglRencana'=>$r['tgl_rencana'],
        'KondisiPulang'=>$r['kondisi_pulang'],'CaraPulang'=>$r['cara_pulang'],'Transportasi'=>$r['transportasi'],
        'Pengantar'=>$r['pengantar'],'TujuanPulang'=>$r['tujuan_pulang'],'KontrolPoli'=>$r['kontrol_poli'],
        'JadwalKontrol'=>$r['jadwal_kontrol'],'DokterKontrol'=>$r['dokter_kontrol'],
        'PemahamanPasien'=>$r['pemahaman_pasien'],'PemahamanKeluarga'=>$r['pemahaman_keluarga'],
        'NamaPetugas'=>$r['nama_petugas'],'Catatan'=>$r['catatan'],'ObatPulang'=>$r['obat_pulang'],
    ];
}

function mapRiwayatRow($r) {
    return [
        'IDRiwayat'=>$r['id_riwayat'],'NoRM'=>$r['no_rm'],'Tanggal'=>$r['tanggal'],'Kategori'=>$r['kategori'],
        'KatLabel'=>$r['kat_label'],'Judul'=>$r['judul'],'Keterangan'=>$r['keterangan'],
        'NamaFile'=>$r['nama_file'],'TipeFile'=>$r['tipe_file'],'FileBase64'=>$r['file_base64'],
    ];
}

function mapOperanRow($r) {
    return [
        'IDOperan'=>$r['id_operan'],'Tanggal'=>$r['tanggal'],'Shift'=>$r['shift'],'Ruangan'=>$r['ruangan'],
        'StatusOperan'=>$r['status_operan'],
        'M1JmlPerawat'=>$r['m1_jml_perawat'],'M1NamaPerawat'=>$r['m1_nama_perawat'],'M2Alat'=>$r['m2_alat'],
        'M3JmlAwal'=>$r['m3_jml_awal'],'M3Baru'=>$r['m3_baru'],'M3Meninggal'=>$r['m3_meninggal'],'M3Pulang'=>$r['m3_pulang'],
        'M3Minimal'=>$r['m3_minimal'],'M3Parsial'=>$r['m3_parsial'],'M3Total'=>$r['m3_total'],'M3Ket'=>$r['m3_ket'],
        'M4BPJS'=>$r['m4_bpjs'],'M4Umum'=>$r['m4_umum'],'M4Ket'=>$r['m4_ket'],
        'M5IKP'=>$r['m5_ikp'],'M5Ket'=>$r['m5_ket'],
        'TTDPemberi'=>$r['ttd_pemberi'],'TTDPenerima'=>$r['ttd_penerima'],
        'TTDPemberiImg'=>$r['ttd_pemberi_img'],'TTDPenerimaImg'=>$r['ttd_penerima_img'],
    ];
}
