// Cek status pembayaran ke Midtrans. Bisa juga dipasang sebagai Notification URL di dashboard Midtrans.
// Saat lunas, stok dikurangi SEKALI per pesanan.
const midtransClient = require("midtrans-client");
const { redis } = require("./_db");
const core = new midtransClient.CoreApi({
  isProduction: process.env.MIDTRANS_PRODUCTION === "true",
  serverKey: process.env.MIDTRANS_SERVER_KEY
});
module.exports = async (req, res) => {
  const id = req.query.order_id || (req.body && req.body.order_id);
  try {
    const s = await core.transaction.status(id); // selalu tanya langsung ke Midtrans
    const st = s.transaction_status;
    if ((st === "settlement" || st === "capture") && await redis.set("lunas:" + id, 1, { nx: true, ex: 60 * 60 * 24 * 30 })) {
      const items = (await redis.get("order:" + id)) || [];
      for (const i of items) if (await redis.decrby("stok:" + i.id, i.qty) < 0) await redis.set("stok:" + i.id, 0);
    }
    res.json({ status: st });
  } catch (e) {
    res.json({ status: "belum" });
  }
};
