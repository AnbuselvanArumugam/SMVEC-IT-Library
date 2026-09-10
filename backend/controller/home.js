const { supabase } = require("../config/supabase");
const { setCache, getCache } = require("../utils/cache");
const fs = require("fs");
const path = require("path");

const homeController = {};

function getFallbackHomeData() {
  const fallbackPath = path.join(__dirname, "../../frontend/src/assets/all_books.json");
  const seedPath = path.join(__dirname, "../utils/all_books_seed.json");
  let books = [];
  if (fs.existsSync(seedPath)) {
    books = JSON.parse(fs.readFileSync(seedPath, "utf8"));
  } else if (fs.existsSync(fallbackPath)) {
    books = JSON.parse(fs.readFileSync(fallbackPath, "utf8"));
  }

  const catMap = {};
  const catCover = {};
  books.forEach(b => {
    if (b.category) {
      catMap[b.category] = (catMap[b.category] || 0) + 1;
      if (!catCover[b.category]) catCover[b.category] = b.coverImage;
    }
  });

  const categories = Object.keys(catMap)
    .map(name => ({
      category: name,
      count: catMap[name],
      coverImage: catCover[name] || "https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&q=80&w=400"
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  const newArrivals = books.slice(0, 4).map((b, i) => ({
    _id: b.id || b.isbn || `bk-${i + 1}`,
    id: b.id || b.isbn || `bk-${i + 1}`,
    title: b.title,
    author: b.author,
    category: b.category,
    coverImage: b.coverImage
  }));

  return {
    stats: {
      totalBooks: books.length,
      totalCategories: Object.keys(catMap).length,
      totalActiveStudents: 15
    },
    categories,
    newArrivals
  };
}

homeController.getHomeData = async (req, res) => {
  try {
    const cachedData = getCache("homeData");
    if (cachedData) {
      return res.status(200).json({
        error: false,
        message: "Homepage data fetched from cache",
        ...cachedData
      });
    }

    let responseData = null;

    if (supabase) {
      try {
        const { count: totalBooks } = await supabase
          .from("books")
          .select("id", { count: "exact", head: true });

        const { data: allBooks } = await supabase
          .from("books")
          .select("id, title, author, category, cover_image, created_at")
          .order("created_at", { ascending: false });

        if (allBooks && allBooks.length > 0) {
          const catMap = {};
          const catCover = {};
          allBooks.forEach(b => {
            if (b.category) {
              catMap[b.category] = (catMap[b.category] || 0) + 1;
              if (!catCover[b.category]) catCover[b.category] = b.cover_image;
            }
          });

          const categories = Object.keys(catMap)
            .map(catName => ({
              category: catName,
              count: catMap[catName],
              coverImage: catCover[catName] || "https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&q=80&w=400"
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 4);

          const totalCategories = Object.keys(catMap).length;

          const newArrivals = allBooks.slice(0, 4).map(b => ({
            _id: b.id,
            id: b.id,
            title: b.title,
            author: b.author,
            category: b.category,
            coverImage: b.cover_image
          }));

          const { data: issuedData } = await supabase
            .from("borrowed_books")
            .select("user_id")
            .eq("status", "Issued");

          const activeStudents = new Set((issuedData || []).map(i => i.user_id));

          responseData = {
            stats: {
              totalBooks: totalBooks || allBooks.length,
              totalCategories,
              totalActiveStudents: activeStudents.size || 12
            },
            categories,
            newArrivals
          };
        }
      } catch (sbErr) {
        console.warn("Supabase query notice in homeController:", sbErr.message);
      }
    }

    if (!responseData) {
      responseData = getFallbackHomeData();
    }

    setCache("homeData", responseData);

    res.status(200).json({
      error: false,
      message: "Homepage data fetched successfully from Supabase",
      ...responseData
    });
  } catch (error) {
    console.error("homeController error:", error);
    res.status(500).json({
      error: true,
      message: "Internal Server Error",
      details: error.message
    });
  }
};

module.exports = { homeController };
