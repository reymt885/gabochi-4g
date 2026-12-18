// Pesanan COD: stok langsung dikurangi saat pesanan dikirim
const { kurangiStok, bersihkan } = require("./_db");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  try {
    const items = bersihkan(req.body.items);
    if (!items.length) return res.status(400).json({ error: "Keranjang kosong" });
    const gagal = await kurangiStok(items);
    if (gagal) return res.status(409).json({ error: gagal });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
};
