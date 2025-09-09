import express from "express";
import {
  register,
  login,
  forgotPassword,
  resetPassword,
  refreshToken,
  logout
} from "../controllers/authController.js";

import { upload } from "../utils/multerConfig.js";
import { uploadMedia, getAllMedia } from "../controllers/mediaController.js";

const router = express.Router();

// Auth routes
router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/refresh-token", refreshToken);
router.post("/logout", logout);

// Media routes
router.post(
  "/uploadMedia",
  upload.fields([
    { name: "video", maxCount: 1 },
    { name: "images", maxCount: 5 },
  ]),
  uploadMedia
);

router.get("/getAllMedia", getAllMedia);

export default router;
