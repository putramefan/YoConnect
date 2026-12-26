/* ============================================================
   Konfigurasi langganan YoPlus (prototipe / mode test).
   Semua data paket (nama, harga, durasi, link bayar) ada di file ini —
   komponen UI hanya membaca dari sini, tidak hardcode.
   Catatan produksi: status premium WAJIB berasal dari webhook server
   setelah pembayaran terverifikasi, bukan dari localStorage.
   ============================================================ */
window.YOPLUS_CONFIG = {
  testMode: true,
  keys: { pending: 'yoplus_pending_plan', until: 'yoplus_until' },
  plans: [
    {
      id: 'bulanan',
      name: 'YoPlus Bulanan',
      price: 29000,
      months: 1,
      payUrl: 'https://dev.xen.to/EaXLK2pDOLg0nA'
    },
    {
      id: 'tahunan',
      name: 'YoPlus Tahunan',
      price: 288000,
      months: 12,
      payUrl: 'https://dev.xen.to/P0e1K3xuAFrKKK'
    }
  ]
};
