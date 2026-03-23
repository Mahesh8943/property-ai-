import express from 'express';
import { createServer as createViteServer } from 'vite';
import db from './src/db.ts';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get('/api/properties', (req, res) => {
    const { area, status, property_type } = req.query;
    let query = 'SELECT * FROM properties WHERE 1=1';
    const params: any[] = [];

    if (area && area !== 'All') {
      query += ' AND area = ?';
      params.push(area);
    }
    if (status && status !== 'All') {
      query += ' AND status = ?';
      params.push(status);
    }
    if (property_type && property_type !== 'All') {
      query += ' AND property_type = ?';
      params.push(property_type);
    }

    query += ' ORDER BY created_at DESC';

    try {
      const properties = db.prepare(query).all(...params);
      res.json(properties);
    } catch (error) {
      console.error('Error fetching properties:', error);
      res.status(500).json({ error: 'Failed to fetch properties' });
    }
  });

  app.get('/api/properties/:id', (req, res) => {
    try {
      const property = db.prepare('SELECT * FROM properties WHERE id = ?').get(req.params.id);
      if (property) {
        res.json(property);
      } else {
        res.status(404).json({ error: 'Property not found' });
      }
    } catch (error) {
      console.error('Error fetching property:', error);
      res.status(500).json({ error: 'Failed to fetch property' });
    }
  });

  app.delete('/api/properties', (req, res) => {
    try {
      db.prepare('DELETE FROM properties').run();
      res.json({ success: true, message: 'All properties cleared successfully' });
    } catch (error) {
      console.error('Error clearing properties:', error);
      res.status(500).json({ error: 'Failed to clear properties' });
    }
  });

  app.post('/api/agent/save', async (req, res) => {
    const { area, listings } = req.body;
    
    if (!area || !listings || !Array.isArray(listings)) {
      return res.status(400).json({ error: 'Area and listings are required' });
    }

    try {
      const insert = db.prepare(`
        INSERT INTO properties (name, description, city, area, locality, sub_locality, pincode, property_type, price, contact_name, contact_phone, status, builder, seo_title, seo_keywords, image_url, listing_by, units_available, website)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const addedProperties = [];

      for (const listing of listings) {
        const imageUrl = `https://source.unsplash.com/800x600/?${encodeURIComponent(listing.image_keyword || 'property')},real-estate`;
        const result = insert.run(
          listing.name || 'Unknown Property',
          listing.description || 'No description available.',
          listing.city || 'Pune',
          area,
          listing.locality || '',
          listing.sub_locality || '',
          listing.pincode || '',
          listing.property_type || '',
          listing.price || 'Price on Request',
          listing.contact_name || 'Owner',
          listing.contact_phone || 'N/A',
          listing.status || 'Unknown',
          listing.builder || 'Unknown',
          listing.seo_title || listing.name || 'Property in Pune',
          listing.seo_keywords || 'real estate, property, pune',
          imageUrl,
          listing.listing_by || 'Owner',
          listing.units_available || '1',
          listing.website || ''
        );
        addedProperties.push({ id: result.lastInsertRowid, ...listing, area, image_url: imageUrl });
      }

      res.json({ success: true, message: `Added ${listings.length} properties for ${area}`, properties: addedProperties });
    } catch (error) {
      console.error('Agent error:', error);
      res.status(500).json({ error: 'Failed to save properties' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
