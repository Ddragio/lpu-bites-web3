const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // We will hash this in a real scenario
  role: { 
    type: String, 
    enum: ['student', 'faculty', 'vendor', 'admin', 'visitor'], 
    default: 'student' 
  },
  favoriteOutlets: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Outlet' }]
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);
