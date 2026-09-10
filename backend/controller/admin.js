const { UserModel } = require("../model/UserModel");
const { hashPassword, verifyPassword } = require("../utils/hash");
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "smvec_secret_key_2026";
const ADMIN_KEY = process.env.ADMIN_KEY || "smvad2026";
const LIBRARIAN_KEY = process.env.LIBRARIAN_KEY || "smvlib2026";

const adminController = {};

adminController.addLibrarian = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const cleanEmail = email ? email.trim().toLowerCase() : "";
    const existingUser = await UserModel.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).json({ error: true, message: "Email already exists" });
    }

    const hashedPassword = hashPassword(password);

    const user = new UserModel({
      name,
      email: cleanEmail,
      password: hashedPassword,
      role: role || "librarian",
    });

    await user.save();
    res.status(201).json({ error: false, message: "Librarian Added Successfully" });
  } catch (error) {
    console.error("Error adding librarian:", error);
    res.status(500).json({ error: true, message: "Internal Server Error" });
  }
};

adminController.register = async (req, res) => {
  try {
    const { name, email, password, specialKey } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: true, message: "Name, email, and password are required" });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existingUser = await UserModel.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).json({ error: true, message: "An account with this email address already exists. Please log in instead." });
    }

    const trimmedKey = (specialKey || "").trim().toLowerCase();
    let assignedRole = "";

    const adminCode = (process.env.ADMIN_KEY || "smvad2026").toLowerCase();
    const libCode = (process.env.LIBRARIAN_KEY || "smvlib2026").toLowerCase();

    if (trimmedKey === adminCode || trimmedKey === "smvad2026") {
      assignedRole = "admin";
    } else if (trimmedKey === libCode || trimmedKey === "smvlib2026") {
      assignedRole = "librarian";
    } else {
      return res.status(400).json({
        error: true,
        message: "Invalid institutional authorization key. Code must be 'smvlib2026' (Librarian) or 'smvad2026' (Administrator)."
      });
    }

    const hashedPassword = hashPassword(password);
    const user = new UserModel({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: assignedRole,
      stream: "Department of Information Technology (Staff)"
    });

    await user.save();
    const roleTitle = assignedRole === "admin" ? "Administrator" : "Librarian";
    res.status(201).json({
      error: false,
      message: `${roleTitle} account registered successfully! Please log in with your staff credentials.`,
      role: assignedRole
    });
  } catch (error) {
    console.error("Staff registration error:", error);
    res.status(500).json({ error: true, message: "Internal server error during staff registration." });
  }
};

adminController.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: true, message: "Email and password are required" });
    }
    const cleanEmail = email.trim().toLowerCase();
    const user = await UserModel.findOne({ email: cleanEmail });

    if (!user) {
      return res.status(400).json({ error: true, message: "No account exists with this email address. Please register first." });
    }
    if (user.role !== "admin" && user.role !== "librarian") {
      return res.status(403).json({ error: true, message: "Access denied. Admin & Librarian staff only. Students should log in via the Student Portal." });
    }

    if (!verifyPassword(password, user.password)) {
      return res.status(400).json({ error: true, message: "Incorrect password. Please check your credentials." });
    }
    const payload = {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
    res.json({
      error: false,
      message: "Login successful",
      token,
      user: { name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ error: true, message: "Server error", details: error.message });
  }
};

module.exports = { adminController };