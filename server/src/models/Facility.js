const mongoose = require('mongoose');

const facilitySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Facility name is required'],
            trim: true,
        },
        description: { type: String, trim: true, default: '' },
        imageUrl: { type: String, default: '' },
        isAvailable: { type: Boolean, default: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Facility', facilitySchema);
