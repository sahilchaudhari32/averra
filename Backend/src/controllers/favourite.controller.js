import { validationResult } from "express-validator";
import { favouriteService } from "../services/favourite.service.js";

export const favouriteController = {
  async list(req, res, next) {
    try {
      const favourites = await favouriteService.listFavourites(req.user.userId);
      return res.status(200).json({
        success: true,
        message: "Favourites retrieved",
        data: favourites,
      });
    } catch (error) {
      next(error);
    }
  },

  async add(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array().map((err) => ({
            field: err.path || err.param,
            message: err.msg,
          })),
        });
      }

      const favourite = await favouriteService.addFavourite(
        req.user.userId,
        req.params.experienceId
      );
      return res.status(201).json({
        success: true,
        message: "Added to favourites",
        data: { favourite },
      });
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      await favouriteService.removeFavourite(
        req.user.userId,
        req.params.experienceId
      );
      return res.status(200).json({
        success: true,
        message: "Removed from favourites",
      });
    } catch (error) {
      next(error);
    }
  },
};
