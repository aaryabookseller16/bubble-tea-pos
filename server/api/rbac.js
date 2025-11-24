export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Login required" });
  next();
}

export function requireManager(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Login required" });
  if (req.user.role !== "manager") {
    return res.status(403).json({ error: "Manager access required" });
  }
  next();
}