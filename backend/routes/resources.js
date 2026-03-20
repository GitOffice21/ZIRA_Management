const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Resource = require('../models/Resource');

// Get all resources
router.get('/', auth, async (req, res) => {
  try {
    const resources = await Resource.find()
      .populate('allocatedTo', 'firstName lastName email')
      .populate('project', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: resources
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get resource by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id)
      .populate('allocatedTo', 'firstName lastName email')
      .populate('project', 'name');

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    res.status(200).json({
      success: true,
      data: resource
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Create resource
router.post('/', auth, async (req, res) => {
  try {
    const { name, type, description, quantity, allocatedTo, project, status, cost } = req.body;

    const resource = new Resource({
      name,
      type: type || 'other',
      description,
      quantity: quantity || 1,
      allocatedTo,
      project,
      status: status || 'available',
      cost: cost || 0
    });

    await resource.save();

    res.status(201).json({
      success: true,
      message: 'Resource created successfully',
      data: resource
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Update resource
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, type, description, quantity, allocatedTo, project, status, cost } = req.body;

    let resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    resource.name = name || resource.name;
    resource.type = type || resource.type;
    resource.description = description || resource.description;
    resource.quantity = quantity !== undefined ? quantity : resource.quantity;
    resource.allocatedTo = allocatedTo || resource.allocatedTo;
    resource.project = project || resource.project;
    resource.status = status || resource.status;
    resource.cost = cost !== undefined ? cost : resource.cost;
    resource.updatedAt = new Date();

    await resource.save();

    res.status(200).json({
      success: true,
      message: 'Resource updated successfully',
      data: resource
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Delete resource
router.delete('/:id', auth, async (req, res) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Resource deleted successfully'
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
