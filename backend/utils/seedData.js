const { supabase } = require("../config/supabase");
const fs = require("fs");
const path = require("path");

const defaultAccounts = [
  {
    email: "admin@smvec.ac.in",
    password: "admin123",
    name: "SMVEC Administrator",
    role: "admin",
    stream: "Department of Information Technology (Admin)",
    year: 4
  },
  {
    email: "librarian@smvec.ac.in",
    password: "librarian123",
    name: "SMVEC IT Department Librarian",
    role: "librarian",
    stream: "Department of Information Technology (Staff)",
    year: 4
  },
  {
    email: "student@smvec.ac.in",
    password: "student123",
    name: "Anbuselvan R",
    role: "user",
    stream: "Information Technology",
    year: 3
  }
];

async function seedDefaultUsers() {
  if (!supabase) return;
  console.log("👤 Ensuring default accounts exist in Supabase Auth...");

  for (const acc of defaultAccounts) {
    try {
      // 1. Try to create user
      const { data: createdUser, error: createErr } = await supabase.auth.admin.createUser({
        email: acc.email,
        password: acc.password,
        email_confirm: true,
        user_metadata: {
          name: acc.name,
          role: acc.role,
          stream: acc.stream,
          year: acc.year
        }
      });

      let userId = createdUser?.user?.id;

      if (createErr) {
        // If user already exists, find their ID and update password
        const { data: userList } = await supabase.auth.admin.listUsers();
        const existing = (userList?.users || []).find(u => u.email === acc.email);
        if (existing) {
          userId = existing.id;
          await supabase.auth.admin.updateUserById(existing.id, {
            password: acc.password,
            user_metadata: {
              name: acc.name,
              role: acc.role,
              stream: acc.stream,
              year: acc.year
            }
          });
        }
      }

      if (userId) {
        // Upsert into public.profiles
        await supabase.from("profiles").upsert({
          id: userId,
          name: acc.name,
          email: acc.email,
          role: acc.role,
          stream: acc.stream,
          year: acc.year
        });
      }
    } catch (err) {
      console.warn(`Notice seeding account ${acc.email}:`, err.message);
    }
  }
  console.log("✅ Default accounts verified.");
}

async function seedBooksCatalog() {
  if (!supabase) return;
  try {
    const { count, error } = await supabase.from("books").select("id", { count: "exact", head: true });
    if (error) {
      console.warn("Notice checking books table in Supabase:", error.message);
      return;
    }

    if (count && count > 0) {
      console.log(`📚 Supabase books table has ${count} records. Skipping bulk seed.`);
      return;
    }

    console.log("📚 Seeding IT Department Book Catalog into Supabase...");
    let seedBooks = [];
    const seedPath = path.join(__dirname, "all_books_seed.json");
    const fallbackPath = path.join(__dirname, "../../frontend/src/assets/all_books.json");

    if (fs.existsSync(seedPath)) {
      seedBooks = JSON.parse(fs.readFileSync(seedPath, "utf8"));
    } else if (fs.existsSync(fallbackPath)) {
      seedBooks = JSON.parse(fs.readFileSync(fallbackPath, "utf8"));
    }

    if (!seedBooks || seedBooks.length === 0) return;

    const records = seedBooks.map((b, idx) => ({
      title: b.title || "Untitled",
      author: b.author || "Faculty",
      category: b.category || "Information Technology",
      isbn: b.isbn || `978-SMVEC-${idx + 100}`,
      book_id: b.bookId || b.isbn || `IT-${idx + 1}`,
      publications: b.publications || "SMVEC Publications",
      local_or_foreign: b.localOrForeign || "Indian Edition",
      rack_no: b.rackNo || "IT-RACK-01",
      description: b.description || "Department reference textbook.",
      available_copies: Number(b.availableCopies) || 5,
      total_copies: Number(b.totalCopies) || 5,
      cover_image: b.coverImage || "https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&q=80&w=400",
      price: Number(b.price) || 450
    }));

    // Insert in batches of 500
    const chunkSize = 500;
    for (let i = 0; i < records.length; i += chunkSize) {
      const chunk = records.slice(i, i + chunkSize);
      const { error: batchErr } = await supabase.from("books").upsert(chunk, { onConflict: "isbn" });
      if (batchErr) {
        console.error(`Batch insert error at offset ${i}:`, batchErr.message);
      }
    }

    console.log(`✅ Seeded ${records.length} books into Supabase successfully!`);
  } catch (err) {
    console.error("seedBooksCatalog error:", err.message);
  }
}

async function seedInitialData() {
  await seedDefaultUsers();
  await seedBooksCatalog();
}

module.exports = { seedInitialData };
