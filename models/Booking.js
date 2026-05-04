import mongoose from "mongoose";

const guestSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    age: {
      type: Number,
      default: null,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other", ""],
      default: "",
    },
    idType: {
      type: String,
      enum: ["aadhaar", "pan", "passport", "driving_license", "other", ""],
      default: "",
    },
    idNumber: {
      type: String,
      default: "",
    },
    isMainPerson: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    mainPersonName: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    alternatePhone: {
      type: String,
      default: "",
      trim: true,
    },

    // ✅ NEW: all guests
    guests: {
      type: [guestSchema],
      default: [],
    },

    checkInDate: {
      type: Date,
      required: true,
    },

    checkOutDate: {
      type: Date,
      required: true,
    },

    numberOfNights: {
      type: Number,
      default: 1,
    },

    totalGuests: {
      type: Number,
      required: true,
      default: 1,
    },

    adults: {
      type: Number,
      required: true,
      default: 1,
    },

    children: {
      type: Number,
      default: 0,
    },

    pricePerDay: {
      type: Number,
      required: true,
      default: 0,
    },

    totalRent: {
      type: Number,
      default: 0,
    },

    discount: {
      type: Number,
      default: 0,
    },

    finalAmount: {
      type: Number,
      default: 0,
    },

    advancePaid: {
      type: Number,
      default: 0,
    },

    remainingAmount: {
      type: Number,
      default: 0,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "partial", "paid"],
      default: "pending",
    },

    paymentMode: {
      type: String,
      enum: [
        "cash",
        "upi",
        "bank_transfer",
        "card",
        "online_platform",
        "other",
        "",
      ],
      default: "",
    },

    bookingStatus: {
      type: String,
      enum: ["upcoming", "checked_in", "checked_out", "cancelled"],
      default: "upcoming",
    },

    bookingSource: {
      type: String,
      enum: [
        "direct",
        "airbnb",
        "makemytrip",
        "booking_com",
        "instagram",
        "reference",
        "other",
      ],
      default: "direct",
    },

    notes: {
      type: String,
      default: "",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

bookingSchema.pre("save", function () {
  const checkIn = new Date(this.checkInDate);
  const checkOut = new Date(this.checkOutDate);

  const diffTime = checkOut - checkIn;
  const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  this.numberOfNights = nights > 0 ? nights : 1;

  this.totalRent =
    Number(this.pricePerDay || 0) * Number(this.numberOfNights || 1);

  this.finalAmount =
    Number(this.totalRent || 0) - Number(this.discount || 0);

  this.remainingAmount =
    Number(this.finalAmount || 0) - Number(this.advancePaid || 0);

  if (this.advancePaid <= 0) {
    this.paymentStatus = "pending";
  } else if (this.remainingAmount <= 0) {
    this.paymentStatus = "paid";
    this.remainingAmount = 0;
  } else {
    this.paymentStatus = "partial";
  }

  // ✅ AUTO SYNC guests count
  if (this.guests?.length > 0) {
    this.totalGuests = this.guests.length;
    this.adults = this.guests.length; // basic assumption
  }
});

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;