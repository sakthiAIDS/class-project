import { useEffect, useState } from "react";
import API from "../components/api";
import "./tasks.css";

const emptyTask = {
    title: "",
    description: "",
    dueDate: "",
    priority: "Medium"
};

function formatDueDate(dueDate) {
    const date = new Date(`${String(dueDate).slice(0, 10)}T00:00:00`);
    return date.toLocaleDateString();
}

function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [formData, setFormData] = useState(emptyTask);
    const [editingTaskId, setEditingTaskId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingTaskId, setDeletingTaskId] = useState(null);
    const [updatingStatusTaskId, setUpdatingStatusTaskId] = useState(null);
    const [notice, setNotice] = useState(null);

    const loadTasks = async () => {
        try {
            const response = await API.get("/tasks");
            setTasks(response.data.data);
        } catch (error) {
            setNotice({
                type: "error",
                text: error.response?.data?.message || error.message || "Could not load tasks"
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTasks();
    }, []);

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setNotice(null);
        setSaving(true);

        try {
            const response = editingTaskId
                ? await API.put(`/tasks/${editingTaskId}`, formData)
                : await API.post("/tasks", formData);
            const savedTask = response.data.data;

            if (editingTaskId) {
                setTasks((currentTasks) =>
                    currentTasks.map((task) => task._id === editingTaskId ? savedTask : task)
                );
            } else {
                setTasks((currentTasks) => [savedTask, ...currentTasks]);
            }

            setNotice({
                type: "success",
                text: editingTaskId ? "Task updated successfully" : "Task created successfully"
            });
            setFormData(emptyTask);
            setEditingTaskId(null);
        } catch (error) {
            setNotice({
                type: "error",
                text: error.response?.data?.message || error.message || "Could not save task"
            });
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (task) => {
        setFormData({
            title: task.title,
            description: task.description || "",
            dueDate: String(task.dueDate).slice(0, 10),
            priority: task.priority
        });
        setEditingTaskId(task._id);
        setNotice(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const cancelEdit = () => {
        setFormData(emptyTask);
        setEditingTaskId(null);
        setNotice(null);
    };

    const handleDelete = async (taskId) => {
        if (!window.confirm("Delete this task?")) {
            return;
        }

        setNotice(null);
        setDeletingTaskId(taskId);

        try {
            const response = await API.delete(`/tasks/${taskId}`);
            setTasks((currentTasks) => currentTasks.filter((task) => task._id !== taskId));

            if (editingTaskId === taskId) {
                setFormData(emptyTask);
                setEditingTaskId(null);
            }

            setNotice({
                type: "success",
                text: response.data.message || "Task deleted successfully"
            });
        } catch (error) {
            setNotice({
                type: "error",
                text: error.response?.data?.message || error.message || "Could not delete task"
            });
        } finally {
            setDeletingTaskId(null);
        }
    };

    const handleStatusToggle = async (task) => {
        const status = task.status === "Completed" ? "Pending" : "Completed";
        setNotice(null);
        setUpdatingStatusTaskId(task._id);

        try {
            const response = await API.patch(`/tasks/${task._id}/status`, { status });
            setTasks((currentTasks) =>
                currentTasks.map((currentTask) =>
                    currentTask._id === task._id ? response.data.data : currentTask
                )
            );
            setNotice({
                type: "success",
                text: response.data.message
            });
        } catch (error) {
            setNotice({
                type: "error",
                text: error.response?.data?.message || error.message || "Could not update task status"
            });
        } finally {
            setUpdatingStatusTaskId(null);
        }
    };

    return (
        <main className="tasks-page">
            <section className="tasks-content">
                <header className="tasks-heading">
                    <p className="tasks-eyebrow">Stay organized</p>
                    <h1>My Tasks</h1>
                    <p>Create tasks, set priorities, and keep track of due dates.</p>
                </header>

                <section className="task-form-card" aria-labelledby="task-form-heading">
                    <h2 id="task-form-heading">
                        {editingTaskId ? "Update task" : "Create a task"}
                    </h2>
                    <form onSubmit={handleSubmit} className="task-form">
                        <label htmlFor="task-title">Title</label>
                        <input
                            id="task-title"
                            name="title"
                            type="text"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="e.g. Prepare project report"
                            required
                        />

                        <label htmlFor="task-description">Description</label>
                        <textarea
                            id="task-description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Add a few details about this task"
                            rows="3"
                        />

                        <div className="task-form-row">
                            <div className="task-form-field">
                                <label htmlFor="task-due-date">Due date</label>
                                <input
                                    id="task-due-date"
                                    name="dueDate"
                                    type="date"
                                    value={formData.dueDate}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="task-form-field">
                                <label htmlFor="task-priority">Priority</label>
                                <select
                                    id="task-priority"
                                    name="priority"
                                    value={formData.priority}
                                    onChange={handleChange}
                                >
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                </select>
                            </div>
                        </div>

                        <div className="task-form-actions">
                            <button className="task-primary-button" type="submit" disabled={saving}>
                                {saving
                                    ? "Saving..."
                                    : editingTaskId ? "Save Changes" : "Create Task"}
                            </button>
                            {editingTaskId && (
                                <button
                                    className="task-secondary-button"
                                    type="button"
                                    onClick={cancelEdit}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                {notice && (
                    <p className={`tasks-notice tasks-notice-${notice.type}`} role={notice.type === "error" ? "alert" : "status"}>
                        {notice.text}
                    </p>
                )}

                <section className="task-list-section" aria-labelledby="task-list-heading">
                    <div className="task-list-heading">
                        <h2 id="task-list-heading">Your tasks</h2>
                        <span>{tasks.length} {tasks.length === 1 ? "task" : "tasks"}</span>
                    </div>

                    {loading ? (
                        <p className="tasks-empty-state">Loading your tasks...</p>
                    ) : tasks.length === 0 ? (
                        <p className="tasks-empty-state">No tasks yet. Create one above to get started.</p>
                    ) : (
                        <div className="task-list">
                            {tasks.map((task) => (
                                <article
                                    className={`task-card ${task.status === "Completed" ? "task-card-completed" : ""}`}
                                    key={task._id}
                                >
                                    <div className="task-card-content">
                                        <div className="task-card-title-row">
                                            <h3>{task.title}</h3>
                                            <span className={`task-priority task-priority-${task.priority.toLowerCase()}`}>
                                                {task.priority} priority
                                            </span>
                                            <span className={`task-status task-status-${(task.status || "Pending").toLowerCase()}`}>
                                                {task.status || "Pending"}
                                            </span>
                                        </div>
                                        {task.description && (
                                            <p className="task-description">{task.description}</p>
                                        )}
                                        <p className="task-due-date">
                                            Due {formatDueDate(task.dueDate)}
                                        </p>
                                    </div>
                                    <div className="task-card-actions">
                                        <button
                                            className="task-secondary-button"
                                            type="button"
                                            onClick={() => handleStatusToggle(task)}
                                            disabled={updatingStatusTaskId === task._id}
                                        >
                                            {updatingStatusTaskId === task._id
                                                ? "Updating..."
                                                : task.status === "Completed" ? "Mark Pending" : "Mark Completed"}
                                        </button>
                                        <button
                                            className="task-secondary-button"
                                            type="button"
                                            onClick={() => handleEdit(task)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className="task-delete-button"
                                            type="button"
                                            onClick={() => handleDelete(task._id)}
                                            disabled={deletingTaskId === task._id}
                                        >
                                            {deletingTaskId === task._id ? "Deleting..." : "Delete"}
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </section>
        </main>
    );
}

export default Tasks;
