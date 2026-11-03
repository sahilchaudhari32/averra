import Booking from "../models/booking.model.js";
import Experience from "../models/experience.model.js";
import User from "../models/user.model.js";

export const bookingService = {
  async createBooking(touristId, data) {
    const { experienceId, requestedDate, partySize, message } = data;

    const experience = await Experience.findById(experienceId);
    if (!experience) {
      const error = new Error("Experience not found");
      error.statusCode = 404;
      throw error;
    }

    if (experience.status !== "approved") {
      const error = new Error("This experience is not available for booking");
      error.statusCode = 400;
      throw error;
    }

    const host = await User.findById(experience.hostId);
    if (!host || host.status === "suspended") {
      const error = new Error("Host is not available");
      error.statusCode = 400;
      throw error;
    }

    if (partySize < experience.minGroupSize || partySize > experience.maxGroupSize) {
      const error = new Error(
        `Party size must be between ${experience.minGroupSize} and ${experience.maxGroupSize}`
      );
      error.statusCode = 400;
      throw error;
    }

    const requested = new Date(requestedDate);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    if (requested < now) {
      const error = new Error("Requested date cannot be in the past");
      error.statusCode = 400;
      throw error;
    }

    const booking = await Booking.create({
      touristId,
      hostId: experience.hostId,
      experienceId,
      requestedDate,
      partySize,
      message: message || "",
      status: "pending",
    });

    return booking;
  },

  async getTouristBookings(touristId) {
    return Booking.find({ touristId })
      .populate("experienceId", "title images price city durationMinutes")
      .sort({ createdAt: -1 });
  },

  async getHostBookings(hostId) {
    return Booking.find({ hostId })
      .populate("touristId", "name email avatarUrl")
      .populate("experienceId", "title images price city")
      .sort({ createdAt: -1 });
  },

  async updateBookingStatus(bookingId, userId, userRole, data) {
    const { status, hostResponse } = data;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      const error = new Error("Booking not found");
      error.statusCode = 404;
      throw error;
    }

    const isHost = booking.hostId.toString() === userId;
    const isAdmin = userRole === "admin";

    if (!isHost && !isAdmin) {
      const error = new Error("Not authorized to update this booking");
      error.statusCode = 403;
      throw error;
    }

    if (booking.status !== "pending") {
      const error = new Error("Only pending booking requests can be updated");
      error.statusCode = 400;
      throw error;
    }

    booking.status = status;
    if (hostResponse !== undefined) {
      booking.hostResponse = hostResponse;
    }

    await booking.save();

    return booking.populate("touristId", "name email avatarUrl").populate(
      "experienceId",
      "title price city"
    );
  },
};
