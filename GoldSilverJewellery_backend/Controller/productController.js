import ProductRepository from "../repositories/ProductRepository.js";
import { uploadToCloudinary, deleteManyFromCloudinary } from "../utils/cloudinaryHelper.js";
import { parseBoolean, parseArrayField } from "../utils/requestHelper.js";
import asyncHandler from "../middleware/asyncHandler.js";

const buildProductFields = (body) => ({
  collectionId: body.collectionId,
  categoryId: body.categoryId,
  subCategoryId: body.subCategoryId || null,
  name: body.name,
  label: body.label || "",
  productCode: body.productCode || "",
  weight: body.weight || "",
  price: body.price,
  isVisible: parseBoolean(body.isVisible, true),
  isFeatured: parseBoolean(body.isFeatured, false),
  isBestseller: parseBoolean(body.isBestseller, false),
});

const uploadProductImages = async (files) => {
  if (!files || files.length === 0) return [];
  const uploads = await Promise.all(
    files.map((f) => uploadToCloudinary(f.buffer, "products"))
  );
  return uploads.map((r) => r.secure_url);
};

// GET all — storefront / public
export const getAllProducts = asyncHandler(async (req, res) => {
  const filter = { isVisible: true };
  if (req.query.collection) filter.collectionId = req.query.collection;
  if (req.query.category) filter.categoryId = req.query.category;
  if (req.query.featured === "true") filter.isFeatured = true;

  const data = await ProductRepository.getFilteredProducts(filter, [
    { path: "collectionId", select: "name" },
    { path: "categoryId", select: "name label" },
  ]);

  res.json({ success: true, data });
});

// GET all — admin, filter by collection or category via query params
export const getAllProductsAdmin = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.collection) filter.collectionId = req.query.collection;
  if (req.query.category) filter.categoryId = req.query.category;

  const data = await ProductRepository.getFilteredProducts(filter, [
    { path: "collectionId", select: "name" },
    { path: "categoryId", select: "name label" },
  ]);

  res.json({ success: true, data });
});

// GET by category — admin
export const getProductsByCategoryAdmin = asyncHandler(async (req, res) => {
  const data = await ProductRepository.find(
    { categoryId: req.params.categoryId },
    null,
    {
      populate: { path: "subCategoryId", select: "name" },
      sort: { createdAt: -1 },
    }
  );
  res.json({ success: true, data });
});

// GET by subCategory — admin
export const getProductsBySubCategoryAdmin = asyncHandler(async (req, res) => {
  const data = await ProductRepository.find(
    { subCategoryId: req.params.subCategoryId },
    null,
    { sort: { createdAt: -1 } }
  );
  res.json({ success: true, data });
});

// GET by category — storefront (visible only)
export const getProductsByCategory = asyncHandler(async (req, res) => {
  const data = await ProductRepository.find(
    { categoryId: req.params.categoryId, isVisible: true },
    null,
    { sort: { createdAt: -1 } }
  );
  res.json({ success: true, data });
});

// GET by subCategory — storefront
export const getProductsBySubCategory = asyncHandler(async (req, res) => {
  const data = await ProductRepository.find(
    { subCategoryId: req.params.subCategoryId, isVisible: true },
    null,
    { sort: { createdAt: -1 } }
  );
  res.json({ success: true, data });
});

// GET single
export const getProductById = asyncHandler(async (req, res) => {
  const product = await ProductRepository.findById(req.params.id, null, {
    populate: [
      { path: "collectionId", select: "name" },
      { path: "categoryId", select: "name label" },
      { path: "subCategoryId", select: "name label" },
    ],
  });
  if (!product) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }
  res.json({ success: true, data: product });
});

// CREATE — accepts up to 5 images via req.files
export const createProduct = asyncHandler(async (req, res) => {
  const images = await uploadProductImages(req.files);
  const product = await ProductRepository.create({
    ...buildProductFields(req.body),
    images,
  });

  res.status(201).json({ success: true, data: product });
});

// UPDATE — can add new images or remove existing ones
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await ProductRepository.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }

  const kept = req.body.keepImages !== undefined
    ? parseArrayField(req.body.keepImages, product.images)
    : product.images;
  const keptSet = new Set(kept);
  const removed = product.images.filter((url) => !keptSet.has(url));

  const [, newImages] = await Promise.all([
    deleteManyFromCloudinary(removed),
    uploadProductImages(req.files),
  ]);

  const images = [...kept, ...newImages].slice(0, 5);

  const updated = await ProductRepository.findByIdAndUpdate(req.params.id, {
    ...buildProductFields(req.body),
    images,
  });

  res.json({ success: true, data: updated });
});

// TOGGLE visibility
export const toggleProductVisibility = asyncHandler(async (req, res) => {
  const product = await ProductRepository.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }

  product.isVisible = !product.isVisible;
  await product.save();
  res.json({ success: true, data: product });
});

// DELETE
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await ProductRepository.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }

  await Promise.all([
    deleteManyFromCloudinary(product.images),
    ProductRepository.deleteOne({ _id: req.params.id }),
  ]);

  res.json({ success: true, message: "Product deleted successfully" });
});