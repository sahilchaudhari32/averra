import Category from "../models/category.model.js";

export const categoryController = {
  async listCategories(req, res, next) {
    try {
      const categories = await Category.find().sort({ order: 1 });
      return res.status(200).json({
        success: true,
        message: "Categories retrieved",
        data: categories,
      });
    } catch (error) {
      next(error);
    }
  },
};

