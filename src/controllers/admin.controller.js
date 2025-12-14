const orderModel = require("../models/orderAdmin.model");
const productModel = require("../models/productAdmin.model");
const blogModel = require("../models/blog.model");
const authModel = require("../models/auth.model");
const commonModel = require("../models/common.model");

exports.index = async (req, res) => {
  try {
    const title = "Admin Panel";
    const [
      orderCount,
      productCount,
      pendingProductCount,
      blogPostsCount,
      membersCount,
      latestOrders,
      latestPendingProducts,
      latestProducts,
      latestReviews,
      latestComments,
      latestMembers,
      latestTransactions,
      latestPromotedTransactions
    ] = await Promise.all([
      orderModel.getAllOrdersCount(),
      productModel.getProductsCount(),
      productModel.getPendingProductsCount(),
      blogModel.getAllPostsCount(),
      authModel.getUsersCount(),
      orderModel.getOrdersLimited(15),
      productModel.getLatestPendingProducts(15),
      productModel.getLatestProducts(15),
      commonModel.getLatestReviews(15),
      commonModel.getLatestComments(15),
      authModel.getLatestUsers(6),
      orderModel.getTransactionsLimited(15),
      orderModel.getPromotedTransactionsLimited(15)
    ]);

    res.status(200).json({
      success: true,
      data: {
        title,
        orderCount,
        productCount,
        pendingProductCount,
        blogPostsCount,
        membersCount,
        latestOrders,
        latestPendingProducts,
        latestProducts,
        latestReviews,
        latestComments,
        latestMembers,
        latestTransactions,
        latestPromotedTransactions
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};
