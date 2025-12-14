const findCatImages = `SELECT categories.id, name, image, storage FROM categories
                JOIN categories_lang ON categories.id = categories_lang.category_id
                WHERE tree_id = ? AND show_image_on_main_menu = 1`;

module.exports = {
  findCatImages,
};
