-- Database Platform Kost Eksklusif
-- Kompatibel dengan MySQL 8.0 / MySQL Workbench 8.0 CE
-- Sumber: SRS_Platform_Kost_Eksklusif.docx, FINALLL.pptx.pdf, Figma desain12.pdf
-- Jalankan seluruh skrip ini pada koneksi lokal/dev yang benar.

CREATE DATABASE IF NOT EXISTS kost_eksklusif_final
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE kost_eksklusif_final;

-- Akun tunggal memakai kolom peran agar perubahan pencari -> penghuni
-- mempertahankan identitas serta riwayat pengguna.
CREATE TABLE pengguna (
    id_pengguna BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    nama_lengkap VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL,
    no_telepon VARCHAR(20) NOT NULL,
    password_hash VARCHAR(255) NOT NULL COMMENT 'Hash bcrypt/Argon2; jangan simpan password asli',
    peran ENUM('Pencari','Penghuni','Pemilik') NOT NULL DEFAULT 'Pencari',
    persetujuan_data TINYINT(1) NOT NULL DEFAULT 0,
    tgl_persetujuan_data DATETIME NULL,
    status_akun ENUM('Aktif','Nonaktif','Terhapus') NOT NULL DEFAULT 'Aktif',
    dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    diperbarui_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    dihapus_pada DATETIME NULL,
    PRIMARY KEY (id_pengguna),
    UNIQUE KEY uq_pengguna_email (email),
    KEY idx_pengguna_peran_status (peran, status_akun),
    CONSTRAINT chk_pengguna_persetujuan CHECK (persetujuan_data IN (0,1))
) ENGINE=InnoDB;

CREATE TABLE otp_verifikasi (
    id_otp BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_pengguna BIGINT UNSIGNED NOT NULL,
    kode_otp CHAR(6) NOT NULL,
    tujuan ENUM('Verifikasi Email','Reset Password') NOT NULL,
    tgl_dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tgl_kadaluarsa DATETIME NOT NULL,
    tgl_digunakan DATETIME NULL,
    PRIMARY KEY (id_otp),
    KEY idx_otp_pengguna_tujuan (id_pengguna, tujuan, tgl_kadaluarsa),
    CONSTRAINT fk_otp_pengguna FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_otp_6_digit CHECK (kode_otp REGEXP '^[0-9]{6}$')
) ENGINE=InnoDB;

CREATE TABLE kost (
    id_kost BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    nama_kost VARCHAR(100) NOT NULL,
    alamat_lengkap VARCHAR(500) NOT NULL,
    tautan_peta VARCHAR(500) NULL,
    deskripsi TEXT NULL,
    peraturan TEXT NULL,
    nama_bank VARCHAR(100) NULL,
    nomor_rekening VARCHAR(50) NULL,
    nama_pemilik_rekening VARCHAR(150) NULL,
    diperbarui_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id_kost)
) ENGINE=InnoDB;

CREATE TABLE kamar (
    id_kamar BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_kost BIGINT UNSIGNED NOT NULL,
    nomor_kamar VARCHAR(20) NOT NULL,
    tipe_kamar VARCHAR(50) NOT NULL,
    jenis_kamar VARCHAR(50) NOT NULL COMMENT 'Contoh: Putra, Putri, Campur',
    deskripsi TEXT NULL,
    tarif_bulanan DECIMAL(12,2) NOT NULL,
    status_kamar ENUM('Tersedia','Dipesan','Terisi','Nonaktif') NOT NULL DEFAULT 'Tersedia',
    dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    diperbarui_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id_kamar),
    UNIQUE KEY uq_kamar_nomor_per_kost (id_kost, nomor_kamar),
    KEY idx_kamar_kost (id_kost),
    KEY idx_kamar_status_tarif (status_kamar, tarif_bulanan),
    KEY idx_kamar_tipe_jenis (tipe_kamar, jenis_kamar),
    CONSTRAINT fk_kamar_kost FOREIGN KEY (id_kost) REFERENCES kost(id_kost)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_kamar_tarif CHECK (tarif_bulanan >= 0)
) ENGINE=InnoDB;

-- Riwayat tarif dipakai agar perubahan harga tidak mengubah transaksi lama.
CREATE TABLE riwayat_tarif_kamar (
    id_riwayat_tarif BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_kamar BIGINT UNSIGNED NOT NULL,
    tarif_bulanan DECIMAL(12,2) NOT NULL,
    berlaku_mulai DATE NOT NULL,
    berlaku_sampai DATE NULL,
    diubah_oleh BIGINT UNSIGNED NULL,
    dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_riwayat_tarif),
    KEY idx_tarif_kamar_tanggal (id_kamar, berlaku_mulai, berlaku_sampai),
    CONSTRAINT fk_tarif_kamar FOREIGN KEY (id_kamar) REFERENCES kamar(id_kamar)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_tarif_pengubah FOREIGN KEY (diubah_oleh) REFERENCES pengguna(id_pengguna)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT chk_riwayat_tarif CHECK (tarif_bulanan >= 0)
) ENGINE=InnoDB;

CREATE TABLE fasilitas (
    id_fasilitas BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    nama_fasilitas VARCHAR(100) NOT NULL,
    deskripsi VARCHAR(255) NULL,
    PRIMARY KEY (id_fasilitas),
    UNIQUE KEY uq_fasilitas_nama (nama_fasilitas)
) ENGINE=InnoDB;

CREATE TABLE kamar_fasilitas (
    id_kamar BIGINT UNSIGNED NOT NULL,
    id_fasilitas BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (id_kamar, id_fasilitas),
    CONSTRAINT fk_kf_kamar FOREIGN KEY (id_kamar) REFERENCES kamar(id_kamar)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_kf_fasilitas FOREIGN KEY (id_fasilitas) REFERENCES fasilitas(id_fasilitas)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE foto_kamar (
    id_foto BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_kamar BIGINT UNSIGNED NOT NULL,
    path_foto VARCHAR(500) NOT NULL COMMENT 'Lokasi berkas; file disimpan di object/file storage',
    teks_alternatif VARCHAR(200) NULL,
    urutan TINYINT UNSIGNED NOT NULL DEFAULT 1,
    adalah_utama TINYINT(1) NOT NULL DEFAULT 0,
    dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_foto),
    KEY idx_foto_kamar_urutan (id_kamar, urutan),
    CONSTRAINT fk_foto_kamar FOREIGN KEY (id_kamar) REFERENCES kamar(id_kamar)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT chk_foto_utama CHECK (adalah_utama IN (0,1))
) ENGINE=InnoDB;

CREATE TABLE survei (
    id_survei BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_pengguna BIGINT UNSIGNED NOT NULL,
    id_kamar BIGINT UNSIGNED NULL COMMENT 'Boleh kosong bila kamar belum dipilih',
    waktu_diajukan DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    waktu_survei DATETIME NOT NULL,
    catatan_pengguna VARCHAR(1000) NULL,
    status_survei ENUM('Menunggu','Disetujui','Ditolak','Dibatalkan','Selesai') NOT NULL DEFAULT 'Menunggu',
    catatan_pemilik VARCHAR(1000) NULL,
    diputuskan_oleh BIGINT UNSIGNED NULL,
    diputuskan_pada DATETIME NULL,
    dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_survei),
    KEY idx_survei_pengguna_waktu (id_pengguna, waktu_diajukan),
    KEY idx_survei_status_waktu (status_survei, waktu_survei),
    CONSTRAINT fk_survei_pengguna FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_survei_kamar FOREIGN KEY (id_kamar) REFERENCES kamar(id_kamar)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_survei_pemutus FOREIGN KEY (diputuskan_oleh) REFERENCES pengguna(id_pengguna)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE reservasi (
    id_reservasi BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    kode_reservasi VARCHAR(30) NOT NULL,
    id_pengguna BIGINT UNSIGNED NOT NULL,
    id_kamar BIGINT UNSIGNED NOT NULL,
    tgl_pengajuan DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    tgl_mulai_sewa DATE NOT NULL,
    durasi_sewa SMALLINT UNSIGNED NOT NULL COMMENT 'Dalam bulan',
    tarif_bulanan_saat_pesan DECIMAL(12,2) NOT NULL,
    total_perkiraan DECIMAL(12,2) NOT NULL,
    status_reservasi ENUM('Menunggu','Disetujui','Ditolak','Terkonfirmasi','Dibatalkan','Kedaluwarsa') NOT NULL DEFAULT 'Menunggu',
    catatan_pengguna VARCHAR(1000) NULL,
    catatan_pemilik VARCHAR(1000) NULL,
    diputuskan_oleh BIGINT UNSIGNED NULL,
    diputuskan_pada DATETIME NULL,
    PRIMARY KEY (id_reservasi),
    UNIQUE KEY uq_reservasi_kode (kode_reservasi),
    KEY idx_reservasi_pengguna (id_pengguna, tgl_pengajuan),
    KEY idx_reservasi_kamar_status (id_kamar, status_reservasi),
    KEY idx_reservasi_status_tanggal (status_reservasi, tgl_pengajuan),
    CONSTRAINT fk_reservasi_pengguna FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_reservasi_kamar FOREIGN KEY (id_kamar) REFERENCES kamar(id_kamar)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_reservasi_pemutus FOREIGN KEY (diputuskan_oleh) REFERENCES pengguna(id_pengguna)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT chk_reservasi_durasi CHECK (durasi_sewa BETWEEN 1 AND 24),
    CONSTRAINT chk_reservasi_nominal CHECK (tarif_bulanan_saat_pesan >= 0 AND total_perkiraan >= 0)
) ENGINE=InnoDB;

CREATE TABLE log_reservasi (
    id_log_res BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_reservasi BIGINT UNSIGNED NOT NULL,
    status_sebelumnya VARCHAR(20) NULL,
    status_log VARCHAR(20) NOT NULL,
    catatan VARCHAR(1000) NULL,
    diubah_oleh BIGINT UNSIGNED NULL,
    tgl_perubahan DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_log_res),
    KEY idx_log_res_reservasi (id_reservasi, tgl_perubahan),
    CONSTRAINT fk_log_reservasi FOREIGN KEY (id_reservasi) REFERENCES reservasi(id_reservasi)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_log_res_pengguna FOREIGN KEY (diubah_oleh) REFERENCES pengguna(id_pengguna)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE sewa (
    id_sewa BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_reservasi BIGINT UNSIGNED NOT NULL,
    id_pengguna BIGINT UNSIGNED NOT NULL,
    id_kamar BIGINT UNSIGNED NOT NULL,
    tanggal_mulai_sewa DATE NOT NULL,
    tanggal_selesai_sewa DATE NOT NULL,
    tarif_bulanan DECIMAL(12,2) NOT NULL,
    status_sewa ENUM('Aktif','Selesai','Dibatalkan') NOT NULL DEFAULT 'Aktif',
    tanggal_keluar DATE NULL,
    dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_sewa),
    UNIQUE KEY uq_sewa_reservasi (id_reservasi),
    KEY idx_sewa_pengguna_status (id_pengguna, status_sewa),
    KEY idx_sewa_kamar_status (id_kamar, status_sewa),
    CONSTRAINT fk_sewa_reservasi FOREIGN KEY (id_reservasi) REFERENCES reservasi(id_reservasi)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_sewa_pengguna FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_sewa_kamar FOREIGN KEY (id_kamar) REFERENCES kamar(id_kamar)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_sewa_tarif CHECK (tarif_bulanan >= 0),
    CONSTRAINT chk_sewa_tanggal CHECK (tanggal_selesai_sewa >= tanggal_mulai_sewa)
) ENGINE=InnoDB;

-- Tagihan menyatukan invoice reservasi awal dan tagihan bulanan penghuni.
CREATE TABLE tagihan (
    id_tagihan BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    nomor_tagihan VARCHAR(40) NOT NULL,
    id_sewa BIGINT UNSIGNED NULL COMMENT 'NULL untuk invoice awal sebelum sewa aktif',
    id_reservasi BIGINT UNSIGNED NULL COMMENT 'Terisi untuk invoice pemesanan awal',
    jenis_tagihan ENUM('Reservasi','Sewa Bulanan','Lainnya') NOT NULL,
    periode_mulai DATE NULL,
    periode_selesai DATE NULL,
    tanggal_terbit DATE NOT NULL,
    tanggal_jatuh_tempo DATE NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL,
    denda DECIMAL(12,2) NOT NULL DEFAULT 0,
    total DECIMAL(12,2) NOT NULL,
    status_tagihan ENUM('Belum Dibayar','Menunggu Verifikasi','Lunas','Tidak Valid','Kedaluwarsa','Dibatalkan') NOT NULL DEFAULT 'Belum Dibayar',
    catatan VARCHAR(1000) NULL,
    dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_tagihan),
    UNIQUE KEY uq_tagihan_nomor (nomor_tagihan),
    UNIQUE KEY uq_tagihan_reservasi (id_reservasi),
    KEY idx_tagihan_sewa_status (id_sewa, status_tagihan, tanggal_jatuh_tempo),
    KEY idx_tagihan_status_tempo (status_tagihan, tanggal_jatuh_tempo),
    CONSTRAINT fk_tagihan_sewa FOREIGN KEY (id_sewa) REFERENCES sewa(id_sewa)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_tagihan_reservasi FOREIGN KEY (id_reservasi) REFERENCES reservasi(id_reservasi)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_tagihan_nominal CHECK (subtotal >= 0 AND denda >= 0 AND total >= 0),
    CONSTRAINT chk_tagihan_total CHECK (total = subtotal + denda)
) ENGINE=InnoDB;

-- Beberapa unggahan pembayaran dapat dikirim untuk satu tagihan (misalnya koreksi bukti).
CREATE TABLE pembayaran (
    id_pembayaran BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_tagihan BIGINT UNSIGNED NOT NULL,
    diunggah_oleh BIGINT UNSIGNED NOT NULL,
    jumlah_dibayar DECIMAL(12,2) NOT NULL,
    tanggal_transfer DATETIME NOT NULL,
    path_bukti VARCHAR(500) NOT NULL,
    status_pembayaran ENUM('Menunggu Verifikasi','Valid','Tidak Valid') NOT NULL DEFAULT 'Menunggu Verifikasi',
    catatan_pengguna VARCHAR(500) NULL,
    catatan_verifikasi VARCHAR(1000) NULL,
    diverifikasi_oleh BIGINT UNSIGNED NULL,
    diverifikasi_pada DATETIME NULL,
    dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_pembayaran),
    KEY idx_pembayaran_tagihan_status (id_tagihan, status_pembayaran),
    CONSTRAINT fk_pembayaran_tagihan FOREIGN KEY (id_tagihan) REFERENCES tagihan(id_tagihan)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_pembayaran_pengunggah FOREIGN KEY (diunggah_oleh) REFERENCES pengguna(id_pengguna)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_pembayaran_verifikator FOREIGN KEY (diverifikasi_oleh) REFERENCES pengguna(id_pengguna)
        ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT chk_pembayaran_jumlah CHECK (jumlah_dibayar > 0)
) ENGINE=InnoDB;

CREATE TABLE kuitansi (
    id_kuitansi BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_tagihan BIGINT UNSIGNED NOT NULL,
    id_pembayaran BIGINT UNSIGNED NOT NULL,
    nomor_kuitansi VARCHAR(40) NOT NULL,
    tgl_verifikasi DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    path_kuitansi VARCHAR(500) NULL,
    PRIMARY KEY (id_kuitansi),
    UNIQUE KEY uq_kuitansi_tagihan (id_tagihan),
    UNIQUE KEY uq_kuitansi_pembayaran (id_pembayaran),
    UNIQUE KEY uq_kuitansi_nomor (nomor_kuitansi),
    CONSTRAINT fk_kuitansi_tagihan FOREIGN KEY (id_tagihan) REFERENCES tagihan(id_tagihan)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_kuitansi_pembayaran FOREIGN KEY (id_pembayaran) REFERENCES pembayaran(id_pembayaran)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE laporan_kerusakan (
    id_laporan BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    kode_laporan VARCHAR(30) NOT NULL,
    id_sewa BIGINT UNSIGNED NOT NULL,
    judul_laporan VARCHAR(150) NOT NULL,
    deskripsi TEXT NOT NULL,
    path_foto VARCHAR(500) NULL,
    status_laporan ENUM('Dikirim','Diproses','Selesai') NOT NULL DEFAULT 'Dikirim',
    dibuat_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    diperbarui_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id_laporan),
    UNIQUE KEY uq_laporan_kode (kode_laporan),
    KEY idx_laporan_sewa_status (id_sewa, status_laporan, dibuat_pada),
    CONSTRAINT fk_laporan_sewa FOREIGN KEY (id_sewa) REFERENCES sewa(id_sewa)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE log_penanganan (
    id_log_pen BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_laporan BIGINT UNSIGNED NOT NULL,
    status_sebelumnya ENUM('Dikirim','Diproses','Selesai') NULL,
    status_log ENUM('Dikirim','Diproses','Selesai') NOT NULL,
    catatan_tindak TEXT NULL,
    diubah_oleh BIGINT UNSIGNED NULL,
    tgl_log DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_log_pen),
    KEY idx_log_pen_laporan_tanggal (id_laporan, tgl_log),
    CONSTRAINT fk_log_pen_laporan FOREIGN KEY (id_laporan) REFERENCES laporan_kerusakan(id_laporan)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_log_pen_pengguna FOREIGN KEY (diubah_oleh) REFERENCES pengguna(id_pengguna)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

-- Audit perubahan pembayaran dan survei melengkapi log status reservasi/laporan.
CREATE TABLE log_pembayaran (
    id_log_pembayaran BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_pembayaran BIGINT UNSIGNED NOT NULL,
    status_sebelumnya VARCHAR(30) NULL,
    status_baru VARCHAR(30) NOT NULL,
    catatan VARCHAR(1000) NULL,
    diubah_oleh BIGINT UNSIGNED NULL,
    tgl_log DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_log_pembayaran),
    KEY idx_log_pembayaran_ref (id_pembayaran, tgl_log),
    CONSTRAINT fk_log_pembayaran_pembayaran FOREIGN KEY (id_pembayaran) REFERENCES pembayaran(id_pembayaran)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_log_pembayaran_pengguna FOREIGN KEY (diubah_oleh) REFERENCES pengguna(id_pengguna)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE log_survei (
    id_log_survei BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    id_survei BIGINT UNSIGNED NOT NULL,
    status_sebelumnya VARCHAR(20) NULL,
    status_baru VARCHAR(20) NOT NULL,
    catatan VARCHAR(1000) NULL,
    diubah_oleh BIGINT UNSIGNED NULL,
    tgl_log DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_log_survei),
    KEY idx_log_survei_ref (id_survei, tgl_log),
    CONSTRAINT fk_log_survei_survei FOREIGN KEY (id_survei) REFERENCES survei(id_survei)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_log_survei_pengguna FOREIGN KEY (diubah_oleh) REFERENCES pengguna(id_pengguna)
        ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

DELIMITER $$

CREATE TRIGGER trg_reservasi_log_insert
AFTER INSERT ON reservasi
FOR EACH ROW
BEGIN
    INSERT INTO log_reservasi (id_reservasi, status_sebelumnya, status_log, catatan, diubah_oleh)
    VALUES (NEW.id_reservasi, NULL, NEW.status_reservasi, 'Reservasi dibuat', NEW.id_pengguna);
    IF NEW.status_reservasi IN ('Menunggu','Disetujui') THEN
        UPDATE kamar SET status_kamar = 'Dipesan' WHERE id_kamar = NEW.id_kamar;
    ELSEIF NEW.status_reservasi = 'Terkonfirmasi' THEN
        UPDATE kamar SET status_kamar = 'Terisi' WHERE id_kamar = NEW.id_kamar;
    END IF;
END$$

CREATE TRIGGER trg_reservasi_log_update
AFTER UPDATE ON reservasi
FOR EACH ROW
BEGIN
    IF NOT (OLD.status_reservasi <=> NEW.status_reservasi) THEN
        INSERT INTO log_reservasi (id_reservasi, status_sebelumnya, status_log, catatan, diubah_oleh)
        VALUES (NEW.id_reservasi, OLD.status_reservasi, NEW.status_reservasi,
                NEW.catatan_pemilik, NEW.diputuskan_oleh);

        IF NEW.status_reservasi = 'Terkonfirmasi' THEN
            UPDATE kamar SET status_kamar = 'Terisi' WHERE id_kamar = NEW.id_kamar;
        ELSEIF NEW.status_reservasi IN ('Ditolak','Dibatalkan','Kedaluwarsa') THEN
            UPDATE kamar SET status_kamar = 'Tersedia' WHERE id_kamar = NEW.id_kamar;
        ELSEIF NEW.status_reservasi IN ('Menunggu','Disetujui') THEN
            UPDATE kamar SET status_kamar = 'Dipesan' WHERE id_kamar = NEW.id_kamar;
        END IF;
    END IF;
END$$

CREATE TRIGGER trg_pembayaran_log_insert
AFTER INSERT ON pembayaran
FOR EACH ROW
BEGIN
    INSERT INTO log_pembayaran (id_pembayaran, status_sebelumnya, status_baru, catatan, diubah_oleh)
    VALUES (NEW.id_pembayaran, NULL, NEW.status_pembayaran, 'Bukti pembayaran diunggah', NEW.diunggah_oleh);
END$$

CREATE TRIGGER trg_pembayaran_log_update
AFTER UPDATE ON pembayaran
FOR EACH ROW
BEGIN
    IF NOT (OLD.status_pembayaran <=> NEW.status_pembayaran) THEN
        INSERT INTO log_pembayaran (id_pembayaran, status_sebelumnya, status_baru, catatan, diubah_oleh)
        VALUES (NEW.id_pembayaran, OLD.status_pembayaran, NEW.status_pembayaran,
                NEW.catatan_verifikasi, NEW.diverifikasi_oleh);
        IF NEW.status_pembayaran = 'Valid' THEN
            UPDATE tagihan SET status_tagihan = 'Lunas' WHERE id_tagihan = NEW.id_tagihan;
        ELSEIF NEW.status_pembayaran = 'Tidak Valid' THEN
            UPDATE tagihan SET status_tagihan = 'Tidak Valid' WHERE id_tagihan = NEW.id_tagihan;
        END IF;
    END IF;
END$$

CREATE TRIGGER trg_survei_log_insert
AFTER INSERT ON survei
FOR EACH ROW
BEGIN
    INSERT INTO log_survei (id_survei, status_sebelumnya, status_baru, catatan, diubah_oleh)
    VALUES (NEW.id_survei, NULL, NEW.status_survei, 'Survei diajukan', NEW.id_pengguna);
END$$

CREATE TRIGGER trg_survei_log_update
AFTER UPDATE ON survei
FOR EACH ROW
BEGIN
    IF NOT (OLD.status_survei <=> NEW.status_survei) THEN
        INSERT INTO log_survei (id_survei, status_sebelumnya, status_baru, catatan, diubah_oleh)
        VALUES (NEW.id_survei, OLD.status_survei, NEW.status_survei,
                NEW.catatan_pemilik, NEW.diputuskan_oleh);
    END IF;
END$$

CREATE TRIGGER trg_laporan_log_insert
AFTER INSERT ON laporan_kerusakan
FOR EACH ROW
BEGIN
    INSERT INTO log_penanganan (id_laporan, status_sebelumnya, status_log, catatan_tindak, diubah_oleh)
    SELECT NEW.id_laporan, NULL, NEW.status_laporan, 'Laporan dibuat', s.id_pengguna
    FROM sewa s WHERE s.id_sewa = NEW.id_sewa;
END$$

CREATE TRIGGER trg_laporan_log_update
AFTER UPDATE ON laporan_kerusakan
FOR EACH ROW
BEGIN
    IF NOT (OLD.status_laporan <=> NEW.status_laporan) THEN
        INSERT INTO log_penanganan (id_laporan, status_sebelumnya, status_log, catatan_tindak, diubah_oleh)
        VALUES (NEW.id_laporan, OLD.status_laporan, NEW.status_laporan, NULL, @id_pengguna_aktif);
    END IF;
END$$

DELIMITER ;

-- Katalog untuk halaman publik. Filter harga/fasilitas/tipe/jenis dapat
-- diterapkan dari aplikasi atau query terpisah.
CREATE VIEW v_katalog_kamar AS
SELECT
    k.id_kamar,
    k.nomor_kamar,
    k.tipe_kamar,
    k.jenis_kamar,
    k.deskripsi,
    k.tarif_bulanan,
    k.status_kamar,
    ko.nama_kost,
    ko.alamat_lengkap,
    ko.tautan_peta,
    (SELECT fk.path_foto
       FROM foto_kamar fk
      WHERE fk.id_kamar = k.id_kamar
      ORDER BY fk.adalah_utama DESC, fk.urutan ASC, fk.id_foto ASC
      LIMIT 1) AS foto_utama,
    (SELECT GROUP_CONCAT(f.nama_fasilitas ORDER BY f.nama_fasilitas SEPARATOR ', ')
       FROM kamar_fasilitas kf
       JOIN fasilitas f ON f.id_fasilitas = kf.id_fasilitas
      WHERE kf.id_kamar = k.id_kamar) AS daftar_fasilitas
FROM kamar k
JOIN kost ko ON ko.id_kost = k.id_kost
WHERE k.status_kamar <> 'Nonaktif';

-- Contoh pengisian identitas pelaku saat pemilik mengubah status laporan:
-- SET @id_pengguna_aktif = <id_pengguna_pemilik>;
-- UPDATE laporan_kerusakan SET status_laporan='Diproses' WHERE id_laporan=<id>;

-- Catatan implementasi:
-- 1) Jalankan transaksi aplikasi untuk verifikasi pembayaran, pembuatan kuitansi,
--    perubahan status tagihan, dan konfirmasi reservasi/sewa secara atomik.
-- 2) Kolom path_* menyimpan lokasi file saja. Batasi unggahan 2 MB di aplikasi,
--    validasi jenis file, gunakan nama acak, dan jangan simpan bukti di folder publik.
-- 3) MySQL tidak memiliki filtered/partial unique index; indeks generated di atas
--    tidak digunakan di sini karena dukungan generated column berbeda antar versi/
--    konfigurasi. Aplikasi wajib memakai transaksi dan SELECT ... FOR UPDATE pada
--    baris kamar, lalu memeriksa reservasi aktif sebelum INSERT.
-- 4) Akun awal Pemilik dibuat lewat proses seed aplikasi dengan hash password aman.
