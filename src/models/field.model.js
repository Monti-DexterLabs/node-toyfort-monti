const { executeDbQuery } = require("../config/deafult.config");

// exports.getCustomFilters = async (categoryId, categories = null) => {
//     try {
//         let categoryIds = [];
//         if (categories && categories.length > 0) {
//             categoryIds = getIdsFromArray(categories);
//         }
//         let query = `SELECT custom_fields.* FROM custom_fields`;

//         const whereClauses = [
//             "custom_fields.status = 1",
//             "custom_fields.is_product_filter = 1",
//             "(custom_fields.field_type = 'checkbox' OR custom_fields.field_type = 'radio_button' OR custom_fields.field_type = 'dropdown')"
//         ];

//         if (categoryIds.length > 0) {
//             query += `
//                 JOIN custom_fields_category ON custom_fields_category.field_id = custom_fields.id
//             `;
//             whereClauses.push(`custom_fields_category.category_id IN (${categoryIds.map(id => mysql.escape(id)).join(',')})`);
//         }

//         query += `
//             WHERE ${whereClauses.join(' AND ')}
//             ORDER BY custom_fields.field_order
//         `;

//         console.log(query)
//         return
//         const [rows] = await executeDbQuery(query);
//         return rows;
//     } catch (error) {
//         console.error('Query Error:', error);
//         throw error;
//     }
// }

exports.getCustomFilters = async (categoryId, categories = null) => {
    try {
        let categoryIds = [];
        if (categories && categories.length > 0) {
            categoryIds = getIdsFromArray(categories);
            if (categoryIds.some(isNaN)) {
                throw new Error('Invalid category IDs');
            }
        }

        let query = `SELECT custom_fields.* FROM custom_fields`;
        const params = [];

        const whereClauses = [
            "custom_fields.status = 1",
            "custom_fields.is_product_filter = 1",
            "(custom_fields.field_type = 'checkbox' OR custom_fields.field_type = 'radio_button' OR custom_fields.field_type = 'dropdown')"
        ];

        if (categoryIds.length > 0) {
            query += ` JOIN custom_fields_category ON custom_fields_category.field_id = custom_fields.id`;
            const placeholders = categoryIds.map(() => '?').join(',');
            whereClauses.push(`custom_fields_category.category_id IN (${placeholders})`);
            params.push(...categoryIds);
        }

        query += ` WHERE ${whereClauses.join(' AND ')} ORDER BY custom_fields.field_order`;

        const [rows] = await executeDbQuery(query, params);
        return rows;
    } catch (error) {
        console.error('Error in getCustomFilters:', error);
        throw error;
    }
}

const getIdsFromArray = (array, column = 'id') => {
    if (array && array.length > 0) {
        return getArrayColumnValues(array, column);
    }
}

const getArrayColumnValues = (array, column) => {
    const values = [];
    if (!array || !column || array.length === 0) {
        return values;
    }

    for (const item of array) {
        if (!item) continue;
        if (typeof item === 'object' && item !== null) {
            const value = item[column];
            if (value !== undefined && value !== null && value !== '') {
                values.push(value);
            }
        }
    }
    return values;
}