import mongoose from 'mongoose';

const travelPackageSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        default: 'No description provided',
    },
    destination: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true,
    },
    duration: {
        type: Number,
        required: true,
    },
    images: [{
        type: String,
    }],
    category: {
        type: String,
        enum: ['Adventure', 'Family', 'Cultural', 'Honeymoon', 'Friendship',"educational", "Wellness"],
        required: true,
    },
    availability: {
        type: Boolean,
        default: true,
    },
    isBonusDeal: {
        type: Boolean,
        default: false,
    },
    discountedPrice: {
        type: Number,
    },
    availableDates: [{
        type: Date,
    }],
    reviews: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
        },
        comment: {
            type: String,
            required: true,
        },
        createdAt: {
            type: Date,
            default: Date.now,
        },
    }],
    averageRating: {
        type: Number,
        default: 0,
    },
}, { timestamps: true });

const TravelPackage = mongoose.model('TravelPackage', travelPackageSchema);

export default TravelPackage;
