const express = require('express'); 
const app = express(); 
const cors = require('cors'); 
const mongoose = require("mongoose");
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

const PORT = process.env.PORT || 5000;
const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/lms";

let cached = global.__mongooseCache;
if (!cached) {
  cached = global.__mongooseCache = { conn: null, promise: null };
}

async function connectToDatabase() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    const isVercel = Boolean(process.env.VERCEL);
    const opts = {
      serverSelectionTimeoutMS: isVercel ? 4000 : 2500,
    };

    cached.promise = (async () => {
      try {
        if (isVercel && (!process.env.MONGO_URI || process.env.MONGO_URI.includes("127.0.0.1") || process.env.MONGO_URI.includes("localhost"))) {
          console.warn("⚠️ Warning: MONGO_URI is missing or points to localhost in Vercel environment. Configure MongoDB Atlas MONGO_URI in Vercel settings for cloud data persistence.");
        }

        const conn = await mongoose.connect(uri, opts);
        console.log("✅ MongoDB Connected Successfully to:", uri.startsWith("mongodb+srv://") ? "MongoDB Atlas Cloud" : uri);
        await seedInitialData();
        return conn;
      } catch (err) {
        console.warn("Standard MongoDB connection failed:", err.message);
        try {
          const { MongoMemoryServer } = require("mongodb-memory-server");
          const mongoServer = await MongoMemoryServer.create();
          const mongoUri = mongoServer.getUri();
          const conn = await mongoose.connect(mongoUri);
          console.log(`InMemory MongoDB Server Started at: ${mongoUri}`);
          await seedInitialData();
          return conn;
        } catch (fallbackErr) {
          console.error("MongoDB Fallback Failed:", fallbackErr.message);
          throw fallbackErr;
        }
      }
    })();
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

// Request middleware to ensure database connection is ready before any route executes
app.use(async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await connectToDatabase();
    }
    next();
  } catch (err) {
    console.error("DB connection error in middleware:", err);
    next(err);
  }
});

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
  res.send("SMVEC LMS API is running...");
});

app.get("/api", (req, res) => {
  res.send("SMVEC LMS API is running...");
});

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, async () => {
    console.log(`SMVEC LMS Backend running on port ${PORT}`);
    await connectToDatabase();
  });
}

module.exports = app;