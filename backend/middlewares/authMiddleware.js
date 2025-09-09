import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
  console.log("Auth Middleware Hit");
  console.log("Cookies received:", req.cookies);

  const token = req.cookies.accessToken;
  console.log("Access Token from cookies:", token);

  if (!token) {
    console.log("Auth Error: No token provided");
    return res.status(401).json({ success: false, message: "No token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("Decoded JWT:", decoded);

    req.user = decoded;
    console.log("User info attached to req.user:", req.user);

    next();
  } catch (err) {
    console.error("Auth Error: Invalid token", err);
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
};
