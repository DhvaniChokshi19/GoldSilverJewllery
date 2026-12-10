import { cloudinary } from "../config/cloudinary.js";

/**
 * Upload buffer to Cloudinary in specified folder
 * @param {Buffer} buffer - File buffer
 * @param {string} folder - Target Cloudinary folder
 * @returns {Promise<object>} Upload result object
 */
export const uploadToCloudinary = (buffer, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder },
      (err, result) => {
        if (err) reject(err);
        else resolve(result);
      }
    );
    stream.end(buffer);
  });

/**
 * Extract Cloudinary public ID from a Cloudinary asset URL.
 * Supports URLs with or without version segments (e.g. /upload/v123/folder/file.jpg).
 * @param {string} url - Secure URL of Cloudinary asset
 * @returns {string|null} Public ID or null if not parseable
 */
const extractPublicId = (url) => {
  if (!url || typeof url !== "string") return null;
  const uploadMarker = "/upload/";
  const uploadIdx = url.indexOf(uploadMarker);
  if (uploadIdx !== -1) {
    const afterUpload = url.slice(uploadIdx + uploadMarker.length).replace(/^v\d+\//, "");
    const dotIdx = afterUpload.lastIndexOf(".");
    return dotIdx !== -1 ? afterUpload.slice(0, dotIdx) : afterUpload;
  }
  const parts = url.split("/");
  if (parts.length < 2) return null;
  const file = parts[parts.length - 1].split(".")[0];
  const folder = parts[parts.length - 2];
  return folder && file ? `${folder}/${file}` : null;
};

/**
 * Delete image from Cloudinary by its URL
 * @param {string} url - Secure URL of Cloudinary asset
 */
export const deleteFromCloudinary = async (url) => {
  const publicId = extractPublicId(url);
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error("Cloudinary delete error:", err.message);
  }
};

/**
 * Delete multiple images from Cloudinary in parallel, ignoring empty values.
 * @param {string[]} urls - Array of Cloudinary URLs
 */
export const deleteManyFromCloudinary = async (urls = []) => {
  const validUrls = urls.filter(Boolean);
  if (validUrls.length === 0) return;
  await Promise.all(validUrls.map(deleteFromCloudinary));
};
