-- ============================================================
-- ERM MEDIS - Skema Database MySQL (untuk XAMPP / phpMyAdmin)
-- Konversi dari Google Sheets ke MySQL
-- ============================================================

CREATE DATABASE IF NOT EXISTS erm_medis CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE erm_medis;

-- ── USERS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  username VARCHAR(50) PRIMARY KEY,
  password VARCHAR(255) NOT NULL,      -- disimpan sebagai hash SHA-256
  role VARCHAR(30) NOT NULL,
  nama_lengkap VARCHAR(150) NOT NULL
) ENGINE=InnoDB;

-- ── MASTER PASIEN ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS master_pasien (
  no_rm VARCHAR(30) PRIMARY KEY,
  nama VARCHAR(150) NOT NULL,
  gender VARCHAR(20),
  umur INT,
  tgl_lahir VARCHAR(20),
  alamat VARCHAR(255),
  no_hp VARCHAR(30),
  penjamin VARCHAR(30),
  no_bed VARCHAR(20),
  tgl_daftar VARCHAR(20)
) ENGINE=InnoDB;

-- ── RAWAT INAP (Pengkajian Awal) ────────────────────────────
CREATE TABLE IF NOT EXISTS rawat_inap (
  id INT AUTO_INCREMENT PRIMARY KEY,
  no_rm VARCHAR(30) NOT NULL,
  nama TEXT,
  tgl_input TEXT,
  jam_input TEXT,
  tgl_masuk TEXT,
  jam_masuk TEXT,
  ruangan TEXT,
  kelas TEXT,
  no_bed TEXT,
  dpjp TEXT,
  perawat TEXT,
  cara_masuk TEXT,
  asal_pasien TEXT,
  anamnesis TEXT,
  keluhan TEXT,
  riwayat_penyakit TEXT,
  riwayat_alergi TEXT,
  alergi_detail TEXT,
  obat_lama TEXT,
  riwayat_keluarga TEXT,
  riwayat_operasi TEXT,
  suhu TEXT, nadi TEXT, td TEXT, nafas TEXT,
  spo2 TEXT, gda TEXT, bb TEXT, tb TEXT,
  gcs_eye TEXT, gcs_verbal TEXT, gcs_motor TEXT,
  diagnosa_masuk TEXT, rencana_terapi TEXT, rencana_pemulangan TEXT,
  nilai_nyeri TEXT, lokasi_nyeri TEXT, sifat_nyeri TEXT,
  frekuensi_nyeri TEXT,
  status_fungsional TEXT, risiko_jatuh TEXT,
  status_pernikahan TEXT, agama TEXT, pendidikan TEXT,
  pekerjaan TEXT, status_psikologi TEXT, dukungan_keluarga TEXT,
  b1_irama TEXT, b1_jenis TEXT, b1_bunyi TEXT,
  b1_sesak TEXT, b1_otot TEXT, b1_batuk TEXT,
  b1_sputum TEXT, b1_sputum_warna TEXT, b1_sputum_kons TEXT,
  b1_dada TEXT, b1_alat_napas TEXT, b1_alat_napas_jenis TEXT,
  b1_alat_napas_flow TEXT, b1_alat_napas_lpm TEXT, b1_lain TEXT,
  b2_irama TEXT, b2_s1s2 TEXT, b2_s1s2_ket TEXT,
  b2_nyeri_dada TEXT, b2_suara_jantung TEXT, b2_crt TEXT,
  b2_akral TEXT, b2_dvj TEXT, b2_cyan TEXT, b2_lain TEXT,
  b3_r_fisio TEXT, b3_r_pato TEXT, b3_pusing TEXT,
  b3_pupil TEXT, b3_pupil_ukuran TEXT, b3_sklera TEXT,
  b3_lht TEXT, b3_dngar TEXT, b3_tidur TEXT, b3_jam_tidur TEXT,
  b4_kbr TEXT, b4_jml TEXT, b4_warna TEXT, b4_bau TEXT,
  b4_kateter TEXT, b4_kndg TEXT, b4_nyt TEXT, b4_gang TEXT, b4_intake TEXT,
  b5_porsi TEXT, b5_diet TEXT, b5_pbb TEXT, b5_pbbjml TEXT,
  b5_mulut TEXT, b5_mukosa TEXT, b5_abdomen TEXT,
  b5_peristaltik TEXT, b5_bab_frek TEXT, b5_bab_teratur TEXT,
  b5_bab_terakhir TEXT,
  UNIQUE KEY uniq_no_rm (no_rm),
  INDEX idx_no_rm (no_rm)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Catatan: kolom dibuat TEXT (bukan VARCHAR) karena tabel ini punya
-- ±100 kolom; dengan VARCHAR+utf8mb4 total ukuran baris bisa melebihi
-- batas InnoDB (error 'Row size too large'). TEXT disimpan di luar
-- halaman utama baris sehingga aman di semua konfigurasi MySQL/MariaDB.

-- ── DIAGNOSA KEPERAWATAN ────────────────────────────────────
CREATE TABLE IF NOT EXISTS diagnosa_keperawatan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  no_rm VARCHAR(30) NOT NULL,
  nama_pasien VARCHAR(150),
  tanggal VARCHAR(20),
  diagnosa VARCHAR(255),
  prioritas VARCHAR(30),
  data_subjektif TEXT,
  data_objektif TEXT,
  tujuan TEXT,
  intervensi TEXT,
  status VARCHAR(30),
  INDEX idx_no_rm (no_rm)
) ENGINE=InnoDB;

-- ── IMPLEMENTASI KEPERAWATAN ────────────────────────────────
CREATE TABLE IF NOT EXISTS implementasi_kep (
  id_impl VARCHAR(40) PRIMARY KEY,
  no_rm VARCHAR(30) NOT NULL,
  nama_pasien VARCHAR(150),
  tanggal VARCHAR(20),
  jam VARCHAR(10),
  diagnosa_kep VARCHAR(255),
  implementasi TEXT,
  respon_pasien TEXT,
  paraf_perawat VARCHAR(150),
  tgl_input VARCHAR(20),
  jam_input VARCHAR(20),
  INDEX idx_no_rm (no_rm)
) ENGINE=InnoDB;

-- ── CPPT ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cppt (
  id INT AUTO_INCREMENT PRIMARY KEY,
  no_rm VARCHAR(30) NOT NULL,
  nama_pasien VARCHAR(150),
  tanggal VARCHAR(20),
  jam VARCHAR(10),
  profesi VARCHAR(30),
  nama_ppa VARCHAR(150),
  subjektif TEXT,
  objektif TEXT,
  assessment TEXT,
  planning TEXT,
  instruksi TEXT,
  verifikasi TEXT,
  INDEX idx_no_rm (no_rm)
) ENGINE=InnoDB;

-- ── DISCHARGE PLANNING ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS discharge_planning (
  id INT AUTO_INCREMENT PRIMARY KEY,
  no_rm VARCHAR(30) NOT NULL,
  nama_pasien VARCHAR(150),
  tgl_input VARCHAR(20),
  tgl_rencana VARCHAR(20),
  kondisi_pulang VARCHAR(30),
  cara_pulang VARCHAR(30),
  transportasi VARCHAR(30),
  pengantar VARCHAR(30),
  tujuan_pulang VARCHAR(30),
  kontrol_poli VARCHAR(100),
  jadwal_kontrol VARCHAR(20),
  dokter_kontrol VARCHAR(150),
  perlu_rujukan VARCHAR(10),
  tujuan_rujukan VARCHAR(150),
  pemahaman_pasien VARCHAR(20),
  pemahaman_keluarga VARCHAR(20),
  nama_petugas VARCHAR(150),
  catatan TEXT,
  obat_pulang TEXT,   -- JSON string
  INDEX idx_no_rm (no_rm)
) ENGINE=InnoDB;

-- ── RIWAYAT PEMERIKSAAN ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS riwayat_pemeriksaan (
  id_riwayat VARCHAR(40) PRIMARY KEY,
  no_rm VARCHAR(30) NOT NULL,
  nama_pasien VARCHAR(150),
  tanggal VARCHAR(20),
  kategori VARCHAR(30),
  kat_label VARCHAR(50),
  judul VARCHAR(255),
  keterangan TEXT,
  nama_file VARCHAR(255),
  tipe_file VARCHAR(100),
  file_base64 LONGTEXT,      -- max ~4MB file, disimpan sbg base64
  tgl_input VARCHAR(20),
  jam_input VARCHAR(20),
  INDEX idx_no_rm (no_rm)
) ENGINE=InnoDB;

-- ── OPERAN JAGA ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS operan_jaga (
  id_operan VARCHAR(40) PRIMARY KEY,
  tanggal VARCHAR(20),
  shift VARCHAR(20),
  ruangan VARCHAR(100),
  tgl_input VARCHAR(20),
  jam_input VARCHAR(20),
  m1_jml_perawat VARCHAR(10),
  m1_nama_perawat TEXT,        -- JSON array
  m2_alat TEXT,                 -- JSON array
  m3_jml_awal VARCHAR(10), m3_baru VARCHAR(10), m3_meninggal VARCHAR(10), m3_pulang VARCHAR(10),
  m3_minimal VARCHAR(10), m3_parsial VARCHAR(10), m3_total VARCHAR(10), m3_ket TEXT,
  m4_bpjs VARCHAR(10), m4_umum VARCHAR(10), m4_ket TEXT,
  m5_ikp TEXT,                  -- JSON array
  m5_ket TEXT,
  ttd_pemberi VARCHAR(150), ttd_penerima VARCHAR(150),
  ttd_pemberi_img LONGTEXT,     -- tanda tangan digital (base64 PNG)
  ttd_penerima_img LONGTEXT,
  status_operan VARCHAR(20)
) ENGINE=InnoDB;

-- ── DATA AWAL (default) ─────────────────────────────────────
-- Password di-hash SHA-256:
--   admin123    -> 240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a
--   dokter123   -> (dihasilkan otomatis oleh install.php, lihat catatan di README)
--   perawat123  -> (dihasilkan otomatis oleh install.php)
-- Gunakan install.php agar hash dibuat otomatis dan konsisten dengan PHP hash().

INSERT IGNORE INTO master_pasien (no_rm, nama, gender, umur, tgl_lahir, alamat, no_hp, penjamin, no_bed, tgl_daftar) VALUES
('RM-000001','Sukimah Bin Tergumyek','Perempuan',61,'1964-06-30','Jl. Mawar No.5','08123456789','BPJS','A-01','11/12/2025'),
('RM-000002','Budi Santoso','Laki-laki',45,'1980-03-15','Jl. Melati No.2','08567891234','Umum','B-05','12/12/2025'),
('RM-000003','Dewi Rahayu','Perempuan',33,'1992-07-20','Jl. Kenanga No.8','08912345678','BPJS','','13/12/2025');
