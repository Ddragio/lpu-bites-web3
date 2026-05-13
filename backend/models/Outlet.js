const mongoose = require('mongoose');

const outletSchema = new mongoose.Schema({
  name: { type: String, required: true },
  zone: { type: String, required: true },
  zoneId: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  aiScore: { type: Number, default: 0 },
  aiConfidence: { type: Number, default: 0 },
  lastScanned: { type: Date },
  isOpen: { type: Boolean, default: true },
  hours: { type: String, default: '8:00 AM - 10:00 PM' },
  status: { type: String, enum: ['verified', 'under_review', 'flagged'], default: 'verified' },
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  photos: [{
    url: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  userRating: {
    foodTaste: { type: Number, default: 0 },
    staffBehavior: { type: Number, default: 0 },
    portionSize: { type: Number, default: 0 },
    valueForMoney: { type: Number, default: 0 },
    packagingQuality: { type: Number, default: 0 },
    overall: { type: Number, default: 0 }
  },
  totalReviews: { type: Number, default: 0 },
  trendingDish: { type: String }
}, {
  timestamps: true // Automatically adds createdAt and updatedAt fields
});

module.exports = mongoose.model('Outlet', outletSchema);
