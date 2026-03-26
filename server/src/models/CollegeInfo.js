const mongoose = require('mongoose');

const collegeInfoSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'College name is required'],
            trim: true,
        },
        tagline: { type: String, trim: true, default: '' },
        logoUrl: { type: String, default: '' },
        address: { type: String, trim: true, default: '' },
        phone: { type: String, trim: true, default: '' },
        email: { type: String, trim: true, default: '' },
        website: { type: String, trim: true, default: '' },
        establishedYear: { type: Number, default: null },
    },
    { timestamps: true }
);

module.exports = mongoose.model('CollegeInfo', collegeInfoSchema);
