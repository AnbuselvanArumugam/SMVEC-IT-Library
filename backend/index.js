const express = require('express'); 
const app = express(); 
const cors = require('cors'); 
require('dotenv').config();
const { supabase, seedSupabaseBooks } = require("./utils/supabase");
const users = require("./routes/user.js");
const books = require("./routes/books.js");
const admin = require("./routes/admin.js");
const librarian = require("./routes/librarian.js");
const home = require("./routes/home.js");

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:3000",
  "https://smvec-it-library-theta.vercel.app",
];

app.use(express.json());
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    const isLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    const isAllowed = 
      isLocal || 
      allowedOrigins.includes(origin) || 
      origin.endsWith(".vercel.app") ||
      (process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL.replace(/\/+$/, ''));

    if (isAllowed) {
      callback(null, true);
    } else {
      callback(null, false);
    }
  },
  credentials: true,
}));

// Background task to seed books in Supabase on startup if table is empty
seedSupabaseBooks().catch(err => console.log("Supabase initial seed notice:", err.message));

// Route mounting
app.use("/users", users);
app.use("/books", books);
app.use("/admin", admin);
app.use("/librarian", librarian);
app.use("/home", home);

// Dual-mount for reverse proxy / API routing
app.use("/api/users", users);
app.use("/api/books", books);
app.use("/api/admin", admin);
app.use("/api/librarian", librarian);
app.use("/api/home", home);

app.get("/", (req, res) => {
  res.json({
    name: "SMVEC IT Department Digital Library API",
    status: "online",
    database: supabase ? "Supabase PostgreSQL" : "Memory / Local",
    timestamp: new Date().toISOString()
  });
});

app.get("/api", (req, res) => {
  res.json({
    name: "SMVEC IT Department Digital Library API",
    status: "online",
    database: supabase ? "Supabase PostgreSQL" : "Memory / Local",
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, async () => {
    console.log(`🚀 SMVEC Library Backend running on port ${PORT}`);
    console.log(`📊 Database Engine: ${supabase ? "Supabase Cloud PostgreSQL" : "Local Store"}`);
  });
}

module.exports = app;