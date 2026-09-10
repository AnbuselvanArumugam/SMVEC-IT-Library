const express = require('express');
const app = express();
const cors = require('cors');
require('dotenv').config();
const { seedInitialData } = require("./utils/seedData");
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

// Run startup database seed check asynchronously without blocking
if (process.env.NODE_ENV !== "test" && !process.env.VERCEL) {
  seedInitialData().catch(err => console.log("Supabase startup check notice:", err.message));
}

// Normalize req.url for Vercel Serverless Function rewrites
app.use((req, res, next) => {
  if (req.url.startsWith("/api/index.js")) {
    req.url = req.url.replace(/^\/api\/index\.js/, "") || "/";
  }
  next();
});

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
    database: "Supabase PostgreSQL",
    timestamp: new Date().toISOString()
  });
});

app.get("/api", (req, res) => {
  res.json({
    name: "SMVEC IT Department Digital Library API",
    status: "online",
    database: "Supabase PostgreSQL",
    timestamp: new Date().toISOString()
  });
});

// Guaranteed JSON 404 handler (never returns HTML)
app.use((req, res) => {
  res.status(404).json({
    error: true,
    message: `API route not found: ${req.method} ${req.originalUrl || req.url}`
  });
});

// Guaranteed JSON 500 error handler (never returns HTML)
app.use((err, req, res, next) => {
  console.error("Express Global Error:", err);
  res.status(500).json({
    error: true,
    message: err.message || "Internal Server Error"
  });
});

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== "test" && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 SMVEC Library Backend running on port ${PORT}`);
    console.log(`📊 Database Engine: Supabase Cloud PostgreSQL`);
  });
}

module.exports = app;