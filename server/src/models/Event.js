const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Event title is required'],
            trim: true,
        },
        description: { type: String, trim: true, default: '' },
        date: { type: Date, required: [true, 'Event date is required'] },
        venue: { type: String, trim: true, default: '' },
        imageUrl: { type: String, default: '' },
        isPublished: { type: Boolean, default: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
