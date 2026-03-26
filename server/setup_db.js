require('dotenv').config();
const db = require('./db');

async function setup() {
    const collections = [
        'kullanicilar',
        'mesajlar_by_sohbet',
        'sohbetler_by_kullanici'
    ];

    for (const col of collections) {
        try {
            console.log(`Creating collection ${col}...`);
            await db.createCollection(col);
            console.log(`Created ${col}`);
        } catch (e) {
            console.log(`Collection ${col} might already exist or error:`, e.message);
        }
    }
    console.log("Setup complete.");
}

setup();
