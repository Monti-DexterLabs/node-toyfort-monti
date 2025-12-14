const model = require("../models/cart.model.js");
const { getSettings } = require("../config/deafult.config.js");

exports.cart = async (req, res) => {
  try {
    console.log(res);return
    
    const cartItems = await model.getSessCartItems(req.session.mds_shopping_cart);
    return cartItems;
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};
