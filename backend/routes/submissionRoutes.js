const express = require('express');
const router = express.Router();
const submissionController = require('../controllers/submissionController');

router.get('/tasks', submissionController.listTasks);
router.post('/submit', submissionController.submitTask);
router.get('/task/:taskID', submissionController.seeSubmittedTasks);
router.put('/:submissionID/grade', submissionController.gradeTasks);

router.post('/tasks', submissionController.createTask);
router.put('/tasks/:taskID', submissionController.updateTask);

module.exports = router;