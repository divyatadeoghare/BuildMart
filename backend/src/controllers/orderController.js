import Order from "../models/Order.js";
import Product from "../models/Product.js";

export const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "No items provided" });
    }

    const productIds = items.map((i) => i.productId);
    const products = await Product.find({ _id: { $in: productIds }, status: "approved" });
    if (products.length !== productIds.length) {
      return res.status(400).json({ message: "One or more products are unavailable" });
    }

    const orderItems = [];
    let total = 0;

    for (const item of items) {
      const product = products.find((p) => p._id.toString() === item.productId);
      if (!product) continue;
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
      }
      product.stock -= item.quantity;
      await product.save();
      orderItems.push({ product: product._id, quantity: item.quantity, price: product.price });
      total += product.price * item.quantity;
    }

    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      total,
      shippingAddress,
      paymentStatus: "paid", // assumes online payment step succeeded upstream
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: "Unable to create order", error: err.message });
  }
};

export const listOrders = async (req, res) => {
  try {
    const role = req.user.role;
    let orders;

    if (role === "admin") {
      orders = await Order.find()
        .populate("customer", "name email")
        .populate("items.product", "name seller");
    } else if (role === "seller") {
      const myProducts = await Product.find({ seller: req.user._id });
      const myProductIds = myProducts.map((p) => p._id);
      orders = await Order.find({ "items.product": { $in: myProductIds } })
        .populate("customer", "name email")
        .populate("items.product", "name seller");
    } else {
      orders = await Order.find({ customer: req.user._id }).populate("items.product", "name");
    }

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Unable to fetch orders", error: err.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("items.product", "seller");
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const { fulfillmentStatus, paymentStatus } = req.body;
    const isAdmin = req.user.role === "admin";
    const isSeller =
      req.user.role === "seller" &&
      order.items.some((i) => i.product.seller?.toString() === req.user._id.toString());

    if (!isAdmin && !isSeller) {
      return res.status(403).json({ message: "Not allowed to update this order" });
    }

    if (fulfillmentStatus) order.fulfillmentStatus = fulfillmentStatus;
    if (paymentStatus && isAdmin) order.paymentStatus = paymentStatus;

    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Unable to update order", error: err.message });
  }
};
