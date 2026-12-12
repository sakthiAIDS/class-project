import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import API from "../components/api";
import "./team.css";

const emptyTeam = {
    teamName: "",
    description: ""
};

function getErrorMessage(error, fallback) {
    return error.response?.data?.message || error.message || fallback;
}

function Team() {
    const [teams, setTeams] = useState([]);
    const [invitations, setInvitations] = useState([]);
    const [currentUserId, setCurrentUserId] = useState("");
    const [formData, setFormData] = useState(emptyTeam);
    const [editingTeamId, setEditingTeamId] = useState(null);
    const [inviteTeamId, setInviteTeamId] = useState(null);
    const [inviteEmail, setInviteEmail] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState(null);

    const loadTeams = async () => {
        try {
            const response = await API.get("/teams");
            setTeams(response.data.data);
        } catch (error) {
            setNotice({ type: "error", text: getErrorMessage(error, "Could not load teams") });
        } finally {
            setLoading(false);
        }
    };

    const loadInvitations = async () => {
        try {
            const response = await API.get("/invitations/received");
            setInvitations(response.data.data);
        } catch (error) {
            setNotice({ type: "error", text: getErrorMessage(error, "Could not load invitations") });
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

        loadTeams();
        loadInvitations();
    }, []);

    const isTeamLeader = (team) =>
        String(team.teamLeader?._id || team.teamLeader) === currentUserId;

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setNotice(null);

        try {
            const response = editingTeamId
                ? await API.put(`/teams/${editingTeamId}`, formData)
                : await API.post("/teams", formData);
            const savedTeam = response.data.data;

            if (editingTeamId) {
                setTeams((currentTeams) =>
                    currentTeams.map((team) => team._id === editingTeamId ? savedTeam : team)
                );
            } else {
                setTeams((currentTeams) => [savedTeam, ...currentTeams]);
            }

            setNotice({ type: "success", text: response.data.message });
            setFormData(emptyTeam);
            setEditingTeamId(null);
        } catch (error) {
            setNotice({ type: "error", text: getErrorMessage(error, "Could not save team") });
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (team) => {
        setFormData({
            teamName: team.teamName,
            description: team.description || ""
        });
        setEditingTeamId(team._id);
        setNotice(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const cancelEdit = () => {
        setFormData(emptyTeam);
        setEditingTeamId(null);
    };

    const handleDelete = async (team) => {
        if (!window.confirm(`Delete "${team.teamName}" and its projects?`)) {
            return;
        }

        setNotice(null);

        try {
            const response = await API.delete(`/teams/${team._id}`);
            setTeams((currentTeams) => currentTeams.filter((item) => item._id !== team._id));
            setNotice({ type: "success", text: response.data.message });
        } catch (error) {
            setNotice({ type: "error", text: getErrorMessage(error, "Could not delete team") });
        }
    };

    const handleInvite = async (event, teamId) => {
        event.preventDefault();
        setNotice(null);

        try {
            const response = await API.post("/invitations", {
                teamId,
                receiverEmail: inviteEmail
            });
            setNotice({ type: "success", text: response.data.message });
            setInviteEmail("");
            setInviteTeamId(null);
        } catch (error) {
            setNotice({ type: "error", text: getErrorMessage(error, "Could not send invitation") });
        }
    };

    const handleInvitationResponse = async (invitation, status) => {
        setNotice(null);

        try {
            const response = await API.put(`/invitations/${invitation._id}`, { status });
            setInvitations((currentInvitations) =>
                currentInvitations.filter((item) => item._id !== invitation._id)
            );
            setNotice({ type: "success", text: response.data.message });

            if (status === "Accepted") {
                await loadTeams();
            }
        } catch (error) {
            setNotice({ type: "error", text: getErrorMessage(error, "Could not update invitation") });
        }
    };

    return (
        <main className="team-page">
            <div className="team-content">
                <header className="team-page-heading">
                    <p className="team-eyebrow">Work together</p>
                    <h1>Team Management</h1>
                    <p>Create teams, invite colleagues, and manage shared work.</p>
                </header>

                {notice && (
                    <p className={`team-notice team-notice-${notice.type}`} role={notice.type === "error" ? "alert" : "status"}>
                        {notice.text}
                    </p>
                )}

                <section className="team-form-card" aria-labelledby="team-form-heading">
                    <div className="team-section-heading">
                        <div>
                            <h2 id="team-form-heading">{editingTeamId ? "Edit team" : "Create a team"}</h2>
                            <p>A new team starts with you as its leader and first member.</p>
                        </div>
                    </div>
                    <form className="team-form" onSubmit={handleSubmit}>
                        <div className="team-form-field">
                            <label htmlFor="team-name">Team name</label>
                            <input
                                id="team-name"
                                name="teamName"
                                value={formData.teamName}
                                onChange={handleChange}
                                placeholder="e.g. Product team"
                                required
                            />
                        </div>
                        <div className="team-form-field">
                            <label htmlFor="team-description">Description</label>
                            <textarea
                                id="team-description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="What will this team work on?"
                                rows="3"
                            />
                        </div>
                        <div className="team-form-actions">
                            <button className="team-primary-button" type="submit" disabled={saving}>
                                {saving ? "Saving..." : editingTeamId ? "Save Changes" : "Create Team"}
                            </button>
                            {editingTeamId && (
                                <button className="team-secondary-button" type="button" onClick={cancelEdit}>
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                <section className="team-section" aria-labelledby="invitation-heading">
                    <div className="team-section-heading">
                        <div>
                            <h2 id="invitation-heading">Pending invitations</h2>
                            <p>Invitations sent to your account.</p>
                        </div>
                        <span className="team-count">{invitations.length}</span>
                    </div>

                    {invitations.length === 0 ? (
                        <p className="team-empty-state">You have no pending invitations.</p>
                    ) : (
                        <div className="team-invitation-list">
                            {invitations.map((invitation) => (
                                <article className="team-invitation-card" key={invitation._id}>
                                    <div>
                                        <h3>{invitation.team?.teamName || "Team invitation"}</h3>
                                        <p>
                                            Invited by {invitation.sender?.name || "A team leader"}
                                            {invitation.sender?.email ? ` (${invitation.sender.email})` : ""}
                                        </p>
                                    </div>
                                    <div className="team-card-actions">
                                        <button
                                            className="team-primary-button"
                                            type="button"
                                            onClick={() => handleInvitationResponse(invitation, "Accepted")}
                                        >
                                            Accept
                                        </button>
                                        <button
                                            className="team-danger-button"
                                            type="button"
                                            onClick={() => handleInvitationResponse(invitation, "Rejected")}
                                        >
                                            Reject
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <section className="team-section" aria-labelledby="my-teams-heading">
                    <div className="team-section-heading">
                        <div>
                            <h2 id="my-teams-heading">My teams</h2>
                            <p>Teams you lead or belong to.</p>
                        </div>
                        <span className="team-count">{teams.length}</span>
                    </div>

                    {loading ? (
                        <p className="team-empty-state">Loading your teams...</p>
                    ) : teams.length === 0 ? (
                        <p className="team-empty-state">You are not in any teams yet. Create one above or accept an invitation.</p>
                    ) : (
                        <div className="team-card-grid">
                            {teams.map((team) => (
                                <article className="team-card" key={team._id}>
                                    <div className="team-card-heading">
                                        <div>
                                            <h3>{team.teamName}</h3>
                                            <p className="team-id">Team ID: {team._id}</p>
                                        </div>
                                        <span className="team-role">
                                            {isTeamLeader(team) ? "Team Leader" : "Member"}
                                        </span>
                                    </div>
                                    {team.description && <p className="team-description">{team.description}</p>}

                                    <div className="team-detail">
                                        <h4>Team leader</h4>
                                        <p>{team.teamLeader?.name || "Unknown"}{team.teamLeader?.email ? ` · ${team.teamLeader.email}` : ""}</p>
                                    </div>

                                    <div className="team-detail">
                                        <h4>Members ({team.members?.length || 0})</h4>
                                        <ul className="team-member-list">
                                            {(team.members || []).map((member) => (
                                                <li key={member._id}>
                                                    <span>{member.name}</span>
                                                    {member.email && <span>{member.email}</span>}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    {isTeamLeader(team) && (
                                        <>
                                            <div className="team-card-actions">
                                                <button
                                                    className="team-secondary-button"
                                                    type="button"
                                                    onClick={() => handleEdit(team)}
                                                >
                                                    Edit Team
                                                </button>
                                                <button
                                                    className="team-danger-button"
                                                    type="button"
                                                    onClick={() => handleDelete(team)}
                                                >
                                                    Delete Team
                                                </button>
                                                <button
                                                    className="team-secondary-button"
                                                    type="button"
                                                    onClick={() => {
                                                        setInviteTeamId(inviteTeamId === team._id ? null : team._id);
                                                        setInviteEmail("");
                                                    }}
                                                >
                                                    Invite Member
                                                </button>
                                            </div>

                                            {inviteTeamId === team._id && (
                                                <form className="team-invite-form" onSubmit={(event) => handleInvite(event, team._id)}>
                                                    <label htmlFor={`invite-email-${team._id}`}>Registered user's email</label>
                                                    <div className="team-invite-row">
                                                        <input
                                                            id={`invite-email-${team._id}`}
                                                            type="email"
                                                            value={inviteEmail}
                                                            onChange={(event) => setInviteEmail(event.target.value)}
                                                            placeholder="name@example.com"
                                                            required
                                                        />
                                                        <button className="team-primary-button" type="submit">
                                                            Send Invitation
                                                        </button>
                                                    </div>
                                                </form>
                                            )}
                                        </>
                                    )}
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}

export default Team;
