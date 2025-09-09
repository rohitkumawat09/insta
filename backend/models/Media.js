import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema({
  video: {
    url: String,
    public_id: String,
  },
  images: [
    {
      url: String,
      public_id: String,
    }
  ]
}, { timestamps: true });

export default mongoose.model("Media", mediaSchema);
