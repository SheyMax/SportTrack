const express = require('express');
const router = express.Router();
const tacticalController = require('../controllers/tacticalController');

router.get('/', tacticalController.listSheets);
router.post('/', tacticalController.uploadSheet);
router.put('/:sheetID', tacticalController.updateSheet);
router.delete('/:sheetID', tacticalController.deleteSheet);

module.exports = router;