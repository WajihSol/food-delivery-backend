const jwt = require("jsonwebtoken");
const SECRET_KEY = "mysecretkey123";

exports.verifyToken = (req, res, next) => {
  try {
    if (!req || !res) {
      console.error("verifyToken called without req/res");
      return next();
    }

    const authHeader = req.headers?.authorization;
    if (!authHeader) return res.status(401).json({ message: "No authorization header" });

    const token = authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ message: "No token provided" });

    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded;

    next();
  } catch (err) {
    console.error("verifyToken error:", err);
    if (res && res.status) res.status(403).json({ message: "Invalid or expired token" });
    else next(err);
  }
};

exports.requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) return res.status(401).json({ message: "Unauthorized" });
      if (!allowedRoles.includes(req.user.role)) return res.status(403).json({ message: "Access denied" });
      next();
    } catch (err) {
      console.error("requireRole error:", err);
      next(err);
    }
  };
};
