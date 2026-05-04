import Booking from "../models/Booking.js";
import Expense from "../models/Expense.js";

export const getDashboardStats = async (req, res) => {
  try {
    const { from, to, month } = req.query;

    const bookingQuery = {};
    const expenseQuery = {};

    if (from || to) {
      bookingQuery.checkInDate = {};
      expenseQuery.expenseDate = {};

      if (from) {
        bookingQuery.checkInDate.$gte = new Date(from);
        expenseQuery.expenseDate.$gte = new Date(from);
      }

      if (to) {
        bookingQuery.checkInDate.$lte = new Date(to);
        expenseQuery.expenseDate.$lte = new Date(to);
      }
    }

    if (month) {
      expenseQuery.month = month;
    }

    const bookings = await Booking.find(bookingQuery);
    const expenses = await Expense.find(expenseQuery);

    const totalBookings = bookings.length;

    const totalRevenue = bookings.reduce(
      (sum, booking) => sum + Number(booking.finalAmount || 0),
      0
    );

    const paidAmount = bookings.reduce(
      (sum, booking) => sum + Number(booking.advancePaid || 0),
      0
    );

    const pendingAmount = bookings.reduce(
      (sum, booking) => sum + Number(booking.remainingAmount || 0),
      0
    );

    const totalExpenses = expenses.reduce(
      (sum, expense) => sum + Number(expense.amount || 0),
      0
    );

    const rentExpense = expenses
      .filter((expense) => expense.category === "rent")
      .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);

    const electricityExpense = expenses
      .filter((expense) => expense.category === "electricity")
      .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);

    const salaryExpense = expenses
      .filter((expense) => expense.category === "salary")
      .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);

    const otherExpenses =
      totalExpenses - rentExpense - electricityExpense - salaryExpense;

    const profitLoss = totalRevenue - totalExpenses;
    const cashFlow = paidAmount - totalExpenses;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingBookings = await Booking.countDocuments({
      checkInDate: { $gte: today },
      bookingStatus: { $ne: "cancelled" },
    });

    const pastBookings = await Booking.countDocuments({
      checkOutDate: { $lt: today },
    });

    const pendingPayments = await Booking.countDocuments({
      paymentStatus: { $ne: "paid" },
      bookingStatus: { $ne: "cancelled" },
    });

    res.status(200).json({
      success: true,
      stats: {
        totalBookings,
        upcomingBookings,
        pastBookings,
        pendingPayments,

        totalRevenue,
        paidAmount,
        pendingAmount,

        totalExpenses,
        rentExpense,
        electricityExpense,
        salaryExpense,
        otherExpenses,

        profitLoss,
        cashFlow,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching dashboard stats",
    });
  }
};