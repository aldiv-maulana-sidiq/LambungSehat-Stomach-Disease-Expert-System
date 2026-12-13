import mongoose from "mongoose";

const ImageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
    },
    label: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const BlogSchema = new mongoose.Schema(
  {
    judul: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    deskripsi: {
      type: String,
      default: "",
    },

    thumbnail: {
      type: String,
      default: "",
    },

    kategori: {
      type: String,
      default: "Pengobatan",
    },

    konten: {
      type: String,
      required: true,
    },

    images: {
      type: [ImageSchema],
      default: [],
    },

    author: {
      type: String,
      default: "Admin",
    },

    tags: {
      type: [String],
      default: [],
    },

    views: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["draft", "publish"],
      default: "publish",
    },

    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Blog", BlogSchema);