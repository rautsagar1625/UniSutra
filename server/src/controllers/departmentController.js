const Department = require('../models/Department');
const Course = require('../models/Course');
const logger = require('../utils/logger');

// GET /api/departments
const getDepartments = async (req, res) => {
    try {
        const departments = await Department.find().sort({ name: 1 });
        res.status(200).json({ success: true, count: departments.length, data: departments });
    } catch (err) {
        logger.error(`getDepartments: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// POST /api/departments
const createDepartment = async (req, res) => {
    try {
        const { name, code, description, hodName } = req.body;
        const department = await Department.create({ name, code, description, hodName });
        logger.info(`Department created: ${name}`);
        res.status(201).json({ success: true, data: department, message: 'Department created successfully' });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ success: false, message: 'Department code already exists' });
        }
        logger.error(`createDepartment: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET /api/departments/:id
const getDepartmentById = async (req, res) => {
    try {
        const dept = await Department.findById(req.params.id);
        if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });
        res.status(200).json({ success: true, data: dept });
    } catch (err) {
        logger.error(`getDepartmentById: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// PUT /api/departments/:id
const updateDepartment = async (req, res) => {
    try {
        const { name, code, description, hodName, isActive } = req.body;
        const dept = await Department.findByIdAndUpdate(
            req.params.id,
            { name, code, description, hodName, isActive },
            { new: true, runValidators: true }
        );
        if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });
        res.status(200).json({ success: true, data: dept, message: 'Department updated successfully' });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ success: false, message: 'Department code already exists' });
        }
        logger.error(`updateDepartment: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// DELETE /api/departments/:id
const deleteDepartment = async (req, res) => {
    try {
        const courseCount = await Course.countDocuments({ department: req.params.id });
        if (courseCount > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete department: ${courseCount} course(s) are linked to it. Remove them first.`
            });
        }
        const dept = await Department.findByIdAndDelete(req.params.id);
        if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });
        logger.info(`Department deleted: ${dept.name}`);
        res.status(200).json({ success: true, message: 'Department deleted successfully' });
    } catch (err) {
        logger.error(`deleteDepartment: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { getDepartments, createDepartment, getDepartmentById, updateDepartment, deleteDepartment };
