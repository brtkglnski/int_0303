const express = require('express');
const controller = require('../controllers/visitController');
const requireLogin = require('../middleware/requireLogin');

const router = express.Router();

router.get('/new', requireLogin, controller.newForm);
router.get('/game', requireLogin, controller.game);
router.get('/state', requireLogin, controller.state);
router.post('/click', requireLogin, controller.click);
router.post('/upgrade/click', requireLogin, controller.upgradeClickValue);
router.post('/upgrade/auto', requireLogin, controller.upgradeAutoClick);

module.exports = router;