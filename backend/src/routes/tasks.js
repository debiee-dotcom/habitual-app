const express = require('express');
const Task = require('../models/Task');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const task = new Task(req.body);
    await task.save();
    
    const io = req.app.get('io');
    if (io) io.to(task.groupId.toString()).emit('new_task', task);
    
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

router.get('/:groupId', async (req, res) => {
  try {
    const tasks = await Task.find({ groupId: req.params.groupId, active: true });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get tasks' });
  }
});

module.exports = router;
