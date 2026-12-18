# Gabochi 4G — website + pembayaran Midtrans

## 1. Daftar Midtrans (uji coba gratis)
Daftar di dashboard.midtrans.com, pilih mode **Sandbox**, buka Settings → Access Keys.
Catat **Client Key** (SB-Mid-client-...) dan **Server Key** (SB-Mid-server-...).

## 2. Pasang Client Key
Di `index.html`, ganti `SB-Mid-client-GANTI_INI` dengan Client Key kamu.
Server Key JANGAN ditulis di file mana pun.

## 3. Upload & hosting gratis di Vercel
1. Upload folder ini ke repo GitHub.
2. Di vercel.com → Add New Project → pilih repo → Deploy.
3. Project → Settings → Environment Variables, tambahkan:
   - `MIDTRANS_SERVER_KEY` = Server Key kamu
   - `MIDTRANS_PRODUCTION` = `false`
4. Redeploy.

## 4. Uji coba
Pesan dengan metode QRIS/Transfer, lalu bayar memakai simulator Sandbox Midtrans
(simulator.sandbox.midtrans.com). Coba juga tutup jendela tanpa bayar → muncul notif "Belum dibayar".

## 5. Jualan sungguhan (production)
1. Aktivasi akun Midtrans (data usaha, KTP, rekening) sampai disetujui.
2. Ganti URL Snap di index.html ke `https://app.midtrans.com/snap/snap.js` dan pakai Client Key production.
3. Di Vercel: Server Key production, `MIDTRANS_PRODUCTION` = `true`, lalu redeploy.

## Kalau ganti harga/produk
Ubah di DUA tempat: `PRODUK` di index.html dan `PRODUK` di api/token.js.

## Stok otomatis
1. Vercel → project gabochi-4g → **Storage** → Create Database → **Upstash for Redis** (gratis) → Connect ke project.
2. Buat kunci admin: `npx vercel env add ADMIN_KEY` (isi kata rahasia buatanmu).
3. `npx vercel --prod`
4. Ubah stok lewat browser: `https://gabochi-4g.vercel.app/api/stok?key=KUNCI&id=stroberi&jumlah=9`
   (id: stroberi, chocooreo, oreo, mangga, taro, chocoberry, matcha)
5. (Disarankan) Midtrans Dashboard → Settings → Payment → Notification URL: `https://gabochi-4g.vercel.app/api/status`
