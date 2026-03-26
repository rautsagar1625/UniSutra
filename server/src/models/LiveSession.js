const mongoose = require('mongoose');

const liveSessionSchema = new mongoose.Schema({
    course:    { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    timetable: { type: mongoose.Schema.Types.ObjectId, ref: 'Timetable' },
    faculty:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date:      { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    status:    { type: String, enum: ['active', 'closed'], default: 'active' },
    submissions: [{
        student:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        photo:       { type: String }, // base64 JPEG from webcam
        submittedAt: { type: Date, default: Date.now },
    }],
}, { timestamps: true });

module.exports = mongoose.model('LiveSession', liveSessionSchema);
