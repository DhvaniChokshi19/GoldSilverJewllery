import SubCategoryRepository from "../repositories/SubCategoryRepository.js";
import ProductRepository from "../repositories/ProductRepository.js";
import { uploadToCloudinary, deleteFromCloudinary, deleteManyFromCloudinary } from "../utils/cloudinaryHelper.js";
import { parseBoolean } from "../utils/requestHelper.js";
import asyncHandler from "../middleware/asyncHandler.js";

// GET all for a category — admin (uses aggregated counts)
export const getSubCategoriesByCategoryAdmin = asyncHandler(async (req, res) => {
  const data = await SubCategoryRepository.getSubCategoriesWithCounts({
    categoryId: req.params.categoryId,
  });
  res.json({ success: true, data });
});

// GET visible for a category — storefront
export const getSubCategoriesByCategory = asyncHandler(async (req, res) => {
  const data = await SubCategoryRepository.find(
    { categoryId: req.params.categoryId, isVisible: true },
    null,
    { sort: { createdAt: 1 }, lean: true }
  );
  res.json({ success: true, data });
});

// CREATE
export const createSubCategory = asyncHandler(async (req, res) => {
  const { collectionId, categoryId, name, label, isVisible } = req.body;

  let imageUrl = "";
  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, "subcategories");
    imageUrl = result.secure_url;
  }

  const sub = await SubCategoryRepository.create({
    collectionId,
    categoryId,
    name,
    label: label || "",
    imageUrl,
    isVisible: parseBoolean(isVisible, true),
  });

  res.status(201).json({ success: true, data: sub });
});

// UPDATE
export const updateSubCategory = asyncHandler(async (req, res) => {
  const sub = await SubCategoryRepository.findById(req.params.id);
  if (!sub) {
    return res.status(404).json({ success: false, message: "SubCategory not found" });
  }

  const { collectionId, categoryId, name, label, isVisible } = req.body;

  let imageUrl = sub.imageUrl;
  if (req.file) {
    await deleteFromCloudinary(sub.imageUrl);
    const result = await uploadToCloudinary(req.file.buffer, "subcategories");
    imageUrl = result.secure_url;
  }

  const updated = await SubCategoryRepository.findByIdAndUpdate(req.params.id, {
    collectionId,
    categoryId,
    name,
    label: label || "",
    imageUrl,
    isVisible: parseBoolean(isVisible, true),
  });

  res.json({ success: true, data: updated });
});

// TOGGLE visibility
export const toggleSubCategoryVisibility = asyncHandler(async (req, res) => {
  const sub = await SubCategoryRepository.findById(req.params.id);
  if (!sub) {
    return res.status(404).json({ success: false, message: "SubCategory not found" });
  }

  sub.isVisible = !sub.isVisible;
  await sub.save();
  res.json({ success: true, data: sub });
});

// DELETE — also deletes products and Cloudinary images under it
export const deleteSubCategory = asyncHandler(async (req, res) => {
  const sub = await SubCategoryRepository.findById(req.params.id);
  if (!sub) {
    return res.status(404).json({ success: false, message: "SubCategory not found" });
  }

  const filter = { subCategoryId: req.params.id };
  const prods = await ProductRepository.find(filter, { images: 1 }, { lean: true });
  const imageUrls = [sub.imageUrl, ...prods.flatMap((p) => p.images || [])];

  await Promise.all([
    deleteManyFromCloudinary(imageUrls),
    ProductRepository.deleteMany(filter),
    SubCategoryRepository.deleteOne({ _id: req.params.id }),
  ]);

  res.json({ success: true, message: "SubCategory and its products deleted successfully" });
});