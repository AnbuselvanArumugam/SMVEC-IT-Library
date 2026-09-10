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

let isConnected = false;
let connectPromise = null;

async function connectToDatabase() {
  if (isConnected || mongoose.connection.readyState === 1) {
    isConnected = true;
    return;
  }
  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = (async () => {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
      isConnected = true;
      console.log("MongoDB Connected Successfully to local/remote URI");
      await seedInitialData();
    } catch (err) {
      console.log("Standard MongoDB connection failed. Starting MongoMemoryServer fallback...");
      try {
        const { MongoMemoryServer } = require("mongodb-memory-server");
        const mongoServer = await MongoMemoryServer.create();
        const mongoUri = mongoServer.getUri();
        await mongoose.connect(mongoUri);
        isConnected = true;
        console.log(`InMemory MongoDB Server Started & Connected at: ${mongoUri}`);
        await seedInitialData();
      } catch (fallbackErr) {
        console.error("MongoDB Fallback Failed:", fallbackErr.message);
      }
    } finally {
      connectPromise = null;
    }
  })();

  return connectPromise;
}

// Request middleware to ensure database connection is ready before any route executes
app.use(async (req, res, next) => {
  try {
    if (!isConnected && mongoose.connection.readyState !== 1) {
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