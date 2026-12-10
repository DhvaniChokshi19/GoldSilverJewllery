import CollectionRepository from "../repositories/CollectionRepository.js";
import CategoryRepository from "../repositories/CategoryRepository.js";
import SubCategoryRepository from "../repositories/SubCategoryRepository.js";
import ProductRepository from "../repositories/ProductRepository.js";
import { deleteManyFromCloudinary } from "../utils/cloudinaryHelper.js";
import { parseBoolean } from "../utils/requestHelper.js";
import { seedProductListItems } from "../seedData.js";
import asyncHandler from "../middleware/asyncHandler.js";

// GET all — admin (includes hidden & aggregated counts)
export const getAllCollectionsAdmin = asyncHandler(async (req, res) => {
  const collections = await CollectionRepository.find({}, null, { sort: { createdAt: 1 }, lean: true });
  if (!collections || collections.length === 0) {
    return res.json({ success: true, data: [] });
  }

  const collectionIds = collections.map((c) => c._id);

  const [catCounts, subCatCounts, productCounts] = await Promise.all([
    CategoryRepository.aggregate([
      { $match: { collectionId: { $in: collectionIds } } },
      { $group: { _id: "$collectionId", count: { $sum: 1 } } },
    ]),
    SubCategoryRepository.aggregate([
      { $match: { collectionId: { $in: collectionIds } } },
      { $group: { _id: "$collectionId", count: { $sum: 1 } } },
    ]),
    ProductRepository.aggregate([
      { $match: { collectionId: { $in: collectionIds } } },
      { $group: { _id: "$collectionId", count: { $sum: 1 } } },
    ]),
  ]);

  const catMap = new Map(catCounts.map((i) => [i._id.toString(), i.count]));
  const subCatMap = new Map(subCatCounts.map((i) => [i._id.toString(), i.count]));
  const productMap = new Map(productCounts.map((i) => [i._id.toString(), i.count]));

  const data = collections.map((col) => ({
    ...col,
    categoryCount: catMap.get(col._id.toString()) || 0,
    subCategoryCount: subCatMap.get(col._id.toString()) || 0,
    productCount: productMap.get(col._id.toString()) || 0,
  }));

  res.json({ success: true, data });
});

// GET all — storefront (visible only)
export const getAllCollections = asyncHandler(async (req, res) => {
  const data = await CollectionRepository.find({ isVisible: true }, null, { sort: { createdAt: 1 } });
  res.json({ success: true, data });
});

// CREATE
export const createCollection = asyncHandler(async (req, res) => {
  const { name, isVisible } = req.body;
  const col = await CollectionRepository.create({
    name,
    isVisible: parseBoolean(isVisible, true),
  });
  res.status(201).json({ success: true, data: col });
});

// UPDATE
export const updateCollection = asyncHandler(async (req, res) => {
  const { name, isVisible } = req.body;
  const col = await CollectionRepository.findByIdAndUpdate(req.params.id, {
    name,
    isVisible: parseBoolean(isVisible, true),
  });
  if (!col) {
    return res.status(404).json({ success: false, message: "Collection not found" });
  }
  res.json({ success: true, data: col });
});

// TOGGLE visibility
export const toggleCollectionVisibility = asyncHandler(async (req, res) => {
  const col = await CollectionRepository.findById(req.params.id);
  if (!col) {
    return res.status(404).json({ success: false, message: "Collection not found" });
  }
  col.isVisible = !col.isVisible;
  await col.save();
  res.json({ success: true, data: col });
});

// DELETE — cascades to subcategories, categories, products, and Cloudinary images
export const deleteCollection = asyncHandler(async (req, res) => {
  const col = await CollectionRepository.findById(req.params.id);
  if (!col) {
    return res.status(404).json({ success: false, message: "Collection not found" });
  }

  const filter = { collectionId: req.params.id };
  const [cats, subs, prods] = await Promise.all([
    CategoryRepository.find(filter, { imageUrl: 1 }, { lean: true }),
    SubCategoryRepository.find(filter, { imageUrl: 1 }, { lean: true }),
    ProductRepository.find(filter, { images: 1 }, { lean: true }),
  ]);

  const imageUrls = [
    ...cats.map((c) => c.imageUrl),
    ...subs.map((s) => s.imageUrl),
    ...prods.flatMap((p) => p.images || []),
  ];

  await Promise.all([
    deleteManyFromCloudinary(imageUrls),
    ProductRepository.deleteMany(filter),
    SubCategoryRepository.deleteMany(filter),
    CategoryRepository.deleteMany(filter),
    CollectionRepository.deleteOne({ _id: req.params.id }),
  ]);

  res.json({ success: true, message: "Collection and all its data deleted successfully" });
});

// SEED product list categories & subcategories
export const seedCollectionsAndCategories = asyncHandler(async (req, res) => {
  const result = await seedProductListItems();
  res.json(result);
});