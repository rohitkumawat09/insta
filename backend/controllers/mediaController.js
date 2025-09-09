import { v4 as uuidv4 } from "uuid";
import Media from "../models/Media.js";
import { uploadToCloudinary } from "../utils/cloudinaryUpload.js";

// Upload media
export const uploadMedia = async (req, res) => {
  try {
    const videoFile = req.files.video?.[0];
    const imageFiles = req.files.images || [];

    let videoResult = null;

    if (videoFile) {
      videoResult = await uploadToCloudinary(videoFile, {
        resource_type: "video",
        folder: "myApp/videos",
        public_id: `video_${uuidv4()}`,
      });
    }

    const imageResults = await Promise.all(
      imageFiles.map(file =>
        uploadToCloudinary(file, {
          folder: "myApp/images",
          public_id: `image_${uuidv4()}`,
        })
      )
    );

    const media = await Media.create({
      video: videoResult ? { url: videoResult.secure_url, public_id: videoResult.public_id } : null,
      images: imageResults.map(img => ({ url: img.secure_url, public_id: img.public_id })),
    });

    res.json({ message: "Upload successful", media });
  } catch (err) {
    res.status(500).json({ message: "Upload failed", error: err.message });
  }
};

// Get all media
export const getAllMedia = async (req, res) => {
  try {
    const media = await Media.find().sort({ createdAt: -1 });
    res.json(media);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
