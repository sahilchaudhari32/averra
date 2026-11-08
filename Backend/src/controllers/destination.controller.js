import Destination from "../models/destination.model.js";

export const destinationController = {
  async listDestinations(req, res, next) {
    try {
      const destinations = await Destination.find().sort({ featured: -1, name: 1 });
      return res.status(200).json({
        success: true,
        message: "Destinations retrieved",
        data: destinations,
      });
    } catch (error) {
      next(error);
    }
  },

  async getDestinationById(req, res, next) {
    try {
      const destination = await Destination.findOne({
        $or: [{ id: req.params.id }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }],
      });
      if (!destination) {
        return res.status(404).json({
          success: false,
          message: "Destination not found",
        });
      }
      return res.status(200).json({
        success: true,
        data: destination,
      });
    } catch (error) {
      next(error);
    }
  },
};

