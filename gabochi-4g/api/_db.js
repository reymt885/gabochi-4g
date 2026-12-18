// Database stok (Upstash Redis, dibuat dari menu Storage di Vercel)
const { Redis } = require("@upstash/redis");
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
});

// Samakan dengan PRODUK di index.html: id: [nama, harga]
const PRODUK = {
  stroberi: ["Strawberry", 9000], chocooreo: ["Choco Oreo", 8000], oreo: ["Vanilla Oreo", 8000],
  mangga: ["Mangga", 9000], taro: ["Taro", 8000], chocoberry: ["Choco Berry", 12000], matcha: ["Matcha", 8000],
  matchaberry: ["Matcha Berry", 12000], chocomint: ["Choco Mint", 10000], matchamint: ["Matcha Mint", 10000]
};
const STOK_AWAL = 9; // stok awal rasa yang belum pernah diisi

// Ambil stok semua rasa
async function ambilStok() {
  const ids = Object.keys(PRODUK);
  const nilai = await redis.mget(...ids.map(id => "stok:" + id));
  const hasil = {};
  for (let i = 0; i < ids.length; i++) {
    if (nilai[i] === null) { await redis.set("stok:" + ids[i], STOK_AWAL, { nx: true }); hasil[ids[i]] = STOK_AWAL; }
    else hasil[ids[i]] = +nilai[i];
  }
  return hasil;
}

// Kurangi stok; kalau ada rasa yang tidak cukup, semua dibatalkan
async function kurangiStok(items) {
  await ambilStok();
  const sudah = [];
  for (const i of items) {
    const sisa = await redis.decrby("stok:" + i.id, i.qty);
    sudah.push(i);
    if (sisa < 0) {
      for (const s of sudah) await redis.incrby("stok:" + s.id, s.qty);
      return "Stok " + PRODUK[i.id][0] + " tidak cukup";
    }
  }
  return null;
}

// Rapikan isi keranjang yang dikirim browser
const bersihkan = items => (items || [])
  .map(i => ({ id: i.id, qty: Math.min(Math.floor(+i.qty || 0), 99) }))
  .filter(i => PRODUK[i.id] && i.qty > 0);

module.exports = { redis, PRODUK, ambilStok, kurangiStok, bersihkan };
