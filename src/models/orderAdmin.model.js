const { executeDbQuery } = require("../config/deafult.config.js");
const { pool } = require("../config/db.config");
const queries = require("../queries/orderAdmin.query.js");

async function getAllOrdersCount() {
  try {
    const rows = await executeDbQuery(queries.getAllOrdersCount);
    return rows;
  } catch (error) {
    throw error;
  }
}

async function getOrdersLimited(limit) {
  try {
    const rows = await executeDbQuery(queries.getOrdersLimited,[limit]);
    return rows;
  } catch (error) {
    throw error;
  }
}

async function getTransactionsLimited(limit) {
    try {
        const row = await executeDbQuery(queries.getTransactionsLimited,[limit]);
        return row;
    } catch (error) {
        throw error;
    }
}

async function getPromotedTransactionsLimited(limit) {
    try {
        const row = await executeDbQuery(queries.getPromotedTransactionsLimited,[limit]);
    } catch (error) {
        throw error
    }
}


module.exports = {
  getAllOrdersCount,
  getOrdersLimited,
  getTransactionsLimited,
  getPromotedTransactionsLimited
};
