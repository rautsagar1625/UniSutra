const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema(
    {
        department: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Department',
            required: true,
        },
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Course',
            required: true,
        },
        faculty: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User', // role: faculty
            required: true,
        },
        subject: {
            type: String,
            required: [true, 'Subject name is required'],
            trim: true,
        },
        dayOfWeek: {
            type: String,
            enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
            required: true,
        },
        startTime: {
            type: String, // e.g. "09:00"
            required: true,
        },
        endTime: {
            type: String, // e.g. "10:00"
            required: true,
        },
        room: {
            type: String,
            trim: true,
            default: '',
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Timetable', timetableSchema);
