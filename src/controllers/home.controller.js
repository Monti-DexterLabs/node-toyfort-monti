const homeModel = require('../models/home.model');
const catgeroyModel = require('../models/category.model');
const commonModel = require('../models/common.model')
const fieldModel = require('../models/field.model')
// const productController = require('../controllers/product.controller')
const productModel = require('../models/product.model')
const { getSettings, removeSpecialCharacters, clrNum } = require('../config/deafult.config.js');

exports.anyProductsByCategory = async (req, res) => {
  try {
    const slug = req.body.slug;
    const category = await catgeroyModel.getParentCategoryBySlug(slug);

    const getCategoryParentTree = await catgeroyModel.getCategoryParentTree(category);
    const categories = await catgeroyModel.getSubCategoriesByParentId(category.id);
    const customFilters = await fieldModel.getCustomFilters(category.id, getCategoryParentTree);

    const perPageProducts = 15;

    const products = productModel.getFilteredProductsPaginated()
    res.send(categories)
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: process.env.NODE_ENV === "development" ? error.message : undefined
    });
  }
};

exports.fetchCatImages = async (req, res) => {
  try {
    const { categoryId } = req.body;
    if (!categoryId) {
      return res.status(404).json({
        success: false,
        message: "Category is not empty",
      });
    }
    const categoryIdExists = await model.fetchCatImages(categoryId);
    if (categoryIdExists) {
      res.status(201).json({
        success: true,
        data: {
          id: categoryIdExists.id,
          name: categoryIdExists.name,
          image: categoryIdExists.image,
          storage: categoryIdExists.storage,
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: "Invalid user data"
      });
    }

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch category images",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};


exports.index = async (req, res) => {
  try {
    const settingsData = await getSettings();
    const categories = await catgeroyModel.getParentCategories();
    const sliderItems = await commonModel.getSliderItemsByLang(1);
    const data = {
      settingsData: settingsData,
      categories: categories,
      sliderItems: sliderItems
    }
    res.status(200).json({
      status: "success",
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch data",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
}
