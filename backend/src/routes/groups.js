const express = require('express');
const crypto = require('crypto');
const Group = require('../models/Group');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { name, userId } = req.body;
    const joinCode = crypto.randomBytes(3).toString('hex').toUpperCase(); // 6 chars
    const group = new Group({ name, joinCode, members: [userId] });
    await group.save();
    res.json(group);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create group' });
  }
});

router.post('/join', async (req, res) => {
  try {
    const { joinCode, userId } = req.body;
    const group = await Group.findOne({ joinCode });
    if (!group) return res.status(404).json({ error: 'Group not found' });
    
    if (!group.members.includes(userId)) {
      group.members.push(userId);
      await group.save();
    }
    res.json(group);
  } catch (err) {
    res.status(500).json({ error: 'Failed to join group' });
  }
});

router.get('/user/:userId', async (req, res) => {
  try {
    const groups = await Group.find({ members: req.params.userId }).populate('members', 'username');
    res.json(groups);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch groups' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const group = await Group.findById(req.params.id).populate('members', 'username');
    res.json(group);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch group' });
  }
});

module.exports = router;
