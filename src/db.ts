import Database from 'better-sqlite3';

const db = new Database('properties.db');

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS properties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT 'Pune',
    area TEXT NOT NULL,
    locality TEXT NOT NULL DEFAULT '',
    sub_locality TEXT NOT NULL DEFAULT '',
    pincode TEXT NOT NULL DEFAULT '',
    property_type TEXT NOT NULL DEFAULT '',
    price TEXT NOT NULL,
    contact_name TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    status TEXT NOT NULL,
    builder TEXT NOT NULL,
    seo_title TEXT NOT NULL,
    seo_keywords TEXT NOT NULL,
    image_url TEXT NOT NULL,
    listing_by TEXT NOT NULL DEFAULT 'Owner',
    units_available TEXT NOT NULL DEFAULT '1',
    website TEXT NOT NULL DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

try { db.exec("ALTER TABLE properties ADD COLUMN city TEXT NOT NULL DEFAULT 'Pune'"); } catch (e) {}
try { db.exec("ALTER TABLE properties ADD COLUMN locality TEXT NOT NULL DEFAULT ''"); } catch (e) {}
try { db.exec("ALTER TABLE properties ADD COLUMN sub_locality TEXT NOT NULL DEFAULT ''"); } catch (e) {}
try { db.exec("ALTER TABLE properties ADD COLUMN pincode TEXT NOT NULL DEFAULT ''"); } catch (e) {}
try { db.exec("ALTER TABLE properties ADD COLUMN property_type TEXT NOT NULL DEFAULT ''"); } catch (e) {}
try { db.exec("ALTER TABLE properties ADD COLUMN listing_by TEXT NOT NULL DEFAULT 'Owner'"); } catch (e) {}
try { db.exec("ALTER TABLE properties ADD COLUMN units_available TEXT NOT NULL DEFAULT '1'"); } catch (e) {}
try { db.exec("ALTER TABLE properties ADD COLUMN website TEXT NOT NULL DEFAULT ''"); } catch (e) {}

export default db;
