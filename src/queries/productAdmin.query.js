const getProductsCount = `SELECT count(id) FROM products WHERE status = 1 AND is_draft = 0 AND is_deleted = 0 ORDER BY created_at DESC`;
const getPendingProductsCount = `SELECT count(id) FROM products WHERE status != 1 AND is_draft = 0 AND is_deleted = 0 ORDER BY created_at DESC`;
const getLatestPendingProducts = `SELECT * FROM products WHERE status != 1 AND is_draft = 0 AND is_deleted = 0 ORDER BY created_at DESC LIMIT ?`;
const getLatestProducts = `SELECT * FROM products WHERE status = 1 AND is_draft = 0 AND is_deleted = 0 ORDER BY created_at DESC LIMIT ?`;

module.exports = {
    getProductsCount,
    getPendingProductsCount,
    getLatestPendingProducts,
    getLatestProducts
}