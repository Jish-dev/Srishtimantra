
import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import Product from "../models/product.js";
import cloudinary from "../config/cloudinary.js";

// ========================================
// SLUG HELPERS
// ========================================

function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function createUniqueSlug(
  name: string,
  excludeId?: mongoose.Types.ObjectId
): Promise<string> {
  const baseSlug = slugify(name) || "product";

  let slug = baseSlug;
  let count = 1;

  while (
    await Product.exists({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
  ) {
    slug = `${baseSlug}-${count}`;
    count++;
  }

  return slug;
}

// ========================================
// DUPLICATE ERROR HANDLER
// ========================================

function isDuplicateKeyError(
  error: unknown
): error is {
  code: number;
  keyPattern?: Record<string, unknown>;
} {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

// ========================================
// PRODUCT VALIDATION
// ========================================

function validateProduct(body: unknown): string | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "A product object is required";
  }

  const data = body as Record<string, unknown>;

  if (typeof data.name !== "string" || !data.name.trim()) {
    return "Product name is required";
  }

  if (
    data.price === undefined ||
    data.price === null ||
    data.price === "" ||
    !Number.isFinite(Number(data.price)) ||
    Number(data.price) < 0
  ) {
    return "A valid non-negative price is required";
  }

  if (
    data.stock !== undefined &&
    (!Number.isInteger(Number(data.stock)) ||
      Number(data.stock) < 0)
  ) {
    return "Stock must be a non-negative whole number";
  }

  if (
    data.images !== undefined &&
    (!Array.isArray(data.images) ||
      !data.images.every(
        (image) =>
          typeof image === "string" && image.trim().length > 0
      ))
  ) {
    return "Images must be an array of non-empty strings";
  }

  if (
    data.compareAtPrice !== undefined &&
    data.compareAtPrice !== null &&
    data.compareAtPrice !== "" &&
    (!Number.isFinite(Number(data.compareAtPrice)) ||
      Number(data.compareAtPrice) < 0)
  ) {
    return "Compare-at price must be a valid non-negative number";
  }

  return null;
}

// ========================================
// PRODUCT DATA
// ========================================

function productData(body: Record<string, unknown>) {
  const data: Record<string, unknown> = {
    name: String(body.name).trim(),
    description:
      typeof body.description === "string"
        ? body.description
        : "",
    price: Number(body.price),
    category:
      typeof body.category === "string" && body.category.trim()
        ? body.category.trim()
        : "Uncategorized",
    productCollection:
      typeof body.productCollection === "string"
        ? body.productCollection.trim()
        : "",
    stock: body.stock === undefined ? 0 : Number(body.stock),
    featured: body.featured === true,
    active: body.active !== false,
  };

  if (Array.isArray(body.images)) {
    data.images = body.images.map((image) =>
      (image as string).trim()
    );
  }

  if (
    body.compareAtPrice === undefined ||
    body.compareAtPrice === null ||
    body.compareAtPrice === ""
  ) {
    data.compareAtPrice = undefined;
  } else {
    data.compareAtPrice = Number(body.compareAtPrice);
  }

  if (typeof body.productCode === "string") {
    data.productCode = body.productCode.trim();
  }

  if (typeof body.sku === "string") {
    data.sku = body.sku.trim();
  }

  return data;
}

// ========================================
// CLOUDINARY UPLOAD SIGNATURE
// POST /api/products/upload-signature
// ========================================

export async function getUploadSignature(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      res.status(500).json({
        success: false,
        message: "Cloudinary environment variables are not configured",
      });
      return;
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "srishtimantra/products";

    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder },
      apiSecret
    );

    res.status(200).json({
      success: true,
      timestamp,
      signature,
      folder,
      cloudName,
      apiKey,
    });
  } catch (error) {
    console.error("Cloudinary signature error:", error);
    next(error);
  }
}

// ========================================
// GET ALL PRODUCTS
// GET /api/products
// ========================================

export async function getProducts(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);

    const limit = Math.min(
      100,
      Math.max(1, Number(req.query.limit) || 20)
    );

    const filter: Record<string, unknown> = {
      active: true,
    };

    if (typeof req.query.category === "string") {
      filter.category = req.query.category;
    }

    if (typeof req.query.productCollection === "string") {
      filter.productCollection = req.query.productCollection;
    }

    if (req.query.featured === "true") {
      filter.featured = true;
    }

    if (
      typeof req.query.search === "string" &&
      req.query.search.trim()
    ) {
      filter.$text = {
        $search: req.query.search.trim(),
      };
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

// ========================================
// GET PRODUCT BY ID OR SLUG
// GET /api/products/:id
// ========================================

export async function getProductById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    const product = mongoose.isValidObjectId(id)
      ? await Product.findOne({
          _id: id,
          active: true,
        }).lean()
      : await Product.findOne({
          slug: id,
          active: true,
        }).lean();

    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
}

// ========================================
// CREATE PRODUCT
// POST /api/products
// ========================================

export async function createProduct(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const errorMessage = validateProduct(req.body);

    if (errorMessage) {
      res.status(400).json({
        success: false,
        message: errorMessage,
      });
      return;
    }

    const data = productData(
      req.body as Record<string, unknown>
    );

    // Generate a unique slug.
    data.slug = await createUniqueSlug(
      String(req.body.name)
    );

    const product = await Product.create(data);

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      res.status(409).json({
        success: false,
        message: "A product with this slug already exists. Please try again.",
        field: Object.keys(error.keyPattern || {})[0] || "slug",
      });
      return;
    }

    console.error("Create product error:", error);
    next(error);
  }
}

// ========================================
// UPDATE PRODUCT
// PUT /api/products/:id
// ========================================

export async function updateProduct(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
      return;
    }

    const errorMessage = validateProduct(req.body);

    if (errorMessage) {
      res.status(400).json({
        success: false,
        message: errorMessage,
      });
      return;
    }

    const existingProduct = await Product.findById(
      req.params.id
    );

    if (!existingProduct) {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });
      return;
    }

    const updates = productData(
      req.body as Record<string, unknown>
    );

    // Generate a new slug only if the name changes.
    const newName = String(req.body.name).trim();

    if (newName === existingProduct.name) {
      updates.slug = existingProduct.slug;
    } else {
      updates.slug = await createUniqueSlug(
        newName,
        existingProduct._id
      );
    }

    // Preserve existing images if images are omitted.
    if (!Array.isArray(req.body.images)) {
      delete updates.images;
    }

    // Preserve compare-at price if omitted.
    if (
      !Object.prototype.hasOwnProperty.call(
        req.body,
        "compareAtPrice"
      )
    ) {
      delete updates.compareAtPrice;
    }

    existingProduct.set(updates);

    await existingProduct.save();

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: existingProduct,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      res.status(409).json({
        success: false,
        message: "Another product already uses this slug.",
        field: Object.keys(error.keyPattern || {})[0] || "slug",
      });
      return;
    }

    console.error("Update product error:", error);
    next(error);
  }
}

// ========================================
// DELETE PRODUCT
// DELETE /api/products/:id
// ========================================

export async function deleteProduct(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
      return;
    }

    const deletedProduct = await Product.findByIdAndDelete(id);

    if (!deletedProduct) {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Product permanently deleted from MongoDB",
      productId: deletedProduct._id,
    });
  } catch (error) {
    console.error("Delete product error:", error);
    next(error);
  }
}
