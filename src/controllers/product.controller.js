const { getSettings, getGeneralSettings, removeSpecialCharacters, clrNum, getLanguages, authCheck, getProductFilterIdByKey } = require('../config/deafult.config.js');

const buildQuery = async (req, type = 'active', compileQuery = false) => {
    const language = await getLanguages();
    const activeLanguages = language.length;
    const authCheckUser = await authCheck(req);
    const settingsData = await getGeneralSettings();
    // const langId = selectedLangId();
    const langId = 1;

    let select = `products.*,
            users.username AS user_username, users.role_id AS role_id, users.slug AS user_slug,
            round(products.price - ((products.price * products.discount_rate)/100)) AS price_final,
            (SELECT title FROM product_details WHERE product_details.product_id = products.id AND product_details.lang_id = ${langId} LIMIT 1) AS title,
            (SELECT CONCAT(storage, '::', image_small) FROM images WHERE products.id = images.product_id ORDER BY is_main DESC LIMIT 1) AS image,
            (SELECT CONCAT(storage, '::', image_small) FROM images WHERE products.id = images.product_id ORDER BY is_main DESC LIMIT 1, 1) AS image_second,
            (SELECT COUNT(wishlist.id) FROM wishlist WHERE products.id = wishlist.product_id) AS wishlist_count,
            (SELECT variations.id FROM variations WHERE products.id = variations.product_id LIMIT 1) AS has_variation`
    if (activeLanguages > 1) {
        select += `, (SELECT title FROM product_details WHERE product_details.product_id = products.id AND product_details.lang_id = ${langId} LIMIT 1) AS title_second`
    }
    if (authCheckUser) {
        select += `, (SELECT COUNT(wishlist.id) FROM wishlist WHERE products.id = wishlist.product_id AND wishlist.user_id = ${authCheckUser[0].id}) AS is_in_wishlist`
    } else {
        select += `, 0 AS is_in_wishlist`
    }

    const status = type == 'draft' || type == 'pending' ? 0 : 1;
    const visibility = type == 'hidden' ? 0 : 1;
    const isSold = type == 'sold' ? 1 : 0;
    const isDraft = type == 'draft' ? 1 : 0;

    let query = `SELECT ${select}`;
    if (compileQuery) {
        query += ` FROM products`;
    }

    if (settingsData.membership_plans_system == 1) {
        if (type === 'expired') {
            query += ` JOIN users ON products.user_id = users.id AND users.is_membership_plan_expired = 1`;
        } else {
            query += ` JOIN users ON products.user_id = users.id AND users.is_membership_plan_expired = 0`;
        }
    } else {
        query += ` JOIN users ON products.user_id = users.id`;
    }
    if (type === 'wishlist') {
        query += ` JOIN wishlist ON products.id = wishlist.product_id`;
    }
    query += ` WHERE users.banned = 0 AND products.status = ${status} AND products.visibility = ${visibility} AND products.is_draft = ${isDraft} AND products.is_deleted = 0`;
    if (type === 'promoted') {
        query += ` AND products.is_promoted = 1`;
    }

    if (isSold === 1) {
        query += ` AND products.is_sold = 1`;
    } else if (settingsData.show_sold_products !== 1) {
        query += ` AND products.is_sold = 0`;
    }
    // if (compileQuery) {
    return query;
    // }
}

exports.getAllFilteredProducts = async (req, res, category = null, userId = null) => {
    try {
        let mainQuery = buildQuery(req)
        const body = req.body;

        // Process the parameters
        const pMin = clrNum(body.p_min);
        const pMax = clrNum(body.p_max);
        const sort = body.sort;
        const discount = removeSpecialCharacters(body.discount);
        const gender = removeSpecialCharacters(body.gender);
        const age = removeSpecialCharacters(body.age);
        const brand = removeSpecialCharacters(body.brand);
        const productType = removeSpecialCharacters(body.product_type);
        const search = removeSpecialCharacters(body.search);
        const stock = removeSpecialCharacters(body.stock);
        const character = removeSpecialCharacters(body.character);

        let arraySearchWords = [];
        if (search) {
            const array = search.split(' ');
            arraySearchWords = array.filter(item => item.length > 1);
        }

        const arraySelectedFilters = [];
        const excludedKeys = [
            'product_type', 'p_min', 'p_max', 'sort', 'search',
            'age', 'discount', 'gender', 'brand', 'stock', 'character'
        ];
        for (const key in body) {
            if (!excludedKeys.includes(key)) {
                const arrayValues = body[key];
                const keyId = getProductFilterIdByKey(customFilters, key);
                if (keyId) {
                    arraySelectedFilters.push({
                        id: keyId,
                        key: key,
                        array_values: Array.isArray(arrayValues) ? arrayValues : [arrayValues]
                    });
                }
            }
        }
        const subQueries = [];

        if (arraySelectedFilters?.length > 0) {
            for (const filter of arraySelectedFilters) {
                const sanitizedValues = filter.array_values.map(val => `'${val.replace(/'/g, "''")}'`).join(',');

                const subQuery = `
                    SELECT product_id FROM custom_fields_product
                    JOIN custom_fields_options ON custom_fields_options.id = custom_fields_product.selected_option_id
                    WHERE custom_fields_product.field_id = ${filter.id}
                    AND custom_fields_options.option_key IN (${sanitizedValues})
                `;
                subQueries.push(subQuery);
            }

            for (const productIds of subQueries) {
                if (productIds.length > 0) {
                    mainQuery += ` AND products.id IN (${productIds.map(() => productIds).join(',')})`;
                }
            }
        }
        //is vendor products
        if (userId) {
            mainQuery += ` AND products.user_id = ${clrNum(userId)} `;
        }
        //is special offers
        if (category && category.slug == 'special-offers') {
            mainQuery += ' AND products.is_special_offer = 1 ';
        }
        let orderByClause = ' ORDER BY';
        //add protuct filter options
        if (category) {
            if (category.slug === 'special-offers') {
                mainQuery += ` OR (`;
            } else {
                mainQuery += ` AND (`;
            }

            const catId = clrNum(category.id);
            const treeId = clrNum(category.tree_id);

            mainQuery += `
              products.category_id = ${catId}
              OR FIND_IN_SET(${catId}, products.category_id) > 0
              OR products.category_id IN (
                SELECT id FROM (
                  SELECT id, parent_tree FROM categories
                  WHERE categories.visibility = 1
                    AND FIND_IN_SET(${catId}, categories.parent_tree) > 0
                    AND categories.tree_id = ${treeId}
                ) AS cat_tbl
                WHERE FIND_IN_SET(${catId}, cat_tbl.parent_tree)
              )
            )`;

            if (!sort) {
                orderByClause += ` CASE WHEN products.stock <= 0 THEN 1 ELSE 0 END ASC, products.is_promoted DESC `;
            }
        }

        if (pMin !== '' && pMin != 0) {
            mainQuery += ` AND (products.price - ((products.price * products.discount_rate) / 100)) >= ${pMin}`;
        }

        if (pMax !== '' && pMax != 0) {
            mainQuery += ` AND (products.price - ((products.price * products.discount_rate) / 100)) <= ${pMax}`;
        }

        if (sort && sort === 'lowest_price') {
            orderByClause = ` CASE WHEN products.stock <= 0 THEN 1 ELSE 0 END ASC, price_final ASC`;
        } else if (sort && sort === 'highest_price') {
            orderByClause = ` CASE WHEN products.stock <= 0 THEN 1 ELSE 0 END ASC, price_final DESC`;
        } else if (sort && sort === 'rating') {
            orderByClause = `CASE WHEN products.stock <= 0 THEN 1 ELSE 0 END ASC, rating DESC`;
        } else if (sort && sort === 'in_stock') {
            orderByClause = 'products.stock DESC';
        } else if (sort && sort === 'out_of_stock') {
            orderByClause = 'products.stock ASC';
        } else {
            orderByClause = `CASE WHEN products.stock <= 0 THEN 1 ELSE 0 END ASC, products.created_at DESC`;
        }

        //Brand_filters
        if (brand && brand.trim() !== '') {
            const brandStringValue = brand.replace(/[^\w\s-]/g, '');
            mainQuery += ` AND products.attribute2_value LIKE '%${brandStringValue}%'`;
        }
        //character_filters
        if (character && character.trim() !== '') {
            const characterStringValue = character.replace(/[^\w\s-]/g, '');
            mainQuery += ` AND products.attribute5_value LIKE '%${characterStringValue}%'`;
        }
        //Discount_filters
        if (discount && discount.trim() !== '') {
            const discountStringValue = discount.replace(/[^\w\s-]/g, '');
            mainQuery += ` AND products.attribute3_value LIKE '%${discountStringValue}%'`;
        }
        //Stock_filters
        if (stock && stock.trim() !== '') {
            if (stock === 'out') {
                mainQuery += 'AND (products.stock = 0 OR products.stock < 0)';
            } else if (stock === 'in') {
                mainQuery += ' AND (products.stock > 0)';
            } else {
                mainQuery += ' AND (products.stock > 0 OR products.stock < 0 OR products.stock = 0)';
            }
        }
        //Age_Filters
        const arrayAge = age ? age.split(',') : [];
        if (arrayAge.length > 0 && arrayAge[0].trim() !== '') {
            const ageConditions = [];
            for (const ageVal of arrayAge) {
                ageConditions.push('products.attribute1_value LIKE %' + ageVal.trim() + '%');
            }
            if (ageConditions.length > 0) {
                mainQuery += ' AND (' + ageConditions.join(' OR ') + ')';
            }
        }

    } catch (error) {
        console.log("Unexpected Error : ", error);
        res.status(500).send({
            success: false,
            message: "Internal Server Error",
            error: process.env.NODE_ENV === "development" ? error.message : undefined,
        });
    }
}

