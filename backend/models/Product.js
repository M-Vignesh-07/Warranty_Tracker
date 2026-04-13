const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  productName: {
    type: String,
    required: true
  },
  purchaseDate: {
    type: Date,
    required: true
  },
  warrantyPeriod: {
    type: Number,
    required: true
  },

  // ✅ ADD THESE (MOST IMPORTANT)
  expiryDate: {
    type: Date
  },
  status: {
    type: String
  },
  invoiceFile: {
    type: String
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Product", productSchema);