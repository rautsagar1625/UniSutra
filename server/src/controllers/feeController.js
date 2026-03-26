const Fee = require('../models/Fee');
const logger = require('../utils/logger');

// Auto-compute fee status from amounts and due date
const computeStatus = (amount, paidAmount, dueDate) => {
    const paid = Number(paidAmount) || 0;
    const total = Number(amount) || 0;
    if (paid >= total && total > 0) return 'paid';
    if (paid > 0) return 'partial';
    if (dueDate && new Date(dueDate) < new Date()) return 'overdue';
    return 'pending';
};

// GET /api/fees
const getFees = async (req, res) => {
    try {
        const fees = await Fee.find().populate('course', 'name code').sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: fees.length, data: fees });
    } catch (err) {
        logger.error(`getFees: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// POST /api/fees
const createFee = async (req, res) => {
    try {
        const { studentName, studentEmail, course, amount, paidAmount, dueDate, remarks } = req.body;
        const status = computeStatus(amount, paidAmount, dueDate);
        const fee = await Fee.create({ studentName, studentEmail, course, amount, paidAmount, status, dueDate, remarks });
        await fee.populate('course', 'name code');
        logger.info(`Fee record created for: ${studentName}`);
        res.status(201).json({ success: true, data: fee, message: 'Fee record created successfully' });
    } catch (err) {
        logger.error(`createFee: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET /api/fees/:id
const getFeeById = async (req, res) => {
    try {
        const fee = await Fee.findById(req.params.id).populate('course', 'name code');
        if (!fee) return res.status(404).json({ success: false, message: 'Fee record not found' });
        res.status(200).json({ success: true, data: fee });
    } catch (err) {
        logger.error(`getFeeById: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// PUT /api/fees/:id
const updateFee = async (req, res) => {
    try {
        const { studentName, studentEmail, course, amount, paidAmount, dueDate, remarks } = req.body;
        const status = computeStatus(amount, paidAmount, dueDate);
        // Auto-set paidDate when fully paid
        const paidDate = status === 'paid' ? (req.body.paidDate || new Date()) : req.body.paidDate;
        const fee = await Fee.findByIdAndUpdate(
            req.params.id,
            { studentName, studentEmail, course, amount, paidAmount, status, dueDate, paidDate, remarks },
            { new: true, runValidators: true }
        ).populate('course', 'name code');
        if (!fee) return res.status(404).json({ success: false, message: 'Fee record not found' });
        res.status(200).json({ success: true, data: fee, message: 'Fee record updated successfully' });
    } catch (err) {
        logger.error(`updateFee: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// DELETE /api/fees/:id
const deleteFee = async (req, res) => {
    try {
        const fee = await Fee.findByIdAndDelete(req.params.id);
        if (!fee) return res.status(404).json({ success: false, message: 'Fee record not found' });
        res.status(200).json({ success: true, message: 'Fee record deleted successfully' });
    } catch (err) {
        logger.error(`deleteFee: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET /api/fees/my — student views their own fees (matched by email)
const getMyFees = async (req, res) => {
    try {
        const fees = await Fee.find({ studentEmail: req.user.email })
            .populate('course', 'name code')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: fees.length, data: fees });
    } catch (err) {
        logger.error(`getMyFees: ${err.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { getFees, createFee, getFeeById, updateFee, deleteFee, getMyFees };
