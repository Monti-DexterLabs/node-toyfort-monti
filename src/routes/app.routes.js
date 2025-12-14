const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const authController = require('../controllers/auth.controller');
const homeController = require('../controllers/home.controller');
const cartController = require('../controllers/cart.controller');
const adminController = require('../controllers/admin.controller');
const productController = require('../controllers/product.controller');

// Get all users
// router.get('/', userController.getAllUsers);
// Login Route
router.post('/login', authController.loginUser);

// Register Route
router.post('/register', authController.registerUser);
router.post('/reset-password', authController.resetPassword);
router.post('/fetch-category-images', homeController.fetchCatImages);

router.get('/', homeController.index);

// forgot password
router.post('/forgot-password', authController.forgotPassword);

router.post('/anyProducts', homeController.anyProductsByCategory);
router.get('/cart', cartController.cart);




//Admin Panel
router.get('/admin', adminController.index)

router.post('/allFilteredProducts', productController.getAllFilteredProducts);

module.exports = router; 