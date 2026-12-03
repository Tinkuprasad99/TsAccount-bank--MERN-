const mongoose = require('mongoose');

const adminSetupSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: 'main-admin',
    },
    status: {
      type: String,
      enum: ['available', 'claimed', 'complete'],
      required: true,
    },
    claimedAt: {
      type: Date,
      default: null,
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true },
);

module.exports =
  mongoose.models.AdminSetup || mongoose.model('AdminSetup', adminSetupSchema);
