import express from "express";

import {
  createBlog,
  getAllBlogs,
  getBlogBySlug,
  updateBlog,
  deleteBlog,
  getFeaturedBlogs,
  searchBlog,
  getBlogById,
} from "../Controller/BlogController.js";

import { protect } from "../Middleware/AuthMiddleware.js";
import { uploadImage } from "../Middleware/uploadMiddleware.js";

const router = express.Router();

/* ================= UPLOAD CONFIG ================= */
const uploadAdmin = uploadImage("Blog", "blog");

/* ================= PUBLIC ROUTES ================= */

// GET ALL BLOGS
router.get("/getallblog", getAllBlogs);

// SEARCH BLOG
router.get("/searchblog", searchBlog);

// FEATURED BLOG
router.get("/featuredblog", getFeaturedBlogs);

// DETAIL BY SLUG
router.get("/detailblogbyslug/:slug", getBlogBySlug);

// DETAIL BY ID
router.get("/detailblogbyid/:id", getBlogById);

/* ================= ADMIN ROUTES ================= */

// CREATE BLOG
router.post(
  "/addblog",
  protect,
  uploadAdmin.fields([
    { name: "thumbnail", maxCount: 1 },
    { name: "images", maxCount: 20 },
  ]),
  createBlog
);

// UPDATE BLOG
router.put(
  "/updateblog/:id",
  protect,
  uploadAdmin.fields([
    { name: "thumbnail", maxCount: 1 },
    { name: "images", maxCount: 20 },
  ]),
  updateBlog
);

// DELETE BLOG
router.delete(
  "/deleteblog/:id",
  protect,
  deleteBlog
);

export default router;