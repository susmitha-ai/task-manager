const router = require('express').Router();
const Project = require('../models/Project');
const authMiddleware = require('../middleware/authMiddleware');

// Create Project
router.post('/create', authMiddleware, async (req, res) => {
    try {

        const { title, description } = req.body;

        const newProject = new Project({
            title,
            description,
            createdBy: req.user.id
        });

        await newProject.save();

        res.status(201).json({
            message: 'Project created successfully',
            project: newProject
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;