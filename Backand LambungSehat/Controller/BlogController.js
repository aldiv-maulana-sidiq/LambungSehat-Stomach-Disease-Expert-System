import Blog from "../Models/BlogModels.js";
import slugify from "slugify";
import fs from "fs";

/* =========================================================
   CREATE BLOG
========================================================= */
export const createBlog = async (req, res) => {
  try {
    const { judul, deskripsi, kategori, konten, tags, imageLabels } = req.body;

    if (!judul || !konten) {
      return res.status(400).json({
        success: false,
        message: "Judul dan konten wajib diisi",
      });
    }

    const slug = slugify(judul, { lower: true, strict: true });

    /* ================= THUMBNAIL ================= */
    let thumbnail = "";
    if (req.files?.thumbnail?.[0]) {
      thumbnail = req.files.thumbnail[0].filename;
    }

    /* ================= TAGS ================= */
    let parsedTags = [];
    try {
      parsedTags = tags ? JSON.parse(tags) : [];
      if (!Array.isArray(parsedTags)) parsedTags = [];
    } catch {
      parsedTags = [];
    }

    /* ================= LABEL IMAGES ================= */
    let labels = [];
    try {
      labels = imageLabels ? JSON.parse(imageLabels) : [];
    } catch {
      labels = [];
    }

    /* ================= MULTI IMAGES ================= */
    let images = [];

    if (req.files?.images?.length > 0) {
      images = req.files.images.map((file, i) => ({
        url: file.filename,
        label: labels[i] || "",
      }));
    }

    const blog = new Blog({
      judul,
      slug,
      deskripsi: deskripsi || "",
      kategori: kategori || "Pengobatan",
      konten,
      thumbnail,
      images,
      tags: parsedTags,
    });

    await blog.save();

    res.status(201).json({
      success: true,
      message: "Blog berhasil dibuat",
      data: blog,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/* =========================================================
   GET ALL
========================================================= */
export const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      data: blogs,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================================================
   GET BY SLUG
========================================================= */
export const getBlogBySlug = async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug });

    if (!blog) {
      return res.status(404).json({ message: "Not found" });
    }

    blog.views += 1;
    await blog.save();

    res.json({ success: true, data: blog });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================================================
   GET BY ID
========================================================= */
export const getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: "Not found" });
    }

    blog.views += 1;
    await blog.save();

    res.json({ success: true, data: blog });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================================================
   UPDATE BLOG
========================================================= */
export const updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "Not found" });

    const { judul, deskripsi, kategori, konten, tags, imageLabels } = req.body;

    if (judul) {
      blog.slug = slugify(judul, { lower: true, strict: true });
      blog.judul = judul;
    }

    blog.deskripsi = deskripsi || blog.deskripsi;
    blog.kategori = kategori || blog.kategori;
    blog.konten = konten || blog.konten;

    /* THUMBNAIL */
    if (req.files?.thumbnail?.[0]) {
      if (blog.thumbnail) {
        const old = `uploads/Blog/${blog.thumbnail}`;
        if (fs.existsSync(old)) fs.unlinkSync(old);
      }
      blog.thumbnail = req.files.thumbnail[0].filename;
    }

    /* TAGS */
    try {
      blog.tags = tags ? JSON.parse(tags) : blog.tags;
    } catch {
      blog.tags = blog.tags;
    }

    /* IMAGES */
    if (req.files?.images?.length > 0) {
      if (blog.images?.length) {
        blog.images.forEach((img) => {
          const old = `uploads/Blog/${img.url}`;
          if (fs.existsSync(old)) fs.unlinkSync(old);
        });
      }

      let labels = [];
      try {
        labels = imageLabels ? JSON.parse(imageLabels) : [];
      } catch {
        labels = [];
      }

      blog.images = req.files.images.map((file, i) => ({
        url: file.filename,
        label: labels[i] || "",
      }));
    }

    await blog.save();

    res.json({
      success: true,
      message: "Updated",
      data: blog,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================================================
   DELETE BLOG
========================================================= */
export const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: "Not found" });

    if (blog.thumbnail) {
      const t = `uploads/Blog/${blog.thumbnail}`;
      if (fs.existsSync(t)) fs.unlinkSync(t);
    }

    blog.images.forEach((img) => {
      const p = `uploads/Blog/${img.url}`;
      if (fs.existsSync(p)) fs.unlinkSync(p);
    });

    await Blog.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =========================================================
   SEARCH BLOG
========================================================= */
export const searchBlog = async (req, res) => {
  try {
    const q = req.query.q || "";

    const blogs = await Blog.find({
      $or: [
        { judul: { $regex: q, $options: "i" } },
        { kategori: { $regex: q, $options: "i" } },
        { tags: { $in: [q] } },
      ],
    });

    res.json({ success: true, data: blogs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getFeaturedBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({
      featured: true,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: blogs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};