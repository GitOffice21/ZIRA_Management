const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  createTimeLog,
  getUserTimeLogs,
  getAllTimeLogs,
  updateTimeLog,
  deleteTimeLog,
} = require('../controllers/timeLogController');

router.post('/', auth, createTimeLog);
router.get('/user/logs', auth, getUserTimeLogs);
router.get('/', auth, getAllTimeLogs);
router.put('/:id', auth, updateTimeLog);
router.delete('/:id', auth, deleteTimeLog);

module.exports = router;