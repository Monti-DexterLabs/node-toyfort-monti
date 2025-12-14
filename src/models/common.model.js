const { getGeneralSettings, executeDbQuery } = require("../config/deafult.config");
const query = require('../queries/common.query')

async function getSliderItemsByLang(lang_id) {
    try {
        const rows = await executeDbQuery(query.slider, [lang_id]);
        return rows;
    } catch (error) {
        throw error;
    }
}

async function getLatestReviews(limit) {
    try {
        const row = await executeDbQuery(query.getLatestReviews,[limit]);
        // console.log(row);
        
        return row;
    } catch (error) {
        throw error
    }
}

async function getLatestComments(limit) {
    try {
        const row = await executeDbQuery(query.getLatestComments,[limit]);
        return row;
    } catch (error) {
        throw error
    }
}

module.exports = {
    getSliderItemsByLang,
    getLatestReviews,
    getLatestComments
}