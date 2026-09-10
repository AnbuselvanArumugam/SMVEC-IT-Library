const multer = require("multer");
const path = require("path");
const { supabase, STORAGE_BUCKET } = require("../config/supabase");

// Use in-memory buffer storage for multer uploads
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  }
  cb(new Error("Only image files (jpeg, jpg, png, webp, gif) are allowed!"));
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB limit
  fileFilter
});

/**
 * Upload buffer to Supabase Storage bucket
 * @param {Object} file - Express multer file object with buffer
 * @returns {Promise<{publicUrl: string, storagePath: string}>}
 */
async function uploadCoverImage(file) {
  if (!file || !file.buffer) return { publicUrl: "", storagePath: "" };
  if (!supabase) throw new Error("Supabase client is not configured");

  const ext = path.extname(file.originalname).toLowerCase() || ".jpg";
  const cleanName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, "");
  const fileName = `covers/${Date.now()}-${cleanName}${ext}`;

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(fileName, file.buffer, {
      contentType: file.mimetype || "image/jpeg",
      upsert: true
    });

  if (error) {
    console.error("Supabase Storage upload error:", error.message);
    throw new Error(`Failed to upload cover image: ${error.message}`);
  }

  const { data: { publicUrl } } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(fileName);

  return {
    publicUrl,
    storagePath: fileName
  };
}

/**
 * Delete cover image from Supabase Storage bucket
 * @param {string} storagePath - Path inside storage bucket
 */
async function deleteCoverImage(storagePath) {
  if (!storagePath || !supabase) return;
  try {
    await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
  } catch (err) {
    console.warn("Storage delete notice:", err.message);
  }
}

module.exports = {
  upload,
  uploadCoverImage,
  deleteCoverImage
};
