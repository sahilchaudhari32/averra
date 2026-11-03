import Favourite from "../models/favourite.model.js";
import Experience from "../models/experience.model.js";

export const favouriteService = {
  async listFavourites(userId) {
    return Favourite.find({ userId })
      .populate("experienceId", "title images price city durationMinutes category")
      .sort({ createdAt: -1 });
  },

  async addFavourite(userId, experienceId) {
    const experience = await Experience.findById(experienceId);
    if (!experience) {
      const error = new Error("Experience not found");
      error.statusCode = 404;
      throw error;
    }

    const existing = await Favourite.findOne({ userId, experienceId });
    if (existing) {
      const error = new Error("Experience already favourited");
      error.statusCode = 409;
      throw error;
    }

    return Favourite.create({ userId, experienceId });
  },

  async removeFavourite(userId, experienceId) {
    const deleted = await Favourite.findOneAndDelete({ userId, experienceId });
    if (!deleted) {
      const error = new Error("Favourite not found");
      error.statusCode = 404;
      throw error;
    }
    return { message: "Favourite removed" };
  },
};
