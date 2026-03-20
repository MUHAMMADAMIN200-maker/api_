const express = require('express');
const router = express.Router();
const { getUsers, updateUserCredits, toggleBanUser, getLogs } = require('../controllers/admin');
const { protect, admin } = require('../middleware/auth');

// All admin routes require protect and admin middlewares
router.use(protect);
router.use(admin);

router.get('/users', getUsers);
router.put('/user/:id/credits', updateUserCredits);
router.put('/user/:id/ban', toggleBanUser);
router.get('/logs', getLogs);

module.exports = router;
