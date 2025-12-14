const findUser = `SELECT * FROM users u WHERE email = ?`

const getUsersCount = `SELECT COUNT(id) FROM users`
const findUserBySlug = `SELECT * FROM users WHERE slug = ?`

const getGeneralSettings = `SELECT * FROM general_settings`

const getSettings = `SELECT * FROM settings WHERE lang_id = 1`

const createUser = `
  INSERT INTO users 
  (username, slug, email, email_status, token, password, role_id, user_type, banned, first_name, last_name, phone_number, last_seen, pan_number) 
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`

const updatePassword = `UPDATE users SET password = ? WHERE id = ?`;
const getLatestUsers = `SELECT * FROM users ORDER BY id DESC LIMIT ?`;

const getLanguages = `SELECT * FROM languages WHERE status = 1`

const getWishlistCount = `SELECT COUNT(id) AS wishlist_count FROM wishlist WHERE user_id = ?`

const getAuthUser = `SELECT u.*, role_name, permissions, is_super_admin, is_admin, is_vendor, is_member FROM users u 
                    INNER JOIN roles_permissions rp ON u.role_id = rp.id
                    WHERE  u.id = ?`

module.exports = {
    findUser,
    findUserBySlug,
    getGeneralSettings,
    createUser,
    updatePassword,
    getSettings,
    getUsersCount,
    getLatestUsers,
    getLanguages,
    getWishlistCount,
    getAuthUser
}