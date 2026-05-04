import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: [
        "rent",
        "electricity",
        "salary",
        "cleaning",
        "maintenance",
        "food",
        "internet",
        "laundry",
        "repair",
        "other",
      ],
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    amount: {
      type: Number,
      required: true,
      default: 0,
    },

    expenseDate: {
      type: Date,
      required: true,
      default: Date.now,
    },

    month: {
      type: String,
      required: true,
    },

    paymentMode: {
      type: String,
      enum: ["cash", "upi", "bank_transfer", "card", "other", ""],
      default: "",
    },

    notes: {
      type: String,
      default: "",
    },

    landlordName: {
      type: String,
      default: "",
    },

    employeeName: {
      type: String,
      default: "",
    },

    employeeRole: {
      type: String,
      default: "",
    },

    monthlySalary: {
      type: Number,
      default: 0,
    },

    advanceTaken: {
      type: Number,
      default: 0,
    },

    electricityUnits: {
      type: Number,
      default: 0,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

const Expense = mongoose.model("Expense", expenseSchema);

export default Expense;