import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true,
            minlength: 3,
            maxlength: 32,
            match: [/^[A-Z0-9_-]+$/, "Invalid coupon code"],
        },

        type: {
            type: String,
            enum: ["percentage", "fixed"],
            required: true,
        },

        value: {
            type: Number,
            required: true,
            min: 0.001,
            validate: {
                validator(value) {
                    if (this.type === "percentage") {
                        return value <= 100;
                    }

                    return Number(value.toFixed(3)) === value;
                },
                message: "Invalid coupon value",
            },
        },

        expiresAt: {
            type: Date,
            required: true,
        },

        minimumOrderAmount: {
            type: Number,
            min: 0,
            validate: {
                validator: (value) =>
                    value == null || Number(value.toFixed(3)) === value,
                message: "Minimum order amount must have up to 3 decimal places",
            },
        },

        usageLimitPerUser: {
            type: Number,
            min: 1,
            validate: {
                validator: Number.isInteger,
                message: "Coupon usage limit must be a whole number",
            },
        },

        usageRevision: {
            type: Number,
            default: 0,
            min: 0,
            select: false,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    },
);

const Coupon =
    mongoose.models.Coupon || mongoose.model("Coupon", couponSchema);

export default Coupon;
