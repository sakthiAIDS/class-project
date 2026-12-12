import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import API from "../components/api";
import "./project.css";

const emptyProject = {
    projectName: "",
    description: "",
    startDate: "",
    dueDate: "",
    status: "Planning",
    teamId: ""
};

function getErrorMessage(error, fallback) {
    return error.response?.data?.message || error.message || fallback;
}

function formatProjectDate(value) {
    if (!value) return "";
    return new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString();
}

function Projects() {
    const [teams, setTeams] = useState([]);
    const [projects, setProjects] = useState([]);
    const [currentUserId, setCurrentUserId] = useState("");
    const [formData, setFormData] = useState(emptyProject);
    const [editingProjectId, setEditingProjectId] = useState(null);
    const [formOpen, setFormOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState(null);

    const loadPageData = async () => {
        try {
            const [teamResponse, projectResponse] = await Promise.all([
                API.get("/teams"),
                API.get("/projects")
            ]);
            setTeams(teamResponse.data.data);
            setProjects(projectResponse.data.data);
        } catch (error) {
            setNotice({ type: "error", text: getErrorMessage(error, "Could not load projects") });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (token) {
            try {
                setCurrentUserId(String(jwtDecode(token).id || ""));
            } catch {
                setNotice({ type: "error", text: "Your login session is invalid. Please log in again." });
            }
        }

        loadPageData();
    }, []);

    const isTeamLeader = (team) =>
        Boolean(team) && String(team.teamLeader?._id || team.teamLeader) === currentUserId;

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const selectedTeam = teams.find((team) => team._id === formData.teamId);

        if (!isTeamLeader(selectedTeam)) {
            setNotice({
                type: "error",
                text: "Only the leader of the selected team can create or update its projects"
            });
            return;
        }

        setSaving(true);
        setNotice(null);

        try {
            const response = editingProjectId
                ? await API.put(`/projects/${editingProjectId}`, formData)
                : await API.post("/projects", formData);
            const savedProject = response.data.data;

            if (editingProjectId) {
                setProjects((currentProjects) =>
                    currentProjects.map((project) => project._id === editingProjectId ? savedProject : project)
                );
            } else {
                setProjects((currentProjects) => [savedProject, ...currentProjects]);
            }

            setNotice({ type: "success", text: response.data.message });
            setFormData(emptyProject);
            setEditingProjectId(null);
            setFormOpen(false);
        } catch (error) {
            setNotice({ type: "error", text: getErrorMessage(error, "Could not save project") });
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (project) => {
        setFormData({
            projectName: project.projectName,
            description: project.description || "",
            startDate: String(project.startDate).slice(0, 10),
            dueDate: String(project.dueDate).slice(0, 10),
            status: project.status,
            teamId: project.team?._id || project.team
        });
        setEditingProjectId(project._id);
        setFormOpen(true);
        setNotice(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const cancelEdit = () => {
        setFormData(emptyProject);
        setEditingProjectId(null);
        setFormOpen(false);
    };

    const handleDelete = async (project) => {
        if (!window.confirm(`Delete "${project.projectName}"?`)) {
            return;
        }

        setNotice(null);

        try {
            const response = await API.delete(`/projects/${project._id}`);
            setProjects((currentProjects) =>
                currentProjects.filter((item) => item._id !== project._id)
            );
            setNotice({ type: "success", text: response.data.message });
        } catch (error) {
            setNotice({ type: "error", text: getErrorMessage(error, "Could not delete project") });
        }
    };

    return (
        <main className="projects-page">
            <div className="projects-content">
                <header className="projects-heading">
                    <div>
                        <p className="projects-eyebrow">Plan and deliver</p>
                        <h1>Project Management</h1>
                        <p>Projects are shared with members of their associated team.</p>
                    </div>
                    <button
                        className="project-primary-button"
                        type="button"
                        onClick={() => {
                            setFormData(emptyProject);
                            setEditingProjectId(null);
                            setFormOpen(!formOpen);
                            setNotice(null);
                        }}
                    >
                        {formOpen && !editingProjectId ? "Close Form" : "Create Project"}
                    </button>
                </header>

                {notice && (
                    <p className={`projects-notice projects-notice-${notice.type}`} role={notice.type === "error" ? "alert" : "status"}>
                        {notice.text}
                    </p>
                )}

                {formOpen && (
                    <section className="project-form-card" aria-labelledby="project-form-heading">
                        <h2 id="project-form-heading">
                            {editingProjectId ? "Edit project" : "Create a project"}
                        </h2>
                        <form className="project-form" onSubmit={handleSubmit}>
                            <div className="project-form-field">
                                <label htmlFor="project-name">Project name</label>
                                <input
                                    id="project-name"
                                    name="projectName"
                                    value={formData.projectName}
                                    onChange={handleChange}
                                    placeholder="e.g. Website redesign"
                                    required
                                />
                            </div>

                            <div className="project-form-field">
                                <label htmlFor="project-description">Description</label>
                                <textarea
                                    id="project-description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe the project"
                                    rows="3"
                                />
                            </div>

                            <div className="project-form-row">
                                <div className="project-form-field">
                                    <label htmlFor="project-start-date">Start date</label>
                                    <input
                                        id="project-start-date"
                                        name="startDate"
                                        type="date"
                                        value={formData.startDate}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="project-form-field">
                                    <label htmlFor="project-due-date">Due date</label>
                                    <input
                                        id="project-due-date"
                                        name="dueDate"
                                        type="date"
                                        min={formData.startDate || undefined}
                                        value={formData.dueDate}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="project-form-row">
                                <div className="project-form-field">
                                    <label htmlFor="project-status">Status</label>
                                    <select
                                        id="project-status"
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                    >
                                        <option value="Planning">Planning</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="On Hold">On Hold</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>
                                <div className="project-form-field">
                                    <label htmlFor="project-team">Team</label>
                                    <select
                                        id="project-team"
                                        name="teamId"
                                        value={formData.teamId}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">Select a team</option>
                                        {teams.map((team) => (
                                            <option key={team._id} value={team._id}>
                                                {team.teamName}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {teams.length === 0 && (
                                <p className="project-form-hint">
                                    Join or create a team before creating a project.
                                </p>
                            )}
                            {formData.teamId && !isTeamLeader(teams.find((team) => team._id === formData.teamId)) && (
                                <p className="project-form-hint">
                                    Only that team&apos;s leader can create or edit its projects.
                                </p>
                            )}

                            <div className="project-form-actions">
                                <button
                                    className="project-primary-button"
                                    type="submit"
                                    disabled={saving || !teams.some((team) => team._id === formData.teamId && isTeamLeader(team))}
                                >
                                    {saving ? "Saving..." : editingProjectId ? "Save Changes" : "Create Project"}
                                </button>
                                <button
                                    className="project-secondary-button"
                                    type="button"
                                    onClick={cancelEdit}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                <section className="projects-list-section" aria-labelledby="my-projects-heading">
                    <div className="projects-list-heading">
                        <div>
                            <h2 id="my-projects-heading">My projects</h2>
                            <p>Projects belonging to your teams.</p>
                        </div>
                        <span className="project-count">{projects.length}</span>
                    </div>

                    {loading ? (
                        <p className="projects-empty-state">Loading projects...</p>
                    ) : projects.length === 0 ? (
                        <p className="projects-empty-state">
                            No projects yet. Create one for a team you lead.
                        </p>
                    ) : (
                        <div className="project-card-grid">
                            {projects.map((project) => {
                                const projectTeam = project.team;
                                const isLeader = isTeamLeader(projectTeam);

                                return (
                                    <article className="project-card" key={project._id}>
                                        <div className="project-card-heading">
                                            <div>
                                                <h3>{project.projectName}</h3>
                                                <p className="project-id">Project ID: {project._id}</p>
                                            </div>
                                            <span className={`project-status project-status-${project.status.toLowerCase().replaceAll(" ", "-")}`}>
                                                {project.status}
                                            </span>
                                        </div>

                                        {project.description && (
                                            <p className="project-description">{project.description}</p>
                                        )}

                                        <dl className="project-details">
                                            <div>
                                                <dt>Team</dt>
                                                <dd>{projectTeam?.teamName || "Team unavailable"}</dd>
                                            </div>
                                            <div>
                                                <dt>Start date</dt>
                                                <dd>{formatProjectDate(project.startDate)}</dd>
                                            </div>
                                            <div>
                                                <dt>Due date</dt>
                                                <dd>{formatProjectDate(project.dueDate)}</dd>
                                            </div>
                                        </dl>

                                        <div className="project-members">
                                            <h4>Team members</h4>
                                            <div className="project-member-list">
                                                {(projectTeam?.members || []).map((member) => (
                                                    <span className="project-member" key={member._id}>
                                                        {member.name || member.email}
                                                    </span>
                                                ))}
                                                {!projectTeam?.members?.length && <span>No members listed</span>}
                                            </div>
                                        </div>

                                        {isLeader && (
                                            <div className="project-card-actions">
                                                <button
                                                    className="project-secondary-button"
                                                    type="button"
                                                    onClick={() => handleEdit(project)}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    className="project-danger-button"
                                                    type="button"
                                                    onClick={() => handleDelete(project)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}

export default Projects;
