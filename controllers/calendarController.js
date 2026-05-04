import Booking from "../models/Booking.js";

export const getCalendarData = async (req, res) => {
  try {
    const { month, year } = req.query;

    if (!month || !year) {
      return res.status(400).json({
        success: false,
        message: "Month and year are required",
      });
    }

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const bookings = await Booking.find({
      $or: [
        {
          checkInDate: { $lte: endDate },
          checkOutDate: { $gte: startDate },
        },
      ],
    });

    const calendar = {};

    bookings.forEach((booking) => {
      let current = new Date(booking.checkInDate);
      const end = new Date(booking.checkOutDate);

      while (current <= end) {
        const key = current.toISOString().split("T")[0];

        if (!calendar[key]) {
          calendar[key] = [];
        }

        calendar[key].push({
          bookingId: booking._id,
          guest: booking.mainPersonName,
          phone: booking.phone,
          status: booking.bookingStatus,
          paymentStatus: booking.paymentStatus,
          checkInDate: booking.checkInDate,
          checkOutDate: booking.checkOutDate,
        });

        current.setDate(current.getDate() + 1);
      }
    });

    res.status(200).json({
      success: true,
      month,
      year,
      calendar,
    });
  } catch (error) {
    console.error("Calendar error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching calendar data",
    });
  }
};