/**
 * YoConnect — Apps Script untuk sinkronisasi ledger ke Google Sheets.
 * MODE PROTOTIPE: hanya data contoh. JANGAN dipakai untuk uang atau data
 * pengguna sungguhan sebelum diganti dengan endpoint server yang menyimpan
 * kunci di sisi server.
 *
 * Arah sinkronisasi: SATU ARAH (aplikasi -> Sheet). Sheet hanya tampilan
 * laporan; ledger aplikasi tetap sumber kebenaran. Tidak ada sinkron balik.
 *
 * ---- Cara pasang ----
 * 1. Buat Google Sheet baru (gunakan akun Google KHUSUS, bukan akun utama).
 * 2. Extension (Extensions) -> Apps Script -> tempel seluruh isi file ini.
 * 3. Project Settings -> Script Properties -> tambahkan properti:
 *        SHEET_TOKEN = <token rahasia yang kamu pilih>
 *    Token TIDAK boleh ditulis di dalam kode. Aplikasi mengirim token di
 *    dalam body JSON; skrip ini membacanya lalu membandingkan dengan
 *    Script Properties di atas.
 * 4. Deploy -> New deployment -> Web app:
 *        Execute as : Me
 *        Who has access : Anyone
 *    Catat URL /exec dan klik tombol "Sinkronisasi" di panel admin untuk
 *    mengisinya.
 * 5. (Opsional) Tab "Ringkasan": tempel rumus SUMIFS merujuk tab Transaksi.
 *
 * ---- Keamanan ----
 * Token ada di body setiap kirim dan terlihat di DevTools browser -> hanya
 * penghalang ringan untuk demo. Dilarang mengirim KTP, nomor rekening,
 * nomor telepon, atau data pribadi lain yang sensitif.
 */

// Nama tab yang dipakai skrip.
var NAV = 'Transaksi';

// --- Opsional: isi kalau memakai project STANDALONE (tidak terikat Sheet) ---
// Kalau skrip ini dibuat dari dalam Sheet (Extensions > Apps Script), biarkan
// kosong dan skrip otomatis memakai spreadsheet yang aktif.
var SHEET_ID = '';     // mis. '1bNHkrXeFesql7JlEWK623V_Si3qMwWJTBEUk00b2mOo'
// Cadangan token kalau Script Properties belum diisi. Untuk keamanan lebih
// baik pakai Script Properties (SHEET_TOKEN) daripada menulis di sini.
var TOKEN_FALLBACK = '';

/**
 * Titik masuk web app. Menerima POST dengan Content-Type:
 *   text/plain;charset=utf-8 (supaya tanpa preflight CORS).
 * Body JSON: { "token": "...", "rows": [ {…transaksi…}, … ] }
 */
function doPost(e) {
  // LockService agar tulisan bersamaan dari banyak permintaan tidak saling menabrak.
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {
    var data = JSON.parse(e.postData.contents);
    if (!data || data.token !== getToken_()) {
      return out_(false, 'Token tidak valid.');
    }
    if (!Array.isArray(data.rows) || data.rows.length === 0) {
      return out_(false, 'Tidak ada baris data.');
    }
    // Ambil/muat sheet Transaksi. Kolom 1 = ID.
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName(NAV) || ss.insertSheet(NAV);

    // Pastikan baris judul di atas (dibuat sekali; data mulai baris 2).
    var HDR = [
      'ID', 'Tanggal', 'Jenis', 'Pengguna / Pihak', 'Lawan',
      'Keterangan', 'Nominal', 'Status',
      'Dibatalkan oleh', 'Nama pembatal', 'Alasan batal'
    ];
    var headA1 = sheet.getRange(1, 1, 1, HDR.length).getValues()[0][0];
    if (String(headA1).trim() !== 'ID') {
      sheet.insertRowBefore(1);
      sheet.getRange(1, 1, 1, HDR.length).setValues([HDR]);
      sheet.getRange(1, 1, 1, HDR.length).setFontWeight('bold');
      try { ss.setSpreadsheetTimeZone('Asia/Jakarta'); } catch (e) {}
    }
    // Tampilkan kolom Tanggal sebagai 10-12-2026 22:31 (nilai tetap Date asli).
    var needRows = sheet.getLastRow();
    if (needRows > 1) {
      sheet.getRange(2, 2, needRows - 1, 1).setNumberFormat('dd-MM-yyyy HH:mm');
    }

    var updated = 0;
    var created = 0;
    data.rows.forEach(function (row) {
      var byId = row.id; // ID transaksi, mis. "TRX-0001"
      if (!byId) return;
      var td = (function () { try { var d = new Date(row.tanggal); return isNaN(d.getTime()) ? String(row.tanggal || '') : d; } catch (e) { return String(row.tanggal || ''); } })();
      var values = [
        row.id || '',
        td,
        row.jenis || '',
        row.pihakNama || '',
        row.lawanNama || '',
        row.keterangan || '',
        Number(row.nominal) || 0,
        row.status || '',
        row.dibatalkanOleh || '',       // pembeli / penjual / sistem / admin
        row.dibatalkanOlehNama || '',
        row.alasanBatal || ''
      ];

      var existing = findRow_(sheet, byId);
      if (existing > 0) {
        sheet.getRange(existing, 1, 1, 14).clearContent();
        sheet.getRange(existing, 1, 1, values.length).setValues([values]);
        updated++;
      } else {
        sheet.appendRow(values);
        created++;
      }
    });

    // Terapkan format tanggal pada semua baris data (termasuk yang baru ditambah).
    var last = sheet.getLastRow();
    if (last > 1) {
      sheet.getRange(2, 2, last - 1, 1).setNumberFormat('dd-MM-yyyy HH:mm');
    }

    return out_(true, null, created, updated);
  } catch (err) {
    return out_(false, String(err && err.message || err));
  } finally {
    lock.releaseLock();
  }
}

/** Cari baris berdasarkan ID di kolom pertama. Mengembalikan nomor baris, atau -1. */
function findRow_(sheet, id) {
  var last = sheet.getLastRow();
  if (last < 1) return -1;
  var ids = sheet.getRange(1, 1, last, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 1;
  }
  return -1;
}

/** Ambil spreadsheet aktif, atau yang ditentukan lewat SHEET_ID. */
function getSpreadsheet_() {
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID') || SHEET_ID;
  if (id) return SpreadsheetApp.openById(id);
  return SpreadsheetApp.getActiveSpreadsheet();
}

/** Baca token rahasia dari Script Properties; pakai TOKEN_FALLBACK bila kosong. */
function getToken_() {
  var props = PropertiesService.getScriptProperties();
  return props.getProperty('SHEET_TOKEN') || TOKEN_FALLBACK || '';
}

/** Bungkus respons JSON untuk aplikasi. */
function out_(ok, pesan, ditambah, diperbarui) {
  return ContentService
    .createTextOutput(JSON.stringify({
      ok: ok,
      pesan: pesan || null,
      ditambah: ditambah || 0,
      diperbarui: diperbarui || 0
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Tab "Ringkasan" (disediakan admin, tidak dijalankan otomatis):
 * contoh rumus per bulan di kolom B (anggap tab Transaksi berisi data):
 *   Bulan    | Pendapatan
 *   2026-07  | =SUMIFS(Transaksi!G:G,Transaksi!C:C,"YoPlus",Transaksi!H:H,"Selesai")+
 *             SUMIFS(Transaksi!G:G,Transaksi!C:C,"Biaya YoSecure",Transaksi!H:H,"Selesai")
 *   Biaya operasional  =SUMIFS(Transaksi!G:G,Transaksi!C:C,"Biaya operasional",Transaksi!H:H,"Selesai")
 *   Laba     = Pendapatan - Biaya operasional
 *   Jumlah trx        =COUNTIFS(Transaksi!C:C,"*",Transaksi!H:H,"Selesai")
 *   Jumlah batal      =COUNTIFS(Transaksi!H:H,"Dibatalkan")
 *
 * Catatan: transaksi dengan status "Menunggu" dan "Dibatalkan" tidak dihitung
 * sebagai pendapatan/biaya — hanya yang "Selesai".
 * Format bersyarat baris merah: terapkan ke rentang data di tab Transaksi
 * dengan Custom formula:  =$H2="Dibatalkan"  (fill merah).
 */
