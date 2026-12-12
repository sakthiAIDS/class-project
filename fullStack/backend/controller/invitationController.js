const mongoose = require("mongoose");
const User = require("../models/user");
const Team = require("../models/team");
const Invitation = require("../models/invitation");

const getReceivedInvitations = async (req, res) => {
    try {
        const invitations = await Invitation.find({
            receiver: req.user.id,
            status: "Pending"
        })
            .populate("team", "teamName description")
            .populate("sender", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Invitations fetched successfully",
            data: invitations
        });
    } catch (error) {
        console.error("Invitation retrieval error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve invitations"
        });
    }
};

const sendInvitation = async (req, res) => {
    try {
        const { teamId, receiverEmail } = req.body;

        if (!mongoose.isValidObjectId(teamId)) {
            return res.status(400).json({
                success: false,
                message: "A valid team is required"
            });
        }

        if (typeof receiverEmail !== "string" || !receiverEmail.trim()) {
            return res.status(400).json({
                success: false,
                message: "A member email address is required"
            });
        }

        const normalizedEmail = receiverEmail.trim().toLowerCase();
        const team = await Team.findById(teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found"
            });
        }

        if (String(team.teamLeader) !== String(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "Only the team leader can invite members"
            });
        }

        const receiver = await User.findOne({ email: normalizedEmail }).select("_id email");

        if (!receiver) {
            return res.status(404).json({
                success: false,
                message: "No registered user has that email address"
            });
        }

        if (team.members.some((member) => String(member) === String(receiver._id))) {
            return res.status(409).json({
                success: false,
                message: "This user is already a team member"
            });
        }

        const existingInvitation = await Invitation.findOne({
            team: team._id,
            receiver: receiver._id,
            status: "Pending"
        });

        if (existingInvitation) {
            return res.status(409).json({
                success: false,
                message: "A pending invitation already exists for this user"
            });
        }

        const invitation = await Invitation.create({
            team: team._id,
            sender: req.user.id,
            receiver: receiver._id,
            receiverEmail: normalizedEmail
        });

        return res.status(201).json({
            success: true,
            message: `Invitation sent to ${normalizedEmail}`,
            data: invitation
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A pending invitation already exists for this user"
            });
        }

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Invitation creation error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to send invitation"
        });
    }
};

const respondToInvitation = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Accepted", "Rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invitation status must be Accepted or Rejected"
            });
        }

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(404).json({
                success: false,
                message: "Invitation not found"
            });
        }

        const invitation = await Invitation.findOne({
            _id: req.params.id,
            receiver: req.user.id,
            status: "Pending"
        });

        if (!invitation) {
            return res.status(404).json({
                success: false,
                message: "Pending invitation not found"
            });
        }

        const updatedInvitation = await Invitation.findOneAndUpdate(
            {
                _id: invitation._id,
                receiver: req.user.id,
                status: "Pending"
            },
            { $set: { status } },
            { new: true }
        );

        if (!updatedInvitation) {
            return res.status(409).json({
                success: false,
                message: "This invitation has already been answered"
            });
        }

        if (status === "Accepted") {
            let updatedTeam;

            try {
                updatedTeam = await Team.findByIdAndUpdate(
                    invitation.team,
                    { $addToSet: { members: req.user.id } },
                    { new: true }
                );
            } catch (error) {
                await Invitation.updateOne(
                    { _id: updatedInvitation._id, receiver: req.user.id, status: "Accepted" },
                    { $set: { status: "Pending" } }
                );
                throw error;
            }

            if (!updatedTeam) {
                await Invitation.updateOne(
                    { _id: updatedInvitation._id, receiver: req.user.id, status: "Accepted" },
                    { $set: { status: "Pending" } }
                );

                return res.status(404).json({
                    success: false,
                    message: "The invited team no longer exists"
                });
            }
        }

        await updatedInvitation.populate("team", "teamName description");
        await updatedInvitation.populate("sender", "name email");

        return res.status(200).json({
            success: true,
            message: `Invitation ${status.toLowerCase()}`,
            data: updatedInvitation
        });
    } catch (error) {
        console.error("Invitation response error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update invitation"
        });
    }
};

module.exports = { getReceivedInvitations, sendInvitation, respondToInvitation };
