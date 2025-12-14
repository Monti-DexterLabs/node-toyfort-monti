const slider = `SELECT * FROM slider WHERE lang_id = ? ORDER BY item_order`;
const getLatestReviews = `SELECT r.*, u.username as user_username FROM reviews r INNER JOIN users u ON r.user_id = u.id ORDER BY r.created_at DESC LIMIT ?`;
const getLatestComments = `SELECT * FROM reviews ORDER BY created_at DESC LIMIT ?`;

module.exports = {
    slider,
    getLatestReviews,
    getLatestComments
}