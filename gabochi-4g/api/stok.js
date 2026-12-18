// GET  /api/stok               -> stok terbaru semua rasa
// POST /api/stok {key, stok}   -> ubah stok banyak rasa sekaligus (dipakai admin.html)
// GET  /api/stok?key=..&id=..&jumlah=..  -> ubah satu rasa lewat link
const { redis, PRODUK, ambilStok } = require("./_db");
const adminOk = key => !!process.env.ADMIN_KEY && key === process.env.ADMIN_KEY;

module.exports = async (req, res) => {
  try {
    if (req.method === "POST") {
      const { key, stok = {} } = req.body || {};
      if (!adminOk(key)) return res.status(403).json({ error: "Kata rahasia salah" });
      for (const id of Object.keys(stok)) {
        if (PRODUK[id] && +stok[id] >= 0) await redis.set("stok:" + id, Math.floor(+stok[id]));
      }
    } else {
      const { key, id, jumlah } = req.query;
      if (key !== undefined) {
        if (!adminOk(key)) return res.status(403).json({ error: "Kunci admin salah" });
        if (!PRODUK[id] || !(+jumlah >= 0)) return res.status(400).json({ error: "id atau jumlah tidak valid" });
        await redis.set("stok:" + id, Math.floor(+jumlah));
      }
    }
    res.setHeader("Cache-Control", "no-store");
    res.json(await ambilStok());
  } catch (e) { res.status(500).json({ error: e.message }); }
};
