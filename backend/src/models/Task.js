const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
  title: { type: String, required: true },
  description: { type: String },
  pointsFirst: { type: Number, default: 3 },
  pointsSecond: { type: Number, default: 2 },
  pointsThird: { type: Number, default: 1 },
  active: { type: Boolean, default: true }
});

module.exports = mongoose.model('Task', taskSchema);
