-- ============================================================
-- fix_rawat_inap.sql (v2 — FINAL)
-- Perbaikan tabel rawat_inap yang gagal dibuat karena error:
--   #1118 - Row size too large (> 8126)
-- Solusi: ubah hampir semua kolom jadi TEXT (disimpan di luar
-- halaman utama baris InnoDB), sehingga TIDAK PERNAH kena batas
-- ukuran baris, apapun konfigurasi server MySQL/MariaDB-nya.
-- Hanya `no_rm` yang tetap VARCHAR karena dipakai untuk pencarian.
-- ============================================================
USE erm_medis;

DROP TABLE IF EXISTS rawat_inap;

CREATE TABLE rawat_inap (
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
