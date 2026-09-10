const { supabase } = require("../config/supabase");
const ADMIN_KEY = (process.env.ADMIN_KEY || "smvad2026").toLowerCase();
const LIBRARIAN_KEY = (process.env.LIBRARIAN_KEY || "smvlib2026").toLowerCase();

const adminController = {};

adminController.addLibrarian = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const cleanEmail = email ? email.trim().toLowerCase() : "";

    if (!cleanEmail || !password || !name) {
      return res.status(400).json({ error: true, message: "Name, email, and password are required" });
    }

    if (!supabase) return res.status(500).json({ error: true, message: "Database service not configured" });

    const userMeta = {
      name: name.trim(),
      role: role || "librarian",
      stream: "Department of Information Technology (Staff)",
      year: 4
    };

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: cleanEmail,
      password,
      email_confirm: true,
      user_metadata: userMeta
    });

    if (authError) {
      return res.status(400).json({ error: true, message: authError.message });
    }

    await supabase.from("profiles").upsert({
      id: authData.user.id,
      name: userMeta.name,
      email: cleanEmail,
      role: userMeta.role,
      stream: userMeta.stream,
      year: userMeta.year
    });

    res.status(201).json({ error: false, message: "Librarian Added Successfully to Supabase" });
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

    if (!supabase) return res.status(500).json({ error: true, message: "Database service not configured" });

    const cleanEmail = email.trim().toLowerCase();
    const trimmedKey = (specialKey || "").trim().toLowerCase();
    let assignedRole = "";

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

    const userMeta = {
      name: name.trim(),
      role: assignedRole,
      stream: "Department of Information Technology (Staff)",
      year: 4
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
      console.log("Profile check notice:", checkErr.message);
    }

    let authUser = null;
    let authError = null;

    try {
      const adminRes = await supabase.auth.admin.createUser({
        email: cleanEmail,
        password,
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
          password,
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

    const roleTitle = assignedRole === "admin" ? "Administrator" : "Librarian";
    res.status(201).json({
      error: false,
      message: `${roleTitle} account registered successfully in Supabase! Please log in with your staff credentials.`,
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

    if (!supabase) return res.status(500).json({ error: true, message: "Database service not configured" });

    const cleanEmail = email.trim().toLowerCase();

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password
    });

    if (authError || !authData.session) {
      return res.status(400).json({ error: true, message: "Invalid email or password. Please check your credentials." });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", authData.user.id)
      .maybeSingle();

    const role = profile?.role || authData.user.user_metadata?.role || "user";
    const name = profile?.name || authData.user.user_metadata?.name || cleanEmail.split("@")[0];

    if (role !== "admin" && role !== "librarian") {
      return res.status(403).json({
        error: true,
        message: "Access denied. Admin & Librarian staff only. Students should log in via the Student Portal."
      });
    }

    res.json({
      error: false,
      message: "Login successful",
      token: authData.session.access_token,
      user: {
        id: authData.user.id,
        _id: authData.user.id,
        name,
        email: authData.user.email,
        role
      }
    });
  } catch (error) {
    res.status(500).json({ error: true, message: "Server error", details: error.message });
  }
};

module.exports = { adminController };