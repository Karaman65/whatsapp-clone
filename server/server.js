require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Koleksiyonlar (Astra Document API ile)
const kullanicilarCol = db.collection('kullanicilar');
const mesajlarCol = db.collection('mesajlar_by_sohbet');
const sohbetlerCol = db.collection('sohbetler_by_kullanici');

// ===== KULLANICI KAYIT =====
app.post('/api/kullanicilar', async (req, res) => {
  try {
    const { telefon, ad, avatar, hakkinda } = req.body;
    await kullanicilarCol.insertOne({
      _id: telefon,
      ad, avatar: avatar || '👤',
      hakkinda: hakkinda || 'Merhaba, WhatsApp kullaniyorum!',
      son_gorulen: new Date().toISOString()
    });
    res.status(201).json({ mesaj: 'Kullanici olusturuldu', telefon });
  } catch (error) {
    if (error.title === 'DocumentAlreadyExists') {
      res.status(200).json({ mesaj: 'Giris basarili (kullanici zaten var)', telefon });
    } else {
      console.error("Kullanici olustururken hata:", error);
      res.status(500).json({ hata: error.message });
    }
  }
});

// ===== KULLANICI GETIR =====
app.get('/api/kullanicilar/:telefon', async (req, res) => {
  const user = await kullanicilarCol.findOne({ _id: req.params.telefon });
  if (!user) return res.status(404).json({ hata: 'Kullanici bulunamadi' });
  res.json(user);
});

// ===== MESAJ GONDER =====
app.post('/api/mesajlar', async (req, res) => {
  try {
    const { gonderen, alici, icerik, tip } = req.body;

    // Sohbet ID: iki telefonun sirali birlestirmesi (her iki yonde ayni)
    const sohbet_id = [gonderen, alici].sort().join('_');
    const mesaj_zamani = new Date().toISOString();
    const mesaj_id = uuidv4();

    // 1. Mesaji kaydet
    await mesajlarCol.insertOne({
      _id: mesaj_id,
      sohbet_id,
      mesaj_zamani,
      gonderen,
      icerik,
      tip: tip || 'text',
      okundu: false
    });

    // 2. Gonderenin sohbet listesini guncelle
    const aliciUser = await kullanicilarCol.findOne({ _id: alici });
    await sohbetlerCol.findOneAndReplace(
      { _id: `${gonderen}_${sohbet_id}` },
      {
        _id: `${gonderen}_${sohbet_id}`,
        telefon: gonderen,
        son_mesaj_zamani: mesaj_zamani,
        sohbet_id,
        karsi_telefon: alici,
        karsi_ad: aliciUser?.ad || alici,
        karsi_avatar: aliciUser?.avatar || '👤',
        son_mesaj: icerik,
        okunmamis_sayisi: 0
      },
      { upsert: true }
    );

    // 3. Alicinin sohbet listesini guncelle
    const gonderenUser = await kullanicilarCol.findOne({ _id: gonderen });
    const mevcutSohbet = await sohbetlerCol.findOne({ _id: `${alici}_${sohbet_id}` });
    await sohbetlerCol.findOneAndReplace(
      { _id: `${alici}_${sohbet_id}` },
      {
        _id: `${alici}_${sohbet_id}`,
        telefon: alici,
        son_mesaj_zamani: mesaj_zamani,
        sohbet_id,
        karsi_telefon: gonderen,
        karsi_ad: gonderenUser?.ad || gonderen,
        karsi_avatar: gonderenUser?.avatar || '👤',
        son_mesaj: icerik,
        okunmamis_sayisi: (mevcutSohbet?.okunmamis_sayisi || 0) + 1
      },
      { upsert: true }
    );

    res.status(201).json({ mesaj_id, sohbet_id, mesaj_zamani });
  } catch (error) {
    console.error("Mesaj gonderirken hata:", error);
    res.status(500).json({ hata: error.message });
  }
});

// ===== SOHBET MESAJLARINI GETIR =====
app.get('/api/mesajlar/:sohbet_id', async (req, res) => {
  try {
    const cursor = mesajlarCol.find(
      { sohbet_id: req.params.sohbet_id },
      { sort: { mesaj_zamani: -1 }, limit: 50 }
    );
    const mesajlar = await cursor.toArray();
    res.json(mesajlar);
  } catch (error) {
    res.status(500).json({ hata: error.message });
  }
});

// ===== KULLANICININ SOHBET LISTESI =====
app.get('/api/sohbetler/:telefon', async (req, res) => {
  try {
    const cursor = sohbetlerCol.find(
      { telefon: req.params.telefon },
      { sort: { son_mesaj_zamani: -1 } }
    );
    const sohbetler = await cursor.toArray();
    res.json(sohbetler);
  } catch (error) {
    res.status(500).json({ hata: error.message });
  }
});

// ===== MESAJLARI OKUNDU ISARETLE =====
app.patch('/api/mesajlar/:sohbet_id/okundu', async (req, res) => {
  try {
    const { okuyucu } = req.body;
    const sohbet_id = req.params.sohbet_id;
    await sohbetlerCol.updateOne(
      { _id: `${okuyucu}_${sohbet_id}` },
      { $set: { okunmamis_sayisi: 0 } }
    );
    res.json({ mesaj: 'Okundu olarak isaretlendi' });
  } catch (error) {
    res.status(500).json({ hata: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`WhatsApp API: http://localhost:${PORT}`);
});
