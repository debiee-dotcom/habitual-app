const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  partyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Party', required: true },
  imageUrl: { type: String, required: true },
  imageHash: { type: String, required: true },
  pointsAwarded: { type: Number, default: 0 },
  isSideQuest: { type: Boolean, default: false },
  
  // AI Verification Output
  aiVerified: { type: Boolean, default: false },
  aiScore: { type: Number, default: 0 },
  aiFeedback: { type: String },
  
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Submission', submissionSchema);
