import Booking from "../models/booking.model.js";
import Experience from "../models/experience.model.js";
import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";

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

    const totalPrice = (experience.price || 0) * (Number(partySize) || 1);

    const booking = await Booking.create({
      touristId,
      hostId: experience.hostId,
      experienceId,
      requestedDate,
      partySize: Number(partySize),
      totalPrice,
      currency: experience.currency || "USD",
      message: message || "",
      status: "pending",
    });

    try {
      await Notification.create({
        userId: experience.hostId,
        title: "New Booking Request",
        message: `You received a booking request for "${experience.title}" for ${partySize} guests.`,
        type: "booking",
        data: { bookingId: booking._id, experienceId: experience._id },
      });
    } catch (e) {
      console.error("Booking notification error:", e.message);
    }

    return booking;
  },

  async getTouristBookings(touristId) {
    return Booking.find({ touristId })
      .populate("experienceId", "title images media price currency city durationMinutes isDemo")
      .populate("hostId", "name email phonePublic whatsappPublic")
      .sort({ createdAt: -1 });
  },

  async getHostBookings(hostId) {
    return Booking.find({ hostId })
      .populate("touristId", "name email avatarUrl phone")
      .populate("experienceId", "title images media price currency city isDemo")
      .sort({ createdAt: -1 });
  },

  async updateBookingStatus(bookingId, userId, userRole, data) {
    const { status, hostResponse } = data;

    const booking = await Booking.findById(bookingId).populate("experienceId", "title");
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

    try {
      const expTitle = booking.experienceId?.title || "your experience";
      await Notification.create({
        userId: booking.touristId,
        title: status === "accepted" ? "Booking Confirmed!" : "Booking Update",
        message:
          status === "accepted"
            ? `Your booking for "${expTitle}" was confirmed by the insider.`
            : `Your booking for "${expTitle}" was declined. Reason: ${hostResponse || "Unavailable"}`,
        type: "booking",
        data: { bookingId: booking._id },
      });
    } catch (e) {
      console.error("Status notification error:", e.message);
    }

    return booking.populate("touristId", "name email avatarUrl");
  },

  async cancelBooking(bookingId, touristId) {
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      const error = new Error("Booking not found");
      error.statusCode = 404;
      throw error;
    }

    if (booking.touristId.toString() !== touristId) {
      const error = new Error("Not authorized to cancel this booking");
      error.statusCode = 403;
      throw error;
    }

    if (booking.status !== "pending" && booking.status !== "accepted") {
      const error = new Error("Cannot cancel this booking");
      error.statusCode = 400;
      throw error;
    }

    booking.status = "cancelled";
    await booking.save();
    return booking;
  },

  async getAllBookings({ page = 1, limit = 20, status }) {
    const filter = {};
    if (status) filter.status = status;
    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate("touristId", "name email")
        .populate("hostId", "name email")
        .populate("experienceId", "title city price")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Booking.countDocuments(filter),
    ]);

    return {
      bookings,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    };
  },
};
