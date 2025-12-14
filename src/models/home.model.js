const { pool } = require("../config/db.config");
const queries = require("../queries/home.query.js");
const {
  getCurrentDateTime,
  executeDbQuery,
} = require("../config/deafult.config.js");
const slugify = require("slugify");
const { token } = require("morgan");

async function fetchCatImages(categoryId) {
  try {
    const [user] = await executeDbQuery(queries.findCatImages, [categoryId]);
    return user;
  } catch (error) {
    throw error;
  }
}

module.exports = {
    fetchCatImages
}
