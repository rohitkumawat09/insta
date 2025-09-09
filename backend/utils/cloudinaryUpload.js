import cloudinary from "../config/cloudinaryConfig.js";

export const uploadToCloudinary = (file, options) => {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("Upload failed: Timeout after 15 minutes"));
    }, 15 * 60 * 1000);

    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      clearTimeout(timeout);
      if (error) reject(error);
      else resolve(result);
    });

    stream.end(file.buffer);
  });
};
