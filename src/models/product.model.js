const productController = require('../controllers/product.controller');

exports.getFilteredProductsPaginated = async (req, res) => {
    try {
        productController.getAllFilteredProducts(req, res);
    } catch (error) {
        
    }
}