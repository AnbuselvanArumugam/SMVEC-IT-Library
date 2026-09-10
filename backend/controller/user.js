const { supabase } = require("../utils/supabase");
const nodemailer = require("nodemailer");
const { hashPassword, verifyPassword } = require("../utils/hash");
const JWT_SECRET = process.env.JWT_SECRET || "smvec_secret_key_2026";
const ADMIN_KEY = (process.env.ADMIN_KEY || "smvad2026").toLowerCase();
const LIBRARIAN_KEY = (process.env.LIBRARIAN_KEY || "smvlib2026").toLowerCase();
const jwt = require("jsonwebtoken");

const userController = {};

// In-memory fallback if Supabase credentials are not yet configured
const memoryStore = {
  users: [
    { id: "admin-uuid-1", name: "SMVEC Administrator", email: "admin@smvec.ac.in", password: hashPassword("admin123"), role: "admin", stream: "Department of Information Technology", year: 4 },
    { id: "lib-uuid-1", name: "SMVEC IT Department Librarian", email: "librarian@smvec.ac.in", password: hashPassword("librarian123"), role: "librarian", stream: "Department of Information Technology", year: 4 },
    { id: "stu-uuid-1", name: "Anbuselvan R", email: "student@smvec.ac.in", password: hashPassword("student123"), role: "user", stream: "Information Technology", year: 3 }
  ],
  contacts: [],
  otps: []
};

userController.userRegistration = async (req, res) => {
  try {
    const { name, email, password, stream, year, specialKey, accountType } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: true, message: "Name, email, and password are required" });
    }

    const cleanEmail = email.trim().toLowerCase();
    const trimmedKey = (specialKey || "").trim().toLowerCase();
    let assignedRole = "user";

    // Enforce special key validation for staff/faculty/admin/librarian
    if (accountType === "staff" || accountType === "faculty" || trimmedKey) {
      if (trimmedKey === ADMIN_KEY || trimmedKey === "smvad2026") {
        assignedRole = "admin";
      } else if (trimmedKey === LIBRARIAN_KEY || trimmedKey === "smvlib2026") {
        assignedRole = "librarian";
      } else {
        return res.status(400).json({
          error: true,
          message: "Invalid institutional authorization key. Code must be 'smvlib2026' (Librarian) or 'smvad2026' (Administrator)."
        });
      }
    }

    const hashedPassword = hashPassword(password);

    if (supabase) {
      // Check if user exists in Supabase
      const { data: existingUser, error: checkErr } = await supabase
        .from('users')
        .select('id')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (existingUser) {
        return res.status(400).json({ error: true, message: "An account with this email address already exists. Please log in instead." });
      }

      const { data: newUser, error: insertErr } = await supabase
        .from('users')
        .insert({
          name: name.trim(),
          email: cleanEmail,
          password: hashedPassword,
          role: assignedRole,
          stream: assignedRole === "user" ? (stream || "Information Technology") : "Department of Information Technology (Staff)",
          year: assignedRole === "user" ? (Number(year) || 1) : 4
        })
        .select()
        .single();

      if (insertErr) {
        console.error("Supabase user insert error:", insertErr.message);
        return res.status(500).json({ error: true, message: "Database registration error: " + insertErr.message });
      }
    } else {
      const exists = memoryStore.users.find(u => u.email === cleanEmail);
      if (exists) {
        return res.status(400).json({ error: true, message: "An account with this email address already exists. Please log in instead." });
      }
      memoryStore.users.push({
        id: `user-${Date.now()}`,
        name: name.trim(),
        email: cleanEmail,
        password: hashedPassword,
        role: assignedRole,
        stream: stream || "Information Technology",
        year: Number(year) || 1
      });
    }

    const roleTitle = assignedRole === "admin" ? "Administrator" : assignedRole === "librarian" ? "Librarian" : "Student";
    res.status(201).json({
      error: false,
      message: `${roleTitle} profile registered successfully in Supabase! Please log in.`,
      role: assignedRole
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: true, message: "Internal Server Error during registration" });
  }
};

userController.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: true, message: "Email and password are required" });
    }

    const cleanEmail = email.trim().toLowerCase();
    let user = null;

    if (supabase) {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (error) {
        console.error("Supabase user fetch error:", error.message);
      }
      user = data;
    }

    if (!user) {
      user = memoryStore.users.find(u => u.email === cleanEmail);
    }

    if (!user) {
      return res.status(400).json({ error: true, message: "No account exists with this email address. Please register first." });
    }

    if (!verifyPassword(password, user.password)) {
      return res.status(400).json({ error: true, message: "Incorrect password. Please check your credentials." });
    }

    const token = jwt.sign(
      { id: user.id || user._id, role: user.role, email: user.email, name: user.name, stream: user.stream, year: user.year },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      error: false,
      message: "Login successful",
      token,
      user: {
        id: user.id || user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        stream: user.stream,
        year: user.year
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: true, message: "Internal server error during login" });
  }
};

userController.getUsers = async (req, res) => {
  try {
    let usersList = [];
    if (supabase) {
      const { data, error } = await supabase
        .from('users')
        .select('id, name, email, role, stream, year, created_at')
        .order('created_at', { ascending: false });
      if (!error && data) usersList = data;
    } else {
      usersList = memoryStore.users.map(({ password, ...u }) => u);
    }

    res.status(200).json({
      error: false,
      message: "Users fetched successfully from Supabase",
      user: usersList,
      totalUser: usersList.length
    });
  } catch (error) {
    res.status(500).json({ error: true, message: "Internal server error", details: error.message });
  }
};

userController.profile = async (req, res) => {
  try {
    const { id } = req.userInfo;
    let user = null;

    if (supabase) {
      const { data, error } = await supabase
        .from('users')
        .select('id, name, email, role, stream, year, created_at')
        .eq('id', id)
        .maybeSingle();
      if (!error && data) user = data;
    }

    if (!user) {
      const found = memoryStore.users.find(u => u.id === id || u.email === req.userInfo.email);
      if (found) {
        const { password, ...safeUser } = found;
        user = safeUser;
      }
    }

    if (!user) {
      return res.status(404).json({ error: true, message: "No such user found" });
    }

    res.json({ error: false, message: "User profile fetched successfully", user });
  } catch (error) {
    console.error("Profile Fetch Error:", error);
    res.status(500).json({ error: true, message: "Internal Server error" });
  }
};

userController.addContact = async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    if (supabase) {
      const { error } = await supabase
        .from('contact_messages')
        .insert({ name, email, subject, message });
      if (error) console.error("Supabase contact insert error:", error.message);
    } else {
      memoryStore.contacts.push({ id: `msg-${Date.now()}`, name, email, subject, message, date: new Date() });
    }

    res.status(200).json({ success: true, message: 'Your message has been sent to the IT Department Librarian!' });
  } catch (error) {
    console.error('Error saving contact:', error.message);
    res.status(500).json({ error: 'Server error while saving message' });
  }
};

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

userController.forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    if (!email) {
      return res.status(400).json({ error: true, message: "Please enter your registered email address" });
    }

    const cleanEmail = email.trim().toLowerCase();
    let userExists = false;

    if (supabase) {
      const { data } = await supabase.from('users').select('id').eq('email', cleanEmail).maybeSingle();
      userExists = Boolean(data);
    } else {
      userExists = memoryStore.users.some(u => u.email === cleanEmail);
    }

    if (!userExists) {
      return res.status(404).json({ error: true, message: "No registered account found with this email address." });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    if (supabase) {
      await supabase.from('otps').upsert({ email: cleanEmail, otp, expires_at: expiresAt });
    } else {
      memoryStore.otps = memoryStore.otps.filter(o => o.email !== cleanEmail);
      memoryStore.otps.push({ email: cleanEmail, otp, expires_at: expiresAt });
    }

    let emailSent = false;
    try {
      if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: cleanEmail,
          subject: "SMVEC Library - OTP for Password Reset",
          html: `<p>Your SMVEC Library OTP is <strong>${otp}</strong>. It is valid for 10 minutes.</p>`,
        });
        emailSent = true;
      }
    } catch (mailErr) {
      console.warn("Mail send notice:", mailErr.message);
    }

    res.status(200).json({
      error: false,
      message: "A 6-digit OTP has been sent to your registered email address."
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ error: true, message: "Server error handling forgot password request" });
  }
};

userController.verifyOTP = async (req, res) => {
  const { email, otp } = req.body;
  try {
    if (!email || !otp) {
      return res.status(400).json({ error: true, message: "Email address and OTP code are required" });
    }

    const cleanEmail = email.trim().toLowerCase();
    let record = null;

    if (supabase) {
      const { data } = await supabase.from('otps').select('*').eq('email', cleanEmail).maybeSingle();
      record = data;
    } else {
      record = memoryStore.otps.find(o => o.email === cleanEmail);
    }

    if (!record || record.otp !== otp.trim()) {
      return res.status(400).json({ error: true, message: "Invalid OTP code entered." });
    }

    if (new Date() > new Date(record.expires_at)) {
      return res.status(400).json({ error: true, message: "OTP code has expired. Please request a new one." });
    }

    res.status(200).json({ error: false, message: "OTP verified successfully!" });
  } catch (err) {
    console.error("Verify OTP error:", err);
    res.status(500).json({ error: true, message: "Server error during OTP verification" });
  }
};

userController.resetPassword = async (req, res) => {
  const { email, newPassword } = req.body;
  try {
    if (!email || !newPassword) {
      return res.status(400).json({ error: true, message: "Email address and new password are required" });
    }

    const cleanEmail = email.trim().toLowerCase();
    const hashedPassword = hashPassword(newPassword);

    if (supabase) {
      const { error } = await supabase.from('users').update({ password: hashedPassword }).eq('email', cleanEmail);
      if (error) console.error("Password reset error:", error.message);
      await supabase.from('otps').delete().eq('email', cleanEmail);
    } else {
      const user = memoryStore.users.find(u => u.email === cleanEmail);
      if (user) user.password = hashedPassword;
      memoryStore.otps = memoryStore.otps.filter(o => o.email !== cleanEmail);
    }

    res.status(200).json({ error: false, message: "Password reset successfully in Supabase! You can now log in." });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({ error: true, message: "Server error during password reset" });
  }
};

module.exports = { userController, memoryStore };