const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Project = require('../models/Project');

// Get all projects
router.get('/', auth, async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('assignedTo', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: projects
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get project by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('assignedTo', 'firstName lastName email');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.status(200).json({
      success: true,
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Create project
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, clientName, startDate, endDate, budget, status, priority, category, tags, assignedTo } = req.body;

    const project = new Project({
      name,
      description,
      clientName,
      startDate,
      endDate,
      budget,
      status: status || 'active',
      priority: priority || 'medium',
      category,
      tags: tags || [],
      assignedTo: assignedTo || [],
      teamSize: assignedTo?.length || 0
    });

    await project.save();

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Update project
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, description, clientName, startDate, endDate, budget, status, priority, category, progress, tags, assignedTo } = req.body;

    let project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    project.name = name || project.name;
    project.description = description || project.description;
    project.clientName = clientName || project.clientName;
    project.startDate = startDate || project.startDate;
    project.endDate = endDate || project.endDate;
    project.budget = budget || project.budget;
    project.status = status || project.status;
    project.priority = priority || project.priority;
    project.category = category || project.category;
    project.progress = progress !== undefined ? progress : project.progress;
    project.tags = tags || project.tags;
    project.assignedTo = assignedTo || project.assignedTo;
    project.teamSize = assignedTo?.length || project.teamSize;
    project.updatedAt = new Date();

    await project.save();

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Delete project
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;