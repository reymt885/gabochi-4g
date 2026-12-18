// Membuat transaksi Midtrans Snap. Harga & stok dicek DI SERVER.
const midtransClient = require("midtrans-client");
const { redis, PRODUK, ambilStok, bersihkan } = require("./_db");
const TIPS_PER_KM = 1000;

const snap = new midtransClient.Snap({
  isProduction: process.env.MIDTRANS_PRODUCTION === "true",
  serverKey: process.env.MIDTRANS_SERVER_KEY
});

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  try {
    const { km = 0, metode, nama = "", wa = "" } = req.body;
    const items = bersihkan(req.body.items);
    if (!items.length) return res.status(400).json({ error: "Keranjang kosong" });

    const stok = await ambilStok();
    const kurang = items.find(i => i.qty > stok[i.id]);
    if (kurang) return res.status(409).json({ error: "Stok " + PRODUK[kurang.id][0] + " tinggal " + stok[kurang.id] });

    const item_details = items.map(i => ({ id: i.id, name: "Gabin " + PRODUK[i.id][0], price: PRODUK[i.id][1], quantity: i.qty }));
    const jarak = Math.min(Math.ceil(+km || 0), 50);
    if (jarak) item_details.push({ id: "tips", name: `Tips antar ${jarak} km`, price: jarak * TIPS_PER_KM, quantity: 1 });

    const gross_amount = item_details.reduce((s, i) => s + i.price * i.quantity, 0);
    const order_id = "GBC-" + Date.now();
    const trx = await snap.createTransaction({
      transaction_details: { order_id, gross_amount },
      item_details,
      customer_details: { first_name: String(nama).slice(0, 50), phone: String(wa).slice(0, 20) },
      enabled_payments: metode === "QRIS" ? ["other_qris"] : ["bca_va", "bni_va", "bri_va", "permata_va", "echannel"]
    });
    await redis.set("order:" + order_id, items, { ex: 60 * 60 * 48 }); // dipakai saat lunas
    res.json({ token: trx.token, order_id });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
