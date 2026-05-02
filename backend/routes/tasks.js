const router = require('express').Router();
const Task = require('../models/Task');
const authMiddleware = require('../middleware/authMiddleware');


router.post('/create', authMiddleware, async (req, res) => {
    try {

        const { title, description, projectId, assignedTo, dueDate } = req.body;

        const newTask = new Task({
            title,
            description,
            projectId,
            assignedTo,
            dueDate
        });

        await newTask.save();

        res.status(201).json({
            message: 'Task created successfully',
            task: newTask
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

router.get('/', authMiddleware, async (req, res) => {
    try {

        const tasks = await Task.find();

        res.status(200).json(tasks);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// Update Task Status
router.put('/update/:id', authMiddleware, async (req, res) => {
    try {

        const { status } = req.body;

        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        res.status(200).json({
            message: 'Task updated successfully',
            task: updatedTask
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;