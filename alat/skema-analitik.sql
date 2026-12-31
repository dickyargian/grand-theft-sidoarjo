-- Skema Cloudflare D1 untuk analitik privat Grand Theft Sidoarjo
-- Catatan: functions/api/catat.js & laporan.js juga otomatis menjalankan CREATE TABLE IF NOT EXISTS,
-- jadi tabel akan tetap terbuat otomatis walau skema ini tidak dijalankan manual.

CREATE TABLE IF NOT EXISTS pemain (
  player_id TEXT PRIMARY KEY,
  nama TEXT NOT NULL DEFAULT '',
  kota TEXT NOT NULL DEFAULT '',
  negara TEXT NOT NULL DEFAULT '',
  perangkat TEXT NOT NULL DEFAULT 'PC',
  kendaraan_terakhir TEXT NOT NULL DEFAULT '',
  stage_terakhir TEXT NOT NULL DEFAULT '',
  poin_terbaik INTEGER NOT NULL DEFAULT 0,
  total_kunjungan INTEGER NOT NULL DEFAULT 0,
  total_main INTEGER NOT NULL DEFAULT 0,
  total_finish INTEGER NOT NULL DEFAULT 0,
  pertama_kali TEXT NOT NULL,
  terakhir_kali TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS aktivitas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id TEXT NOT NULL,
  nama TEXT NOT NULL DEFAULT '',
  jenis TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT '',
  kendaraan TEXT NOT NULL DEFAULT '',
  diff TEXT NOT NULL DEFAULT '',
  poin INTEGER NOT NULL DEFAULT 0,
  jarak INTEGER NOT NULL DEFAULT 0,
  kota TEXT NOT NULL DEFAULT '',
  negara TEXT NOT NULL DEFAULT '',
  perangkat TEXT NOT NULL DEFAULT 'PC',
  dibuat_pada TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pemain_terakhir ON pemain(terakhir_kali DESC);
CREATE INDEX IF NOT EXISTS idx_aktivitas_waktu ON aktivitas(dibuat_pada DESC);
CREATE INDEX IF NOT EXISTS idx_aktivitas_player ON aktivitas(player_id);
CREATE INDEX IF NOT EXISTS idx_aktivitas_jenis ON aktivitas(jenis);

-- Skema Akun Google OAuth & Cloud Save
CREATE TABLE IF NOT EXISTS akun (
  google_sub TEXT PRIMARY KEY,
  email TEXT NOT NULL DEFAULT '',
  nama_google TEXT NOT NULL DEFAULT '',
  foto TEXT NOT NULL DEFAULT '',
  dibuat_pada TEXT NOT NULL,
  login_terakhir TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sesi_akun (
  token_hash TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL,
  dibuat_pada TEXT NOT NULL,
  kedaluwarsa TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS progres_akun (
  google_sub TEXT PRIMARY KEY,
  data_json TEXT NOT NULL,
  versi INTEGER NOT NULL DEFAULT 1,
  diperbarui_pada TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sesi_sub ON sesi_akun(google_sub);
CREATE INDEX IF NOT EXISTS idx_sesi_exp ON sesi_akun(kedaluwarsa);
