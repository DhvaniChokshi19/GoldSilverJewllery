import CategoryRepository from "../repositories/CategoryRepository.js";
import SubCategoryRepository from "../repositories/SubCategoryRepository.js";
import ProductRepository from "../repositories/ProductRepository.js";
import { uploadToCloudinary, deleteFromCloudinary, deleteManyFromCloudinary } from "../utils/cloudinaryHelper.js";
import { parseBoolean } from "../utils/requestHelper.js";
import asyncHandler from "../middleware/asyncHandler.js";

// GET all for a collection — admin (uses aggregated counts)
export const getCategoriesByCollectionAdmin = asyncHandler(async (req, res) => {
  const data = await CategoryRepository.getCategoriesWithCounts({
    collectionId: req.params.collectionId,
  });
  res.json({ success: true, data });
});

// GET visible for a collection — storefront (uses aggregated counts)
export const getCategoriesByCollection = asyncHandler(async (req, res) => {
  const data = await CategoryRepository.getCategoriesWithCounts({
    collectionId: req.params.collectionId,
    isVisible: true,
  });
  res.json({ success: true, data });
});

// GET all visible categories — storefront
export const getAllCategories = asyncHandler(async (req, res) => {
  const data = await CategoryRepository.find(
    { isVisible: true },
    null,
    { populate: { path: "collectionId", select: "name" }, sort: { order: 1, name: 1 }, lean: true }
  );
  res.json({ success: true, data });
});

// CREATE
export const createCategory = asyncHandler(async (req, res) => {
  const { name, label, isVisible, order, collectionId } = req.body;

  let imageUrl = "";
  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, "categories");
    imageUrl = result.secure_url;
  }

  const cat = await CategoryRepository.create({
    collectionId,
    name,
    label,
    imageUrl,
    isVisible: parseBoolean(isVisible, true),
    order: Number(order) || 0,
  });

  res.status(201).json({ success: true, data: cat });
});

// UPDATE
export const updateCategory = asyncHandler(async (req, res) => {
  const cat = await CategoryRepository.findById(req.params.id);
  if (!cat) {
    return res.status(404).json({ success: false, message: "Category not found" });
  }

  const { name, label, isVisible, order, collectionId } = req.body;

  let imageUrl = cat.imageUrl;
  if (req.file) {
    await deleteFromCloudinary(cat.imageUrl);
    const result = await uploadToCloudinary(req.file.buffer, "categories");
    imageUrl = result.secure_url;
  }

  const updated = await CategoryRepository.findByIdAndUpdate(req.params.id, {
    collectionId,
    name,
    label,
    imageUrl,
    isVisible: parseBoolean(isVisible, true),
    order: Number(order) || 0,
  });

  res.json({ success: true, data: updated });
});

// TOGGLE visibility
export const toggleCategoryVisibility = asyncHandler(async (req, res) => {
  const cat = await CategoryRepository.findById(req.params.id);
  if (!cat) {
    return res.status(404).json({ success: false, message: "Category not found" });
  }

  cat.isVisible = !cat.isVisible;
  await cat.save();
  res.json({ success: true, data: cat });
});

// DELETE — deletes category, subcategory & product images from Cloudinary + all child records
export const deleteCategory = asyncHandler(async (req, res) => {
  const cat = await CategoryRepository.findById(req.params.id);
  if (!cat) {
    return res.status(404).json({ success: false, message: "Category not found" });
  }

  const filter = { categoryId: req.params.id };
  const [subs, prods] = await Promise.all([
    SubCategoryRepository.find(filter, { imageUrl: 1 }, { lean: true }),
    ProductRepository.find(filter, { images: 1 }, { lean: true }),
  ]);

  const imageUrls = [
    cat.imageUrl,
    ...subs.map((s) => s.imageUrl),
    ...prods.flatMap((p) => p.images || []),
  ];

  await Promise.all([
    deleteManyFromCloudinary(imageUrls),
    ProductRepository.deleteMany(filter),
    SubCategoryRepository.deleteMany(filter),
    CategoryRepository.deleteOne({ _id: req.params.id }),
  ]);

  res.json({ success: true, message: "Category and its subcategories & products deleted successfully" });
});
