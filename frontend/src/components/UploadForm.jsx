import React, { useState } from "react";
import instance from "../../axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import LeftBaar from "../components/LeftBaar"

const UploadForm = () => {
  const [video, setVideo] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showPopup, setShowPopup] = useState(false); // 👈 popup state

  // ✅ Video handle
  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size > 50 * 1024 * 1024) {
      toast.error("❌ Video size must be less than 50MB");
      e.target.value = "";
      return;
    }
    setVideo(file);
    setVideoPreview(URL.createObjectURL(file));
  };

  const handleImagesChange = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter((f) => f.size <= 30 * 1024 * 1024);

    if (validFiles.length !== files.length) {
      toast.error("❌ Each image must be less than 30MB");
      e.target.value = "";
      return;
    }

    setImages(validFiles);
    const previews = validFiles.map((f) => URL.createObjectURL(f));
    setImagePreviews(previews);

    if (validFiles.length === 5) {
      setShowPopup(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!video) {
      toast.warn("⚠️ Video required");
      return;
    }
    if (images.length === 0) {
      toast.warn("⚠️ At least one image required");
      return;
    }

    const formData = new FormData();
    formData.append("video", video);
    images.forEach((img) => formData.append("images", img));

    try {
      setIsUploading(true);
      toast.info("⏳ Uploading... Please wait");

      const res = await instance.post("/uploadMedia", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 15 * 60 * 1000, 
      });

      toast.success("✅ Upload successful!");
      console.log("Server response:", res.data);

      // Reset
      setVideo(null);
      setVideoPreview(null);
      setImages([]);
      setImagePreviews([]);
      e.target.reset();
    } catch (err) {
      if (err.code === "ECONNABORTED") {
        toast.error("❌ Upload failed! Timeout after 15 minutes");
      } else {
        toast.error("❌ Upload failed!");
      }
      console.error("Upload error:", err.response?.data || err.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
<div className="" style={{display:"flex"}}>
    <div className="">
      <LeftBaar/>
    </div>

    <div className="upload-container">
      <h2>Upload Video & Images</h2>
      <form onSubmit={handleSubmit} className="upload-form">
        <div className="form-group">
          <label>Video:</label>
          <input type="file" accept="video/*" onChange={handleVideoChange} />
        </div>
        <div className="form-group">
          <label>Images:</label>
          <input type="file" accept="image/*" multiple onChange={handleImagesChange} />
        </div>
        <button type="submit" className="upload-button" disabled={isUploading}>
          {isUploading ? "Uploading..." : "Upload"}
        </button>
      </form>

      {/* ✅ Preview Section */}
      {videoPreview && (
        <div className="preview">
          <h3>Video Preview:</h3>
          <video src={videoPreview} controls width="400" />
        </div>
      )}

      {imagePreviews.length > 0 && (
        <div className="preview">
          <h3>Images Preview:</h3>
          <div className="images-preview">
            {imagePreviews.map((url, idx) => (
              <img key={idx} src={url} alt="preview" />
            ))}
          </div>
        </div>
      )}

      {/* ✅ Popup Modal */}
      {showPopup && (
        <div className="popup-overlay">
          <div className="popup-content">
            <h3>🎉 You selected 5 images!</h3>
            <button onClick={() => setShowPopup(false)} className="close-popup">
              Close
            </button>
          </div>
        </div>
      )}

      <ToastContainer position="top-right" autoClose={4000} />
    </div>


</div>
    </>
  );
};


export default UploadForm;
