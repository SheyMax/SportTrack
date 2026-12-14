const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const tacticalController = require('../controllers/tacticalController');

// Configure Multer storage for real file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '..', 'uploads'));
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ storage });

router.get('/', tacticalController.listSheets);
router.post('/', upload.single('file'), tacticalController.uploadSheet);
router.put('/:sheetID', upload.single('file'), tacticalController.updateSheet);
router.delete('/:sheetID', tacticalController.deleteSheet);

module.exports = router;