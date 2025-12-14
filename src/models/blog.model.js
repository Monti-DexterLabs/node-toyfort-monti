const { executeDbQuery } = require("../config/deafult.config.js");
const { pool } = require("../config/db.config");
const queries = require('../queries/blog.query.js');


async function getAllPostsCount(){
    try {
        const row = await executeDbQuery(queries.getAllPostsCount);
        return row;
    } catch (error) {
        throw error;
    }
}

module.exports = {
    getAllPostsCount
}