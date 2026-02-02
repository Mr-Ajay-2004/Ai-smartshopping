const Product = require("../models/Product");

/**
 * GET ALL PRODUCTS
 * Supports:
 * - search
 * - filter (price, size, color, brand)
 * - pagination (page, limit)
 */
exports.getProducts = async (req, res) => {
  try {
    const {
      search,
      price,
      size,
      color,
      brand,
      page = 1,
      limit = 8
    } = req.query;

    let query = {};

    // Search by name
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    // Filters
    if (price) {
      query.offerPrice = { $lte: Number(price) };
    }

    if (size) {
      query.sizes = size;
    }

    if (color) {
      query.colors = color;
    }

    if (brand) {
      query.brand = brand;
    }

    const total = await Product.countDocuments(query);

    const products = await Product.find(query)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.json({
      total,
      page: Number(page),
      totalPages: Math.ceil(total / limit),
      products
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching products" });
  }
};

/**
 * GET SINGLE PRODUCT BY ID
 * Used for Product Details page
 */
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product)
      return res.status(404).json({ message: "Product not found" });

    res.json(product);
  } catch (err) {
    res.status(500).json({ message: "Invalid product ID" });
  }
};
