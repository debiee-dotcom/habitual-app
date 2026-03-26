const express = require('express');
const crypto = require('crypto');
const Party = require('../models/Party');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { name, userId, maxMembers, habitName, habitGoal, habitFrequency, habitTime } = req.body;
    const joinCode = crypto.randomBytes(3).toString('hex').toUpperCase(); // 6 chars MVP link
    const party = new Party({ 
      name, joinCode, members: [userId], 
      maxMembers: maxMembers || 10, habitName, habitGoal, habitFrequency, habitTime 
    });
    await party.save();
    res.json(party);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create party' });
  }
});

router.post('/join', async (req, res) => {
  try {
    const { joinCode, userId } = req.body;
    const party = await Party.findOne({ joinCode: joinCode.toUpperCase() });
    if (!party) return res.status(404).json({ error: 'Party not found' });
    
    if (party.members.length >= party.maxMembers) {
      return res.status(400).json({ error: 'Party is full. Cannot join.' });
    }

    if (!party.members.includes(userId)) {
      party.members.push(userId);
      await party.save();
    }
    res.json(party);
  } catch (err) {
    res.status(500).json({ error: 'Failed to join party' });
  }
});

router.get('/user/:userId', async (req, res) => {
  try {
    const parties = await Party.find({ members: req.params.userId }).populate('members', 'username activeStreak freezePasses');
    res.json(parties);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch parties' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const party = await Party.findById(req.params.id).populate('members', 'username activeStreak freezePasses');
    res.json(party);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch party' });
  }
});

module.exports = router;
