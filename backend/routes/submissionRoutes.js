const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const submissionController = require('../controllers/submissionController');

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

// Task routes (Module 5)
router.get('/tasks', submissionController.listTasks);
router.post('/tasks', submissionController.createTask);
router.put('/tasks/:taskID', submissionController.updateTask);

// Submission & Grading routes (Module 6)
router.post('/submit', upload.single('file'), submissionController.submitTask);
router.get('/task/:taskID', submissionController.seeSubmittedTasks);
router.put('/:submissionID/grade', submissionController.gradeTasks);
router.put('/:submissionID/flag', submissionController.flagSubmission);

module.exports = router;