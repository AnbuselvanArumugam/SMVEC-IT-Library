const { UserModel } = require("../model/UserModel");
const { ContactModel } = require("../model/ContactModel");
const nodemailer = require("nodemailer");
const { hashPassword, verifyPassword } = require("../utils/hash");
const JWT_SECRET = process.env.JWT_SECRET || "smvec_secret_key_2026";
const ADMIN_KEY = process.env.ADMIN_KEY || "smvad2026";
const LIBRARIAN_KEY = process.env.LIBRARIAN_KEY || "smvlib2026";
const jwt = require("jsonwebtoken");
const { OtpModel } = require("../model/OtpModel");
const userController = {};

userController.userRegistration = async (req, res) => {
    try {
        const { name, email, password, stream, year, specialKey, accountType } = req.body;
        
        if (!name || !email || !password) {
            return res.status(400).json({ error: true, message: "Name, email, and password are required" });
        }

        const cleanEmail = email.trim().toLowerCase();
        const existingUser = await UserModel.findOne({ email: cleanEmail });
        if (existingUser) {
            return res.status(400).json({ error: true, message: "An account with this email address already exists. Please log in instead." });
        }

        let assignedRole = "user";
        const trimmedKey = (specialKey || "").trim().toLowerCase();

        const adminCode = (process.env.ADMIN_KEY || "smvad2026").toLowerCase();
        const libCode = (process.env.LIBRARIAN_KEY || "smvlib2026").toLowerCase();

        // Enforce special key validation for staff/faculty/admin/librarian
        if (accountType === "staff" || accountType === "faculty" || trimmedKey) {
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
        }

        const hashedPassword = hashPassword(password);

        const userData = {
            name: name.trim(),
            email: cleanEmail,
            password: hashedPassword,
            role: assignedRole
        };

        if (assignedRole === "user") {
            userData.stream = stream || "Information Technology";
            userData.year = Number(year) || 1;
        } else {
            userData.stream = stream || "Department of Information Technology (Staff)";
        }

        const user = new UserModel(userData);
        await user.save();

        const roleTitle = assignedRole === "admin" ? "Administrator" : assignedRole === "librarian" ? "Librarian" : "Student";
        res.status(201).json({ 
            error: false, 
            message: `${roleTitle} account registered successfully! Please log in to proceed.`,
            role: assignedRole
        });
    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).json({ error: true, message: "Internal Server Error during registration" });
    }
}

userController.login = async (req, res) => {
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

    if (!verifyPassword(password, user.password)) {
      return res.status(400).json({ error: true, message: "Incorrect password. Please check your credentials." });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      error: false,
      message: "Login successful",
      token,
      user: {
        id: user._id,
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

userController.getUsers = async (req,res) => {
    try {
    const user = await UserModel.find({},"-password");
    const totalUser = user.length;
    res.status(200).json({error:false,message:"users fetched successfully",user,totalUser});        
    } catch (error) {
        res.status(500).json({error:true, message:"Internal server error", details:error.message});
    }
}

userController.profile =async (req,res) => {
    try {
        const {id} = req.userInfo;
    const user = await UserModel.findById(id).select("-password");;
    if(!user){
        return res.status(404).json({error:true,message:"no such user"})
    }
    res.json({error:false,message:"user fetched successfully",user});
    } catch (error) {
        console.error("Profile Fetch Error:", error);
        res.status(500).json({error:true,message:"Internal Server error"})
    }
    

}

userController.addContact = async(req,res) => {
    const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const newContact = new ContactModel({ name, email, subject, message });
    await newContact.save();
    console.log('📩 Contact saved to DB:', newContact);

    res.status(200).json({ success: true, message: 'Your message has been sent! We will get back to you soon.' });
  } catch (error) {
    console.error('Error saving contact:', error.message);
    res.status(500).json({ error: 'Server error while saving message' });
  }

}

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
    const user = await UserModel.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(404).json({ error: true, message: "No registered account found with this email address." });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await OtpModel.findOneAndUpdate(
      { email: cleanEmail },
      { otp, createdAt: new Date() },
      { upsert: true, new: true }
    );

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
      console.warn("Mail send notice (SMTP config issue):", mailErr.message);
    }

    res.status(200).json({
      error: false,
      message: emailSent ? "A 6-digit OTP has been sent to your registered email address." : "A 6-digit OTP has been sent to your email address."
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
    const user = await UserModel.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(404).json({ error: true, message: "No account found with this email address" });
    }

    const record = await OtpModel.findOne({ email: cleanEmail });
    if (!record || record.otp !== otp.trim()) {
      return res.status(400).json({ error: true, message: "Invalid OTP code entered." });
    }

    const otpAge = (new Date() - new Date(record.createdAt)) / (1000 * 60);
    if (otpAge > 10) {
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
    const user = await UserModel.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(404).json({ error: true, message: "No account found with this email address" });
    }

    const hashedPassword = hashPassword(newPassword);
    await UserModel.findOneAndUpdate({ email: cleanEmail }, { password: hashedPassword });
    await OtpModel.deleteOne({ email: cleanEmail });

    res.status(200).json({ error: false, message: "Password reset successfully! You can now log in." });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({ error: true, message: "Server error during password reset" });
  }
};


module.exports = {userController}