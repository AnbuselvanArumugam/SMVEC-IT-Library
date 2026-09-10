const { supabase } = require("../config/supabase");

const userAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(403).json({ error: true, message: "Access Denied: No token provided" });
  }

  const token = authHeader.split(" ")[1];

  if (!supabase) {
    return res.status(500).json({ error: true, message: "Authentication service not configured" });
  }

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return res.status(401).json({ error: true, message: "Invalid or expired token" });
    }

    // Look up profile details
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    const role = profile?.role || user.user_metadata?.role || "user";
    const name = profile?.name || user.user_metadata?.name || user.email.split("@")[0];
    const stream = profile?.stream || user.user_metadata?.stream || "Information Technology";
    const year = profile?.year || user.user_metadata?.year || 1;

    req.userInfo = {
      id: user.id,
      _id: user.id,
      email: user.email,
      name,
      role,
      stream,
      year
    };

    next();
  } catch (error) {
    console.error("userAuth error:", error);
    res.status(401).json({ error: true, message: "Invalid or expired token" });
  }
};

module.exports = { userAuth };
