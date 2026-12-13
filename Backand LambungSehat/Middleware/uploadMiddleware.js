import multer from "multer";
import fs from "fs";
import path from "path";

/* ================= CUSTOM STORAGE ================= */
export const uploadImage = (
  folderName = "admin",
  prefix = "admin"
) => {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      try {
        const folderPath = `uploads/${folderName}`;

        // buat folder otomatis jika belum ada
        fs.mkdirSync(folderPath, {
          recursive: true,
        });

        cb(null, folderPath);
      } catch (error) {
        cb(error, null);
      }
    },

    filename: (req, file, cb) => {
      try {
        const ext = path.extname(
          file.originalname
        );

        const uniqueName = `${prefix}-${Date.now()}-${Math.round(
          Math.random() * 1e9
        )}${ext}`;

        cb(null, uniqueName);
      } catch (error) {
        cb(error, null);
      }
    },
  });

  /* ================= FILTER ================= */
  const fileFilter = (
    req,
    file,
    cb
  ) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "image/webp",
    ];

    if (
      allowedTypes.includes(
        file.mimetype
      )
    ) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Format file tidak didukung. Hanya JPG, JPEG, PNG, dan WEBP."
        ),
        false
      );
    }
  };

  /* ================= RETURN MULTER INSTANCE ================= */
  return multer({
    storage,
    fileFilter,

    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB
    },
  });
};