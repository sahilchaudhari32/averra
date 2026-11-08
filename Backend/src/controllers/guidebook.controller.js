import Guidebook from "../models/guidebook.model.js";

export const guidebookController = {
  async getGuidebooks(req, res, next) {
    try {
      const { destinationId } = req.query;
      const filter = destinationId ? { destinationId } : {};
      const guidebooks = await Guidebook.find(filter).sort({ title: 1 });
      return res.status(200).json({
        success: true,
        message: "Guidebooks retrieved",
        data: guidebooks,
      });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const guidebook = await Guidebook.findOne({ id: req.params.id });
      if (!guidebook) {
        return res.status(404).json({
          success: false,
          message: "Guidebook not found",
        });
      }
      return res.status(200).json({
        success: true,
        data: guidebook,
      });
    } catch (error) {
      next(error);
    }
  },
};

