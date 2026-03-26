const { DataAPIClient } = require('@datastax/astra-db-ts');
const fs = require('fs');
require('dotenv').config();

const token = process.env.ASTRA_TOKEN;
const client = new DataAPIClient(token);

async function run() {
    try {
        const admin = client.admin();
        const databases = await admin.listDatabases();
        fs.writeFileSync('db.json', JSON.stringify(databases[0], null, 2));
    } catch (e) {
        console.error("ERROR:", e);
    }
}

run();
