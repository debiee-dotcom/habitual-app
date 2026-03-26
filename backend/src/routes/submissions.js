const express = require('express');
const multer = require('multer');
const crypto = require('crypto');
const fs = require('fs');
const mongoose = require('mongoose');
const Submission = require('../models/Submission');
const User = require('../models/User');
const Party = require('../models/Party');

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

function mockAIVerification(habitName, isSideQuest) {
  // Simulate AI "Processing" delay if this were async
  const score = Math.floor(Math.random() * 20) + 80; 
  const passes = score > 82; 
  const target = isSideQuest ? (habitName || 'Side Quest') : (habitName || 'assigned habit');
  
  if (passes) {
    const points = isSideQuest ? 5 : 10;
    const insights = [
      "Excellent consistency in image composition.",
      "Clear visual evidence detected in foreground.",
      "Subject matches the specified habit criteria perfectly.",
      "Lighting and environment confirm active participation."
    ];
    const insight = insights[Math.floor(Math.random() * insights.length)];
    
    const feedback = `🤖 AI_VERIFIED: [${score}% Match] ${insight} You've successfully completed \`${target}\`. +${points} PTS!`;
    return { verified: true, score, feedback, points };
  } else {
    return { verified: false, score, feedback: `🤖 AI_REJECTED: [${score}% Confidence] Visual artifacts do not clearly align with \`${target}\`. Please provide a clearer uplink of your progress.`, points: 0 };
  }
}

router.post('/', upload.single('proof'), async (req, res) => {
  try {
    const { userId, partyId, isSideQuest, sideQuestId } = req.body;
    
    // Check dupe
    const fileBuffer = fs.readFileSync(req.file.path);
    const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    const duplicate = await Submission.findOne({ imageHash: hash });
    if (duplicate) return res.status(400).json({ error: 'Duplicate proof detected.' });

    const user = await User.findById(userId);
    const party = await Party.findById(partyId);

    if (!user || !party) return res.status(404).json({ error: 'Data not found' });

    let habitContext = party.habitName;
    if (isSideQuest === 'true' && sideQuestId) {
      const sq = user.sideQuests.id(sideQuestId);
      if (sq) habitContext = sq.title;
    }

    // AI Mock Logic
    const aiResult = mockAIVerification(habitContext, isSideQuest === 'true');

    if (aiResult.verified) {
      if (isSideQuest === 'true') {
        user.freezePasses += 1;
        aiResult.feedback += ` 🎁 Earned an extra Freeze Pass for completing a Side Quest! (Allows up to 2 days frozen streak)`;
        await user.save();
      } else {
        // Streak & Freeze Logic (only if verified and it's NOT a side quest - side quests don't advance global streaks)
        const today = new Date();
        today.setHours(0,0,0,0);
        
        let lastDate = user.lastSubmissionDate ? new Date(user.lastSubmissionDate) : null;
        if (lastDate) lastDate.setHours(0,0,0,0);

        if (!lastDate) {
          user.activeStreak = 1;
          user.lastSubmissionDate = new Date();
        } else {
          const diffDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
          
          if (diffDays === 1) {
            user.activeStreak += 1;
            user.lastSubmissionDate = new Date();
          } else if (diffDays > 1) {
            let neededFreezes = diffDays - 1;
            if (user.freezePasses >= neededFreezes) {
               user.freezePasses -= neededFreezes;
               user.activeStreak += 1; 
               user.lastSubmissionDate = new Date();
               aiResult.feedback += ` ❄️ Streak preserved using ${neededFreezes} freeze pass(es)!`;
               // Emit special flag to frontend if a freeze was used so it knows to show animation
               res.locals.usedFreeze = true;
            } else {
               user.activeStreak = 1; 
               user.lastSubmissionDate = new Date();
               aiResult.feedback += ` 💔 Streak lost. Missed without enough freezes.`;
            }
          }
        }
        
        // Earn freeze pass every 3 days
        if (user.activeStreak > 0 && user.activeStreak % 3 === 0) {
          user.freezePasses += 1;
          aiResult.feedback += ` 🎁 Earned an extra Freeze Pass!`;
        }

        await user.save();
      }
    }

    const submission = await Submission.create({
      userId, partyId,
      isSideQuest: isSideQuest === 'true',
      imageUrl: `/uploads/${req.file.filename}`,
      imageHash: hash,
      pointsAwarded: aiResult.points,
      aiVerified: aiResult.verified,
      aiScore: aiResult.score,
      aiFeedback: aiResult.feedback
    });

    const io = req.app.get('io');
    if (io) io.to(partyId).emit('new_submission', submission);

    // Also dispatch user update event to sync dashboard stats
    if (io) io.to(userId).emit('user_stats_updated', { activeStreak: user.activeStreak, freezePasses: user.freezePasses });

    res.json({ success: true, submission, streak: user.activeStreak, freezes: user.freezePasses });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during submission' });
  }
});

router.get('/leaderboard/:partyId', async (req, res) => {
  try {
    const leaderboard = await Submission.aggregate([
      { $match: { partyId: new mongoose.Types.ObjectId(req.params.partyId) } },
      { $group: { _id: '$userId', totalPoints: { $sum: '$pointsAwarded' } } },
      { $sort: { totalPoints: -1 } }
    ]);
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ error: 'Failed' });
  }
});

module.exports = router;
