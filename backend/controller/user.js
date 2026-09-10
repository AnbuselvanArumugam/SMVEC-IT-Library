const { supabase } = require("../config/supabase");
const { setCache, getCache, clearCache } = require("../utils/cache");
const ADMIN_KEY = (process.env.ADMIN_KEY || "smvad2026").toLowerCase();
const LIBRARIAN_KEY = (process.env.LIBRARIAN_KEY || "smvlib2026").toLowerCase();

const userController = {};

userController.userRegistration = async (req, res) => {
  try {
    const { name, email, password, stream, year, specialKey, accountType } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: true, message: "Name, email, and password are required" });
    }

    if (!supabase) {
      return res.status(500).json({ error: true, message: "Database service not configured in backend environment" });
    }

    const cleanEmail = email.trim().toLowerCase();
    const trimmedKey = (specialKey || "").trim().toLowerCase();
    let assignedRole = "user";

    // Enforce institutional key validation for staff/admin/librarian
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

    const userMeta = {
      name: name.trim(),
      role: assignedRole,
      stream: assignedRole === "user" ? (stream || "Information Technology") : "Department of Information Technology (Staff)",
      year: assignedRole === "user" ? (Number(year) || 1) : 4
    };

    // Check if profile already exists
    try {
      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id, email")
        .eq("email", cleanEmail)
        .maybeSingle();

      if (existingProfile) {
        return res.status(400).json({
          error: true,
          message: "An account with this email address already exists. Please log in instead."
        });
      }
    } catch (checkErr) {
      console.log("Profile existence check notice:", checkErr.message);
    }

    // Create user in Supabase Auth (tries admin.createUser first, then falls back to signUp)
    let authUser = null;
    let authError = null;

    try {
      const adminRes = await supabase.auth.admin.createUser({
        email: cleanEmail,
        password: password,
        email_confirm: true,
        user_metadata: userMeta
      });
      if (adminRes.data?.user) {
        authUser = adminRes.data.user;
      } else {
        authError = adminRes.error;
      }
    } catch (e) {
      authError = e;
    }

    if (!authUser) {
      try {
        const signUpRes = await supabase.auth.signUp({
          email: cleanEmail,
          password: password,
          options: {
            data: userMeta
          }
        });
        if (signUpRes.data?.user) {
          authUser = signUpRes.data.user;
          authError = null;
        } else if (signUpRes.error) {
          authError = signUpRes.error;
        }
      } catch (e) {
        authError = e;
      }
    }

    if (authError && !authUser) {
      const errMsg = authError.message || "Failed to create authentication account";
      if (errMsg.toLowerCase().includes("already") || authError.status === 422) {
        return res.status(400).json({ error: true, message: "An account with this email address already exists. Please log in instead." });
      }
      return res.status(400).json({ error: true, message: errMsg });
    }

    // Ensure profile row exists in public.profiles
    if (authUser) {
      try {
        await supabase.from("profiles").upsert({
          id: authUser.id,
          name: userMeta.name,
          email: cleanEmail,
          role: assignedRole,
          stream: userMeta.stream,
          year: userMeta.year
        });
      } catch (profErr) {
        console.warn("Profile table sync notice:", profErr.message);
      }
    }

    const roleTitle = assignedRole === "admin" ? "Administrator" : assignedRole === "librarian" ? "Librarian" : "Student";
    res.status(201).json({
      error: false,
      message: `${roleTitle} profile registered successfully in Supabase! Please log in.`,
      role: assignedRole
    });
  } catch (error) {
    console.error("userRegistration error:", error);
    res.status(500).json({ error: true, message: "Internal server error during registration: " + (error.message || "") });
  }
};

userController.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: true, message: "Email and password are required" });
    }

    if (!supabase) {
      return res.status(500).json({ error: true, message: "Authentication service not configured" });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Sign in via Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password
    });

    if (authError || !authData.session) {
      return res.status(400).json({
        error: true,
        message: "Invalid email or password. Please verify your credentials."
      });
    }

    // Fetch profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", authData.user.id)
      .maybeSingle();

    const role = profile?.role || authData.user.user_metadata?.role || "user";
    const name = profile?.name || authData.user.user_metadata?.name || cleanEmail.split("@")[0];
    const stream = profile?.stream || authData.user.user_metadata?.stream || "Information Technology";
    const year = profile?.year || authData.user.user_metadata?.year || 1;

    res.status(200).json({
      error: false,
      message: "Login successful",
      token: authData.session.access_token,
      user: {
        id: authData.user.id,
        _id: authData.user.id,
        name,
        email: authData.user.email,
        role,
        stream,
        year
      }
    });
  } catch (error) {
    console.error("user login error:", error);
    res.status(500).json({ error: true, message: "Internal server error during login" });
  }
};

userController.getUsers = async (req, res) => {
  try {
    if (!supabase) return res.status(500).json({ error: true, message: "Database not configured" });

    const { data: users, error } = await supabase
      .from("profiles")
      .select("id, name, email, role, stream, year, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      return res.status(500).json({ error: true, message: error.message });
    }

    const mappedUsers = (users || []).map(u => ({ ...u, _id: u.id }));

    res.status(200).json({
      error: false,
      message: "Users fetched successfully from Supabase",
      user: mappedUsers,
      totalUser: mappedUsers.length
    });
  } catch (error) {
    res.status(500).json({ error: true, message: "Internal server error", details: error.message });
  }
};

userController.profile = async (req, res) => {
  try {
    const { id } = req.userInfo;
    if (!supabase) return res.status(500).json({ error: true, message: "Database not configured" });

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("id, name, email, role, stream, year, created_at")
      .eq("id", id)
      .maybeSingle();

    if (error || !profile) {
      return res.status(404).json({ error: true, message: "No such user found" });
    }

    res.json({
      error: false,
      message: "User profile fetched successfully",
      user: { ...profile, _id: profile.id }
    });
  } catch (error) {
    console.error("profile error:", error);
    res.status(500).json({ error: true, message: "Internal server error" });
  }
};

userController.addContact = async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    if (!supabase) return res.status(500).json({ error: "Database service not configured" });

    const { error } = await supabase
      .from("contacts")
      .insert({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        subject: subject.trim(),
        message: message.trim()
      });

    if (error) {
      console.error("Contact insert error:", error.message);
      return res.status(500).json({ error: "Failed to send message: " + error.message });
    }

    res.status(200).json({ success: true, message: "Your message has been sent to the IT Department Librarian!" });
  } catch (error) {
    console.error("addContact error:", error);
    res.status(500).json({ error: "Server error while saving message" });
  }
};

userController.forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    if (!email) {
      return res.status(400).json({ error: true, message: "Please enter your registered email address" });
    }

    if (!supabase) return res.status(500).json({ error: true, message: "Database not configured" });

    const cleanEmail = email.trim().toLowerCase();

    // Check if user exists in profiles
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, email")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (!profile) {
      return res.status(404).json({ error: true, message: "No registered account found with this email address." });
    }

    // Trigger Supabase Auth email OTP
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: cleanEmail
    });

    if (otpError) {
      console.warn("Supabase signInWithOtp notice:", otpError.message);
    }

    res.status(200).json({
      error: false,
      message: "A 6-digit OTP has been sent to your registered email address."
    });
  } catch (error) {
    console.error("forgotPassword error:", error);
    res.status(500).json({ error: true, message: "Server error handling forgot password request" });
  }
};

userController.verifyOTP = async (req, res) => {
  const { email, otp } = req.body;
  try {
    if (!email || !otp) {
      return res.status(400).json({ error: true, message: "Email address and OTP code are required" });
    }

    if (!supabase) return res.status(500).json({ error: true, message: "Database not configured" });

    const cleanEmail = email.trim().toLowerCase();

    // Verify OTP via Supabase Auth
    const { data, error } = await supabase.auth.verifyOtp({
      email: cleanEmail,
      token: otp.trim(),
      type: "email"
    });

    if (error || !data.user) {
      return res.status(400).json({ error: true, message: "Invalid or expired OTP code entered." });
    }

    // Stash verified user id in server-side cache for 10 minutes so reset-password endpoint can use it safely
    setCache(`pwd_reset_${cleanEmail}`, data.user.id, 600);

    res.status(200).json({ error: false, message: "OTP verified successfully!" });
  } catch (err) {
    console.error("verifyOTP error:", err);
    res.status(500).json({ error: true, message: "Server error during OTP verification" });
  }
};

userController.resetPassword = async (req, res) => {
  const { email, newPassword } = req.body;
  try {
    if (!email || !newPassword) {
      return res.status(400).json({ error: true, message: "Email address and new password are required" });
    }

    if (!supabase) return res.status(500).json({ error: true, message: "Database not configured" });

    const cleanEmail = email.trim().toLowerCase();
    let userId = getCache(`pwd_reset_${cleanEmail}`);

    if (!userId) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", cleanEmail)
        .maybeSingle();
      if (profile) userId = profile.id;
    }

    if (!userId) {
      return res.status(400).json({ error: true, message: "Session expired. Please request a new OTP." });
    }

    // Update password via Supabase Auth admin API
    const { error: updateError } = await supabase.auth.admin.updateUserById(userId, {
      password: newPassword
    });

    if (updateError) {
      return res.status(500).json({ error: true, message: "Failed to reset password: " + updateError.message });
    }

    clearCache(`pwd_reset_${cleanEmail}`);

    res.status(200).json({ error: false, message: "Password reset successfully in Supabase! You can now log in." });
  } catch (err) {
    console.error("resetPassword error:", err);
    res.status(500).json({ error: true, message: "Server error during password reset" });
  }
};

module.exports = { userController };