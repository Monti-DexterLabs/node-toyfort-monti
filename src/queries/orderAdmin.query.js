const getAllOrdersCount = `SELECT COUNT(id) FROM orders`;
const getOrdersLimited = 'SELECT * FROM orders ORDER BY id DESC LIMIT ?';
const getTransactionsLimited = `SELECT * FROM transactions ORDER BY created_at DESC LIMIT ?`;
const getPromotedTransactionsLimited = `SELECT * FROM promoted_transactions ORDER BY created_at DESC LIMIT ?`;

module.exports = {
    getAllOrdersCount,
    getOrdersLimited,
    getTransactionsLimited,
    getPromotedTransactionsLimited
}