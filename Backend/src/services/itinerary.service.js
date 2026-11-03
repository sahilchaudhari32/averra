import Itinerary from "../models/itinerary.model.js";
import Experience from "../models/experience.model.js";

export const itineraryService = {
  async listItineraries(userId) {
    return Itinerary.find({ userId }).populate(
      "items.experienceId",
      "title images price city durationMinutes"
    );
  },

  async createItinerary(userId, data) {
    const { name, city, startDate, endDate, items } = data;

    const itinerary = await Itinerary.create({
      userId,
      name,
      city: city || "",
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      items: items || [],
    });

    return itinerary;
  },

  async getItinerary(itineraryId, userId) {
    const itinerary = await Itinerary.findById(itineraryId).populate(
      "items.experienceId",
      "title images price city durationMinutes"
    );
    if (!itinerary) {
      const error = new Error("Itinerary not found");
      error.statusCode = 404;
      throw error;
    }
    if (itinerary.userId.toString() !== userId) {
      const error = new Error("Not authorized to view this itinerary");
      error.statusCode = 403;
      throw error;
    }
    return itinerary;
  },

  async updateItinerary(itineraryId, userId, data) {
    const itinerary = await Itinerary.findById(itineraryId);
    if (!itinerary) {
      const error = new Error("Itinerary not found");
      error.statusCode = 404;
      throw error;
    }
    if (itinerary.userId.toString() !== userId) {
      const error = new Error("Not authorized to update this itinerary");
      error.statusCode = 403;
      throw error;
    }

    const allowedFields = ["name", "city", "startDate", "endDate", "items"];
    const updates = {};
    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        if (field === "startDate" || field === "endDate") {
          updates[field] = data[field] ? new Date(data[field]) : undefined;
        } else {
          updates[field] = data[field];
        }
      }
    }

    return Itinerary.findByIdAndUpdate(itineraryId, { $set: updates }, { new: true }).populate(
      "items.experienceId",
      "title images price city durationMinutes"
    );
  },

  async deleteItinerary(itineraryId, userId) {
    const itinerary = await Itinerary.findById(itineraryId);
    if (!itinerary) {
      const error = new Error("Itinerary not found");
      error.statusCode = 404;
      throw error;
    }
    if (itinerary.userId.toString() !== userId) {
      const error = new Error("Not authorized to delete this itinerary");
      error.statusCode = 403;
      throw error;
    }

    await Itinerary.findByIdAndDelete(itineraryId);
    return { message: "Itinerary deleted" };
  },
};
