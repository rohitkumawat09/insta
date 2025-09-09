import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import sendEmail from "../utils/sendEmail.js";

// ---------- Token Generator ----------
const generateTokens = (userId) => {
  console.log("Generating tokens for User ID:", userId);

  const accessToken = jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.ACCESS_EXPIRE }
  );
  console.log("Access Token generated:", accessToken);

  const refreshToken = jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.REFRESH_EXPIRE }
  );
  console.log("Refresh Token generated:", refreshToken);

  return { accessToken, refreshToken };
};

// ---------- Register ----------
export const register = async (req, res) => {
  console.log("Register endpoint hit");
  console.log("Request body:", req.body);

  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      console.log("Register Error: Missing fields", { name, email, password });
      return res.status(400).json({ message: "All fields required" });
    }

    const existing = await User.findOne({ email });
    console.log("Check existing user:", existing);

    if (existing) {
      console.log("Register Error: Email already exists", email);
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("Hashed Password:", hashedPassword);

    const newUser = await User.create({ name, email, password: hashedPassword });
    console.log("User created successfully:", newUser);

    res.status(201).json({ message: "User registered" });
  } catch (err) {
    console.error("Register Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------- Login ----------
export const login = async (req, res) => {
  console.log("Login endpoint hit");
  console.log("Request body:", req.body);

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      console.log("Login Error: Missing email or password");
      return res.status(400).json({ success: false, message: "Email & password required" });
    }

    const user = await User.findOne({ email });
    console.log("Found user:", user);

    if (!user) {
      console.log("Login Error: User not found", email);
      return res.status(400).json({ success: false, message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    console.log("Password match result:", isMatch);

    if (!isMatch) {
      console.log("Login Error: Invalid password");
      return res.status(400).json({ success: false, message: "Invalid password" });
    }

    const { accessToken, refreshToken } = generateTokens(user._id);
    console.log("Tokens generated:", { accessToken, refreshToken });

    user.refreshToken = refreshToken;
    await user.save();
    console.log("Refresh token saved in DB");

    res.cookie("accessToken", accessToken, { httpOnly: true, sameSite: "None", secure: false, maxAge: 15*60*1000 });
    res.cookie("refreshToken", refreshToken, { httpOnly: true, sameSite: "None", secure: false, maxAge: 7*24*60*60*1000 });
    console.log("Cookies set");

    res.json({ success: true, message: "Login successful", user: { name: user.name, email: user.email } });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ---------- Refresh Token ----------
export const refreshToken = async (req, res) => {
  console.log("Refresh token endpoint hit");
  const token = req.cookies.refreshToken;
  console.log("Refresh token from cookie:", token);

  if (!token) {
    console.log("No refresh token provided");
    return res.status(401).json({ message: "No refresh token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    console.log("Decoded refresh token:", decoded);

    const user = await User.findById(decoded.id);
    console.log("User found for refresh:", user);

    if (!user || user.refreshToken !== token) {
      console.log("Invalid refresh token");
     res.clearCookie("refreshToken"); 

      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const { accessToken, refreshToken: newRefresh } = generateTokens(user._id);
    user.refreshToken = newRefresh;
    await user.save();
    console.log("New tokens saved in DB");

    res.cookie("accessToken", accessToken, { httpOnly: true, sameSite: "None" });
    res.cookie("refreshToken", newRefresh, { httpOnly: true, sameSite: "None" });
    console.log("New cookies set");

    res.json({ accessToken });
  } catch (err) {
    console.error("Refresh token error:", err);
     res.clearCookie("refreshToken"); 
    res.status(403).json({ message: "Invalid refresh token" });
  }
};

// ---------- Logout ----------
export const logout = async (req, res) => {
  console.log("Logout endpoint hit");
  const token = req.cookies.refreshToken;
  console.log("Refresh token from cookie:", token);

  if (token) {
    const user = await User.findOne({ refreshToken: token });
    console.log("User found for logout:", user);

    if (user) {
      user.refreshToken = null;
      await user.save();
      console.log("Refresh token cleared in DB");
    }
  }

  res.clearCookie("accessToken", { httpOnly: true, sameSite: "None" });
  res.clearCookie("refreshToken", { httpOnly: true, sameSite: "None" });
  console.log("Cookies cleared on logout");

  res.json({ message: "Logged out" });
};

// ---------- Forgot Password ----------
export const forgotPassword = async (req, res) => {
  console.log("Forgot password endpoint hit");
  console.log("Request body:", req.body);

  const { email } = req.body;
  const user = await User.findOne({ email });
  console.log("User found for forgot password:", user);

  if (!user) return res.status(400).json({ message: "User not found" });

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  user.otp = otp;
  user.otpExpires = Date.now() + 5 * 60 * 1000;
  await user.save();
  console.log("OTP saved in DB:", otp);

  await sendEmail(email, "Password Reset OTP", `<p>Your OTP: <b>${otp}</b></p>`);
  console.log("OTP sent via email");

  res.json({ message: "OTP sent" });
};

// ---------- Reset Password ----------
export const resetPassword = async (req, res) => {
  console.log("Reset password endpoint hit");
  console.log("Request body:", req.body);

  const { email, otp, newPassword } = req.body;
  const user = await User.findOne({ email });
  console.log("User found for reset password:", user);

  if (!user) return res.status(400).json({ message: "User not found" });

  if (user.otp !== otp || Date.now() > user.otpExpires) {
    console.log("Invalid or expired OTP");
    return res.status(400).json({ message: "Invalid/Expired OTP" });
  }

  user.password = await bcrypt.hash(newPassword, 10);
  user.otp = undefined;
  user.otpExpires = undefined;
  await user.save();
  console.log("Password reset successfully");

  res.json({ message: "Password reset successful" });
};

