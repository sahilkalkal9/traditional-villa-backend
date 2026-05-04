import Booking from "../models/Booking.js";

export const createBooking = async (req, res) => {
  try {
    const booking = await Booking.create({
      ...req.body,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking,
    });
  } catch (error) {
    console.error("Create booking error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error while creating booking",
    });
  }
};

export const getBookings = async (req, res) => {
  try {
    const { from, to, paymentStatus, bookingStatus, bookingSource, search, type } =
      req.query;

    const query = {};

    if (from || to) {
      query.checkInDate = {};
      if (from) query.checkInDate.$gte = new Date(from);
      if (to) query.checkInDate.$lte = new Date(to);
    }

    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (bookingStatus) query.bookingStatus = bookingStatus;
    if (bookingSource) query.bookingSource = bookingSource;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (type === "past") {
      query.checkOutDate = { $lt: today };
    }

    if (type === "upcoming") {
      query.checkInDate = {
        ...(query.checkInDate || {}),
        $gte: today,
      };
    }

    if (search) {
      query.$or = [
        { mainPersonName: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const bookings = await Booking.find(query)
      .sort({ checkInDate: -1 })
      .populate("createdBy", "name phone");

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get bookings error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching bookings",
    });
  }
};

export const updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    Object.assign(booking, req.body);
    await booking.save();

    res.status(200).json({
      success: true,
      message: "Booking updated successfully",
      booking,
    });
  } catch (error) {
    console.error("Update booking error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error while updating booking",
    });
  }
};

export const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    await booking.deleteOne();

    res.status(200).json({
      success: true,
      message: "Booking deleted successfully",
    });
  } catch (error) {
    console.error("Delete booking error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting booking",
    });
  }
};