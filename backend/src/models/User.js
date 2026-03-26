const mongoose = require('mongoose');

const sideQuestSchema = new mongoose.Schema({
  title: { type: String, required: true },
  pointsAvailable: { type: Number, default: 5 },
  active: { type: Boolean, default: true }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  activeStreak: { type: Number, default: 0 },
  freezePasses: { type: Number, default: 1 }, // Start with 1 MVP
  lastSubmissionDate: { type: Date },
  sideQuests: [sideQuestSchema] // Users can define their personal side quests
});

module.exports = mongoose.model('User', userSchema);
