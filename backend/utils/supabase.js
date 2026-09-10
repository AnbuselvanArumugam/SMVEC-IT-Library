const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';

let supabase = null;

if (SUPABASE_URL && SUPABASE_KEY) {
  try {
    supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    console.log(`✅ Supabase Client initialized successfully with endpoint: ${SUPABASE_URL}`);
  } catch (err) {
    console.error("❌ Failed to initialize Supabase client:", err.message);
  }
} else {
  console.warn("⚠️ SUPABASE_URL or SUPABASE_KEY is not set. Please configure them in your .env or Vercel Environment Variables.");
}

/**
 * Seed initial IT department books to Supabase if the books table is empty
 */
async function seedSupabaseBooks() {
  if (!supabase) return;
  try {
    const { count, error } = await supabase.from('books').select('*', { count: 'exact', head: true });
    if (error) {
      console.warn("Notice checking Supabase books table:", error.message);
      return;
    }

    if (count === 0) {
      console.log("📚 Supabase books table is empty. Seeding initial IT department catalog...");
      let seedBooks = [];
      const seedPath = path.join(__dirname, 'all_books_seed.json');
      const fallbackPath = path.join(__dirname, '../../frontend/src/assets/all_books.json');
      
      if (fs.existsSync(seedPath)) {
        seedBooks = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
      } else if (fs.existsSync(fallbackPath)) {
        seedBooks = JSON.parse(fs.readFileSync(fallbackPath, 'utf8'));
      }

      if (seedBooks.length > 0) {
        const records = seedBooks.map((b, idx) => ({
          id: b.id || b.isbn || `smvec-bk-${idx + 1}`,
          title: b.title || 'Untitled',
          author: b.author || 'Department Faculty',
          category: b.category || 'General IT',
          isbn: b.isbn || `978-SMVEC-${idx + 100}`,
          book_id: b.bookId || b.id || `IT-${idx + 1}`,
          publications: b.publications || 'SMVEC Publications',
          local_or_foreign: b.localOrForeign || 'Indian Edition',
          rack_no: b.rackNo || 'IT-RACK-01',
          description: b.description || 'Department curriculum and reference book.',
          available_copies: Number(b.availableCopies) || 5,
          total_copies: Number(b.totalCopies) || 5,
          cover_image: b.coverImage || 'https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&q=80&w=400',
          price: Number(b.price) || 450
        }));

        // Insert in batches of 50
        for (let i = 0; i < records.length; i += 50) {
          const batch = records.slice(i, i + 50);
          const { error: insertErr } = await supabase.from('books').upsert(batch, { onConflict: 'isbn' });
          if (insertErr) {
            console.error("Batch seed error:", insertErr.message);
          }
        }
        console.log(`✅ Successfully seeded ${records.length} IT department books into Supabase!`);
      }
    }
  } catch (err) {
    console.error("Error in seedSupabaseBooks:", err.message);
  }
}

module.exports = {
  supabase,
  seedSupabaseBooks
};
