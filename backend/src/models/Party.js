const mongoose = require('mongoose');

const partySchema = new mongoose.Schema({
  name: { type: String, required: true },
  joinCode: { type: String, required: true, unique: true },
  maxMembers: { type: Number, required: true, default: 10 },
  habitName: { type: String, required: true }, // The main routine
  habitGoal: { type: String },
  habitFrequency: { type: String, default: 'Daily' },
  habitTime: { type: String },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
});

module.exports = mongoose.model('Party', partySchema);
