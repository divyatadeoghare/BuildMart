import Product from "../models/Product.js";

export const createProduct = async (req, res) => {
  try {
    const { name, description, category, price, stock = 0, images = [] } = req.body;
    const product = await Product.create({
      name,
      description,
      category,
      price,
      stock,
      images,
      seller: req.user._id,
      status: "pending",
    });
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: "Unable to create product", error: err.message });
  }
};

export const listProducts = async (req, res) => {
  try {
    const requester = req.user;
    const isPrivileged = requester && (requester.role === "admin" || requester.role === "seller");
    const filter = {};
    const { q, category, mine } = req.query;

    if (!isPrivileged) {
      filter.status = "approved";
    }

    if (requester && mine === "true") {
      filter.seller = requester._id;
    }

    if (category) filter.category = category;
    if (q) filter.name = { $regex: q, $options: "i" };

    const products = await Product.find(filter).populate("seller", "name company");
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Unable to fetch products", error: err.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    const isOwner = product.seller.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized to update this product" });
    }

    const updates = req.body;
    Object.assign(product, updates);
    if (!isAdmin) {
      product.status = "pending"; // re-approval needed after seller edits
    }
    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: "Unable to update product", error: err.message });
  }
};

export const approveProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    product.status = "approved";
    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: "Unable to approve product", error: err.message });
  }
};
