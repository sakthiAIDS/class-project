const mongoose = require("mongoose");
const Team = require("../models/team");
const Invitation = require("../models/invitation");
const Project = require("../models/project");

const getTeams = async (req, res) => {
    try {
        const teams = await Team.find({ members: req.user.id })
            .populate("teamLeader", "name email")
            .populate("members", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Teams fetched successfully",
            data: teams
        });
    } catch (error) {
        console.error("Team retrieval error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve teams"
        });
    }
};

const createTeam = async (req, res) => {
    try {
        const { teamName, description } = req.body;

        if (typeof teamName !== "string" || !teamName.trim()) {
            return res.status(400).json({
                success: false,
                message: "Team name is required"
            });
        }

        const team = await Team.create({
            teamName,
            description,
            teamLeader: req.user.id,
            members: [req.user.id]
        });

        const createdTeam = await Team.findById(team._id)
            .populate("teamLeader", "name email")
            .populate("members", "name email");

        return res.status(201).json({
            success: true,
            message: "Team created successfully",
            data: createdTeam
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Team creation error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to create team"
        });
    }
};

const updateTeam = async (req, res) => {
    try {
        const updates = {};
        const { teamName, description } = req.body;

        if (teamName !== undefined) updates.teamName = teamName;
        if (description !== undefined) updates.description = description;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Provide a team name or description to update"
            });
        }

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        const team = await Team.findOneAndUpdate(
            { _id: req.params.id, teamLeader: req.user.id },
            { $set: updates },
            { new: true, runValidators: true }
        )
            .populate("teamLeader", "name email")
            .populate("members", "name email");

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found or you are not the team leader"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Team updated successfully",
            data: team
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Team update error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update team"
        });
    }
};

const deleteTeam = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        const team = await Team.findOne({
            _id: req.params.id,
            teamLeader: req.user.id
        });

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found or you are not the team leader"
            });
        }

        await Invitation.deleteMany({ team: team._id });
        await Project.deleteMany({ team: team._id });
        await team.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Team and its invitations and projects deleted successfully"
        });
    } catch (error) {
        console.error("Team deletion error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete team"
        });
    }
};

module.exports = { getTeams, createTeam, updateTeam, deleteTeam };
