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
    const isLocal = !origin || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    const isAllowed = 
      isLocal || 
      allowedOrigins.includes(origin) || 
      origin.endsWith(".vercel.app") ||
      (process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL.replace(/\/+$/, ''));

    if (isAllowed) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
}));

app.use("/users", users);
app.use("/books", books);
app.use("/admin", admin);
app.use("/librarian", librarian);
app.use("/home", home);

app.get("/", (req, res) => {
  res.send("SMVEC LMS API is running...");
});

const PORT = process.env.PORT || 5000;
const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/lms";

app.listen(PORT, async () => {
  console.log(`SMVEC LMS Backend running on port ${PORT}`);
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    console.log("MongoDB Connected Successfully to local/remote URI");
    await seedInitialData();
  } catch (err) {
    console.log("Standard MongoDB connection failed. Starting MongoMemoryServer fallback...");
    try {
      const { MongoMemoryServer } = require("mongodb-memory-server");
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log(`InMemory MongoDB Server Started & Connected at: ${mongoUri}`);
      await seedInitialData();
    } catch (fallbackErr) {
      console.error("MongoDB Fallback Failed:", fallbackErr.message);
    }
  }
});