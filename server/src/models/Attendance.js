const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User', // role: student
            required: true,
        },
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course',
            required: true,
        },
        timetable: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Timetable',
            default: null,
        },
        date: {
            type: Date,
            required: true,
        },
        status: {
            type: String,
            enum: ['present', 'absent', 'late'],
            default: 'absent',
        },
        markedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User', // faculty or admin
            required: true,
        },
        remarks: {
            type: String,
            default: '',
        },
    },
    { timestamps: true }
);

// ── Enforce one attendance record per student per course per date ───────────
attendanceSchema.index({ student: 1, course: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
