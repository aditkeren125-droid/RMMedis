<?php
// ============================================================
// install.php — Jalankan SEKALI lewat browser untuk membuat
// user default (admin, dokter1, perawat1) dengan password
// ter-hash SHA-256 yang konsisten dengan api.php.
//
// Setelah sukses, SEBAIKNYA file ini dihapus / diberi proteksi.
// ============================================================
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/functions.php';

$pdo = getDB();

$defaultUsers = [
    ['admin',    'admin123',    'Admin',   'Administrator'],
    ['dokter1',  'dokter123',   'Dokter',  'dr. Budi Santoso, Sp.PD'],
    ['perawat1', 'perawat123',  'Perawat', 'Ns. Sari Dewi, S.Kep'],
];

$hasil = [];
foreach ($defaultUsers as [$u, $p, $role, $nama]) {
    $chk = $pdo->prepare("SELECT username FROM users WHERE username = ?");
    $chk->execute([$u]);
    if ($chk->fetch()) {
        $hasil[] = "⏭️  '$u' sudah ada, dilewati.";
        continue;
    }
    $stmt = $pdo->prepare("INSERT INTO users (username, password, role, nama_lengkap) VALUES (?,?,?,?)");
    $stmt->execute([$u, hashPassword($p), $role, $nama]);
    $hasil[] = "✅ User '$u' berhasil dibuat (password: $p).";
}
?>
<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8"><title>Install ERM Medis</title>
<style>
body{font-family:system-ui,sans-serif;background:#0f0f1a;color:#e2e8f0;padding:40px;line-height:1.7}
.box{max-width:640px;margin:0 auto;background:#1a1a2e;border-radius:14px;padding:28px 32px;box-shadow:0 8px 24px rgba(0,0,0,.4)}
h2{color:#4f9cff;margin-top:0}
code{background:#0f0f1a;padding:2px 8px;border-radius:6px;color:#7ee787}
.warn{background:#3a2a10;border-left:4px solid #f5a623;padding:12px 16px;border-radius:8px;margin-top:20px;font-size:14px}
a{color:#4f9cff}
</style></head>
<body>
<div class="box">
  <h2>🏥 Instalasi ERM Medis</h2>
  <p>Status pembuatan akun default:</p>
  <ul><?php foreach ($hasil as $h) echo "<li>$h</li>"; ?></ul>
  <p>Silakan login dengan salah satu akun berikut:</p>
  <ul>
    <li><code>admin / admin123</code></li>
    <li><code>dokter1 / dokter123</code></li>
    <li><code>perawat1 / perawat123</code></li>
  </ul>
  <p><a href="index.php">➡️ Masuk ke Aplikasi ERM Medis</a></p>
  <div class="warn">⚠️ Demi keamanan, hapus atau rename file <code>install.php</code> ini setelah proses instalasi selesai.</div>
</div>
</body></html>
