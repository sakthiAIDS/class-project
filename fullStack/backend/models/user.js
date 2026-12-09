
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: [true, "Name is required"],
        minlength: [3, "Name must contain 3 letters"]
    },

    email: {
        type: String,
        unique: true,
        lowercase: true,
        required: [true, "Email is required"]
    },

    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: [8, "Password must have 8 characters"]
    },

    age: {
        type: Number,
        required: [true, "Age is required"],
        min: [18, "Age must be minimum 18"]
    },

    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },

    profilePhotoKey: {
        type: String,
        default: null
    }

});

module.exports = mongoose.model("User", userSchema);
