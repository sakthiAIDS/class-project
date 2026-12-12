const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema({
    teamName: {
        type: String,
        required: [true, "Team name is required"],
        trim: true
    },
    description: {
        type: String,
        default: "",
        trim: true
    },
    teamLeader: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    members: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

teamSchema.path("members").validate((members) => {
    const memberIds = members.map((member) => String(member));
    return new Set(memberIds).size === memberIds.length;
}, "A team cannot contain duplicate members");

module.exports = mongoose.model("Team", teamSchema);
