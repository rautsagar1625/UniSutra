const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema(
    {
        studentName: {
            type: String,
            required: [true, 'Student name is required'],
            trim: true,
        },
        studentEmail: {
            type: String,
            trim: true,
            default: '',
        },
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course',
            required: [true, 'Course is required'],
        },
        amount: { type: Number, required: [true, 'Fee amount is required'] },
        paidAmount: { type: Number, default: 0 },
        status: {
            type: String,
            enum: ['pending', 'paid', 'partial', 'overdue'],
            default: 'pending',
        },
        dueDate: { type: Date, default: null },
        paidDate: { type: Date, default: null },
        remarks: { type: String, trim: true, default: '' },
    },
    { timestamps: true }
);

// Virtual: balance due
feeSchema.virtual('balance').get(function () {
    return this.amount - this.paidAmount;
});

module.exports = mongoose.model('Fee', feeSchema);
