const { getGeneralSettings, executeDbQuery } = require("../config/deafult.config");

const buildQuery = (langId, allColumns = false, activeLanguages = []) => {
    if (!langId) {
        langId = selectedLangId();
    }

    let selectColumns = "";

    if (allColumns) {
        selectColumns += "categories.*, categories.parent_id AS join_parent_id";
    } else {
        selectColumns += `
            categories.id, categories.slug, categories.parent_id,
            categories.parent_tree, categories.category_order,
            categories.featured_order, categories.storage, categories.image,
            categories.show_on_main_menu, categories.show_image_on_main_menu,
            categories.parent_id AS join_parent_id
        `;
    }

    // Main language name
    selectColumns += `,
        (SELECT name FROM categories_lang 
         WHERE categories_lang.category_id = categories.id 
         AND categories_lang.lang_id = ${parseInt(langId)} 
         LIMIT 1) AS name`;

    // Second language name if multiple languages
    if (activeLanguages.length > 1) {
        selectColumns += `,
            (SELECT name FROM categories_lang 
             WHERE categories_lang.category_id = categories.id 
             AND categories_lang.lang_id != ${parseInt(langId)} 
             LIMIT 1) AS second_name`;
    }

    // Additional sub-queries
    selectColumns += `,
        (SELECT slug FROM categories WHERE id = join_parent_id) AS parent_slug,
        (SELECT id FROM categories AS sub_categories 
         WHERE sub_categories.parent_id = categories.id 
         LIMIT 1) AS has_subcategory`;

    const query = `SELECT ${selectColumns} FROM categories`;

    return query;
};

exports.getParentCategoryBySlug = async (slug) => {
    try {
        // if (!langId) {
        //     langId = selectedLangId();
        // }
        const query = buildQuery(1, true);
        const categoryQuery = query + `
        WHERE categories.slug = ? AND categories.visibility = 1 AND categories.parent_id = 0
        ORDER BY categories.id
        LIMIT 1
    `;
        const rows = await executeDbQuery(categoryQuery, [slug]);
        if (rows.length > 0) {
            return rows[0];
        }
        return null;
    } catch (error) {
        throw error;
    }
}
exports.getParentCategories = async () => {
    try {
        const key = "parent_categories";
        const query = buildQuery(1, true);
        let buildquery = query + ` WHERE parent_id = 0 AND visibility = 1`;
        const getGeneralSetting = await getGeneralSettings();
        if (getGeneralSetting.sort_parent_categories_by_order == 1) {
            buildquery = buildquery + ` ORDER BY category_order`;
        } else {
            const orderByClause = await orderByCategories();
            buildquery = buildquery + orderByClause;
        }
        const rows = await executeDbQuery(buildquery);
        return rows;
    } catch (error) {
        console.error("Error in getParentCategories:", error);
        throw error;
    }
}

const orderByCategories = async () => {
    try {
        const getGeneralSetting = await getGeneralSettings();
        const sort = getGeneralSetting.sort_categories;
        let orderBy;

        if (sort === "date") {
            orderBy = ` ORDER BY categories.created_at`;
        } else if (sort === "date_desc") {
            orderBy = ` ORDER BY categories.created_at DESC`;
        } else if (sort === "alphabetically") {
            orderBy = ` ORDER BY name`;
        } else {
            orderBy = ` ORDER BY category_order, name`;
        }
        return orderBy;
    } catch (error) {
        console.error("Error in orderByCategories:", error);
        return ` ORDER BY category_order, name`;
    }
}

exports.getCategoryParentTree = async (category, onlyVisible = true) => {
    if (!category) {
        return [];
    }

    const parentTree = category.parent_tree;
    let ids = [];
    let strSort = '';

    if (parentTree) {
        const array = parentTree.split(',');
        if (array && array.length > 0) {
            for (const item of array) {
                if (item) {
                    const id = parseInt(item);
                    ids.push(id);
                    if (strSort === '') {
                        strSort = id.toString();
                    } else {
                        strSort += ',' + id;
                    }
                }
            }
        }
    }

    if (!ids.includes(category.id)) {
        ids.push(category.id);
        if (strSort === '') {
            strSort = category.id.toString();
        } else {
            strSort += ',' + category.id;
        }
    }

    let query = buildQuery(1, true);

    query += ` WHERE categories.id IN (${ids})`;
    if (onlyVisible) {
        query += ` AND categories.visibility = 1`;
    }

    // Order by the specific field order
    if (strSort) {
        query += ` ORDER BY FIELD(id, ${strSort})`;
    }
    try {
        const rows = await executeDbQuery(query);
        return rows;
    } catch (err) {
        console.error('Query Error:', err);
        throw err;
    }
}
exports.getSubCategoriesByParentId = async (parentId) => {
    // if (!langId) {
    //     langId = selectedLangId();
    // }
    try {
        const query = buildQuery(1, true);
        let finalQuery = query + ` WHERE categories.parent_id = ?`;

        const sortOrder = await orderByCategories();
        finalQuery += sortOrder;
        const rows = await executeDbQuery(finalQuery, [parentId]);
        return rows;
    } catch (error) {
        console.error('Query Error:', err);
        throw err;
    }
}