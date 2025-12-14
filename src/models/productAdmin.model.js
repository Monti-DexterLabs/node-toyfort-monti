const { executeDbQuery } = require("../config/deafult.config.js");
const { pool } = require("../config/db.config");
const queries = require('../queries/productAdmin.query.js');
async function getProductsCount() {
    try {
        const row = await executeDbQuery(queries.getProductsCount);
        return row;
    } catch (error) {
        throw error;
    }
}

async function getPendingProductsCount() {
    try {
        const row = await executeDbQuery(queries.getPendingProductsCount);
        return row;
    } catch (error) {
        throw error;
    }
}

async function getLatestPendingProducts(limit) {
    try {
        const row = await executeDbQuery(queries.getLatestPendingProducts,[limit]);
        return row
    } catch (error) {
        throw error;
    }
}

async function getLatestProducts(limit) {
    try {
        const row = await executeDbQuery(queries.getLatestProducts,[limit]);
        return row
    } catch (error) {
        throw error;
    }
}


module.exports = {
    getProductsCount,
    getPendingProductsCount,
    getLatestPendingProducts,
    getLatestProducts
}