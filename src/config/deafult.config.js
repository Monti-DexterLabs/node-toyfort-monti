const { pool } = require('./db.config.js');
const queries = require('../queries/auth.query.js');

function getCurrentDateTime() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0'); // months are 0-indexed
  const day = String(now.getDate()).padStart(2, '0');

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function ensureDirExists(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

async function executeDbQuery(query, params = []) {
  let connection;
  try {
    connection = await pool.getConnection();
    const [results] = await connection.query(query, params);
    return results;
  } catch (error) {
    console.error("Database Query Error:", {
      code: error.code,
      message: error.message,
      query: query,
      params: params
    });
    throw error;
  } finally {
    if (connection) connection.release();
  }
}

async function beginTransaction() {
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    return connection;
  } catch (error) {
    console.error("Begin Transaction Error:", {
      code: error.code,
      message: error.message
    });
    throw error;
  }
}

async function commitTransaction(connection) {
  try {
    await connection.commitTransaction();
    return;
  } catch (error) {
    console.error("Commit Transaction Error:", {
      code: error.code,
      message: error.message
    });
    throw error;
  } finally {
    if (connection) connection.release();
  }
}
async function rollbackTransaction(connection) {
  try {
    await connection.rollbackTransaction();
    return;
  } catch (error) {
    console.error("Rollback Transaction Error:", {
      code: error.code,
      message: error.message
    });
    throw error;
  } finally {
    if (connection) connection.release();
  }
}

async function getGeneralSettings() {
  const [settings] = await executeDbQuery(queries.getGeneralSettings);
  return settings;
}

async function getSettings() {
  const [setting] = await executeDbQuery(queries.getSettings);
  return [setting];
}

async function getLanguages() {
  const language = await executeDbQuery(queries.getLanguages);
  return language;
}

async function removeSpecialCharacters(str, removeQuotes = false) {
  if (typeof str !== 'string') return '';
  str = removeForbiddenCharacters(str);
  str = str.replace(/[#\!\(\)]/g, '');
  if (removeQuotes) {
    str = clrQuotes(str);
  }
  return str;
}

async function removeForbiddenCharacters(str) {
  if (typeof str !== 'string') return '';
  str = str.trim();
  return str.replace(/[;"$%*\/'<>=?\[\]\\^`{}|~+"]/g, '');
}

async function clrQuotes(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/['"]/g, '');
}

async function clrNum(num) {
  if (num === undefined || num === null) return 0;
  let str = String(num).trim();
  str = str.replace(/[<>'"]/g, '');
  const intVal = parseInt(str, 10);
  return isNaN(intVal) ? 0 : intVal;
}

async function getUserProductWishlistCount(userId) {
  try {
    const wishlistCount = executeDbQuery(queries.getWishlistCount, [userId]);
    return wishlistCount;
  } catch (error) {
    console.error("Error fetching wishlist count:", error);
    return 0;
  }
}

const authUser = async (req) => {
  try {
    const user = req.session.user;
    if (!user) {
      return "User Not Authenticated" 
    }
    const authUser = await executeDbQuery(queries.getAuthUser, [user.mds_ses_id]);
    return authUser;
  } catch (error) {
    console.error("Error fetching authenticated user:", error);
    throw error;
  }
}

const authCheck = async (req) => {
  try {
    const authenticatedUser = await authUser(req);
    if (authenticatedUser) {
      return authenticatedUser;
    } else {
      return false;
    }
  } catch (error) {
    console.error("Error checking authentication:", error);
    throw error;
  }
}

const getProductFilterIdByKey = (customFilters, key) => {
  if (Array.isArray(customFilters) && customFilters.length > 0) {
    for (const item of customFilters) {
      if (item.product_filter_key === key) {
        return item.id;
      }
    }
  }
  return false;
}

module.exports = {
  getCurrentDateTime,
  ensureDirExists,
  executeDbQuery,
  beginTransaction,
  commitTransaction,
  rollbackTransaction,
  getGeneralSettings,
  getSettings,
  getLanguages,
  clrNum,
  removeSpecialCharacters,
  getUserProductWishlistCount,
  authUser,
  authCheck,
  getProductFilterIdByKey
};