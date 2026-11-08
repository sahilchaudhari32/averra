import { validationResult } from "express-validator";
import { bookingService } from "../services/booking.service.js";

export const bookingController = {
  async create(req, res, next) {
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

      const booking = await bookingService.createBooking(req.user.userId, req.body);
      return res.status(201).json({
        success: true,
        message: "Booking request submitted",
        data: { booking },
      });
    } catch (error) {
      next(error);
    }
  },

  async getMine(req, res, next) {
    try {
      const bookings = await bookingService.getTouristBookings(req.user.userId);
      return res.status(200).json({
        success: true,
        message: "Your booking requests",
        data: bookings,
      });
    } catch (error) {
      next(error);
    }
  },

  async getHostBookings(req, res, next) {
    try {
      const bookings = await bookingService.getHostBookings(req.user.userId);
      return res.status(200).json({
        success: true,
        message: "Host booking requests",
        data: bookings,
      });
    } catch (error) {
      next(error);
    }
  },

  async updateStatus(req, res, next) {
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

      const booking = await bookingService.updateBookingStatus(
        req.params.id,
        req.user.userId,
        req.user.role,
        req.body
      );
      return res.status(200).json({
        success: true,
        message: "Booking request updated",
        data: { booking },
      });
    } catch (error) {
      next(error);
    }
  },
  async cancel(req, res, next) {
    try {
      const booking = await bookingService.cancelBooking(req.params.id, req.user.userId);
      return res.status(200).json({
        success: true,
        message: "Booking cancelled successfully",
        data: { booking },
      });
    } catch (error) {
      next(error);
    }
  },

  async getAll(req, res, next) {
    try {
      const result = await bookingService.getAllBookings(req.query);
      return res.status(200).json({
        success: true,
        message: "All platform bookings",
        data: result.bookings,
        meta: result.meta,
      });
    } catch (error) {
      next(error);
    }
  },
};
