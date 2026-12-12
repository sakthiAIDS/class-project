const mongoose = require("mongoose");
const Team = require("../models/team");
const Project = require("../models/project");

const populateProjectTeam = {
    path: "team",
    select: "teamName members teamLeader",
    populate: [
        { path: "members", select: "name email" },
        { path: "teamLeader", select: "name email" }
    ]
};

const getProjects = async (req, res) => {
    try {
        const teams = await Team.find({ members: req.user.id }).select("_id");
        const teamIds = teams.map((team) => team._id);
        const projects = await Project.find({ team: { $in: teamIds } })
            .populate(populateProjectTeam)
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Projects fetched successfully",
            data: projects
        });
    } catch (error) {
        console.error("Project retrieval error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve projects"
        });
    }
};

const createProject = async (req, res) => {
    try {
        const { projectName, description, startDate, dueDate, status, teamId } = req.body;

        if (typeof projectName !== "string" || !projectName.trim() || !startDate || !dueDate || !teamId) {
            return res.status(400).json({
                success: false,
                message: "Project name, start date, due date, and team are required"
            });
        }

        if (!mongoose.isValidObjectId(teamId)) {
            return res.status(400).json({
                success: false,
                message: "A valid team is required"
            });
        }

        if (new Date(dueDate) < new Date(startDate)) {
            return res.status(400).json({
                success: false,
                message: "Due date cannot be before the start date"
            });
        }

        const team = await Team.findOne({
            _id: teamId,
            members: req.user.id
        });

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Team not found or you are not a member"
            });
        }

        if (String(team.teamLeader) !== String(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "Only the team leader can create projects"
            });
        }

        const project = await Project.create({
            projectName,
            description,
            team: team._id,
            createdBy: req.user.id,
            startDate,
            dueDate,
            status
        });

        const createdProject = await Project.findById(project._id).populate(populateProjectTeam);

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: createdProject
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Project creation error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to create project"
        });
    }
};

const updateProject = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const currentTeam = await Team.findOne({
            _id: project.team,
            members: req.user.id
        });

        if (!currentTeam) {
            return res.status(404).json({
                success: false,
                message: "Project not found or you are not a team member"
            });
        }

        if (String(currentTeam.teamLeader) !== String(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "Only the team leader can update projects"
            });
        }

        const updates = {};
        const { projectName, description, startDate, dueDate, status, teamId } = req.body;

        if (projectName !== undefined) updates.projectName = projectName;
        if (description !== undefined) updates.description = description;
        if (startDate !== undefined) updates.startDate = startDate;
        if (dueDate !== undefined) updates.dueDate = dueDate;
        if (status !== undefined) updates.status = status;

        if (teamId !== undefined) {
            if (!mongoose.isValidObjectId(teamId)) {
                return res.status(400).json({
                    success: false,
                    message: "A valid team is required"
                });
            }

            const newTeam = await Team.findOne({
                _id: teamId,
                members: req.user.id
            });

            if (!newTeam) {
                return res.status(404).json({
                    success: false,
                    message: "Selected team not found or you are not a member"
                });
            }

            if (String(newTeam.teamLeader) !== String(req.user.id)) {
                return res.status(403).json({
                    success: false,
                    message: "Only a team leader can move a project to that team"
                });
            }

            updates.team = newTeam._id;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Provide project details to update"
            });
        }

        const nextStartDate = updates.startDate || project.startDate;
        const nextDueDate = updates.dueDate || project.dueDate;

        if (new Date(nextDueDate) < new Date(nextStartDate)) {
            return res.status(400).json({
                success: false,
                message: "Due date cannot be before the start date"
            });
        }

        const updatedProject = await Project.findByIdAndUpdate(
            project._id,
            { $set: updates },
            { new: true, runValidators: true }
        ).populate(populateProjectTeam);

        return res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: updatedProject
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Project update error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update project"
        });
    }
};

const deleteProject = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const team = await Team.findOne({
            _id: project.team,
            members: req.user.id
        });

        if (!team) {
            return res.status(404).json({
                success: false,
                message: "Project not found or you are not a team member"
            });
        }

        if (String(team.teamLeader) !== String(req.user.id)) {
            return res.status(403).json({
                success: false,
                message: "Only the team leader can delete projects"
            });
        }

        await Project.deleteOne({ _id: project._id });

        return res.status(200).json({
            success: true,
            message: "Project deleted successfully"
        });
    } catch (error) {
        console.error("Project deletion error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete project"
        });
    }
};

module.exports = { getProjects, createProject, updateProject, deleteProject };
