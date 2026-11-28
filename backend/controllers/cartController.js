import userModel from "../models/userModel.js";

// add products to user cart
const addToCart = async (req, res) => {
  try {
    const { userId, itemId, size } = req.body;
    if (!itemId || typeof size !== "string" || !size.trim()) {
      return res.status(400).json({ success: false, message: "Product and size are required" });
    }
    const userData = await userModel.findById(userId);
    if (!userData) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    const cartData = { ...(userData.cartData || {}) };
    const productCart = { ...(cartData[itemId] || {}) };
    productCart[size] = (Number(productCart[size]) || 0) + 1;
    cartData[itemId] = productCart;
    await userModel.updateOne({ _id: userId }, { $set: { cartData } });
    res.json({ success: true, message: "Product added to cart" });
  } catch (error) {
    console.error("Add to Cart Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error (add item to cart): " + error.message,
    });
  }
};

// update quantity of products in user cart

const updateCart = async (req, res) => {
  try {
    const { userId, size, itemId, quantity } = req.body;
    if (!itemId || typeof size !== "string" || !size.trim() || !Number.isFinite(Number(quantity)) || Number(quantity) < 0) {
      return res.status(400).json({ success: false, message: "Product, size, and a valid quantity are required" });
    }
    const userData = await userModel.findById(userId);
    if (!userData) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    const cartData = { ...(userData.cartData || {}) };
    cartData[itemId] = { ...(cartData[itemId] || {}), [size]: Number(quantity) };
    await userModel.updateOne({ _id: userId }, { $set: { cartData } });
    res.json({ success: true, message: "Cart Updated" });
  } catch (error) {
    console.error("Update Cart Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error (update cart): " + error.message,
    });
  }
};

// get user cart data

const getUserCart = async (req, res) => {
  try {
    const { userId } = req.body;
    const userData = await userModel.findById(userId);
    if (!userData) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    const cartData = userData.cartData || {};
    res.json({ success: true, cartData });
  } catch (error) {
    console.error("Get Cart Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error (get cart): " + error.message,
    });
  }
};

export { addToCart, updateCart, getUserCart };
