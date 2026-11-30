const authService = require("../services/authService");

// 🔹 LOGIN
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: "Email and password required" });

  try {
    const result = await authService.login(email, password);
    if (!result) return res.status(401).json({ message: "Invalid credentials" });

    res.json({
      message: "Login successful",
      user: result.user,
      token: result.token,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(400).json({ message: err.message || "Login failed" });
  }
};

// 🔹 SIGNUP (with file upload for owner / driver)
exports.signup = async (req, res) => {
  try {
    const result = await authService.signup(req.body, req.file);
    res.status(201).json({
      message:
        result.user.role === "customer"
          ? "Signup successful! You can now log in."
          : "Signup submitted! Please wait for admin validation.",
      user: result.user,
    });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(400).json({ message: err.message });
  }
};

// 🔹 ADMIN: View all pending users
exports.getPendingUsers = (req, res) => {
  const pending = authService.getPendingUsers();
  res.json(pending);
};

// 🔹 ADMIN: Approve or reject
exports.validateUser = (req, res) => {  
  const { id } = req.params;
  const { action } = req.body; // 'approve' or 'reject'
  const updated =
    action === "approve"
      ? authService.approveUser(id)
      : authService.rejectUser(id);

  if (!updated) return res.status(404).json({ message: "User not found" });
  res.json({ message: `User ${action}d successfully!`, user: updated });
};
