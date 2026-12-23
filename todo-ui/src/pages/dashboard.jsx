import { useContext, useEffect, useMemo, useState } from "react";
import { AuthContext } from "../context/authContext";
import apiClient from "../api/apiClient";

const Dashboard = () => {
    const { logout } = useContext(AuthContext);
    const [tasks, setTasks] = useState([]);
    const [form, setForm] = useState({ title: "", description: "", dueDate: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");

    const loadTasks = async () => {
        try {
            const { data } = await apiClient.get("/tasks");
            setTasks(data);
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Unable to load tasks.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let cancelled = false;

        apiClient
            .get("/tasks")
            .then(({ data }) => {
                if (!cancelled) setTasks(data);
            })
            .catch((requestError) => {
                if (!cancelled) {
                    setError(requestError.response?.data?.message || "Unable to load tasks.");
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const handleChange = (event) => {
        setForm((current) => ({
            ...current,
            [event.target.name]: event.target.value
        }));
    };

    const saveTask = async (event) => {
        event.preventDefault();
        setError("");

        if (!form.title.trim()) {
            setError("Task title is required.");
            return;
        }

        setSubmitting(true);
        try {
            const payload = {
                title: form.title.trim(),
                description: form.description.trim(),
                dueDate: form.dueDate || undefined
            };
            if (editingId) {
                await apiClient.put(`/tasks/${editingId}`, payload);
            } else {
                await apiClient.post("/tasks", payload);
            }
            setForm({ title: "", description: "", dueDate: "" });
            setEditingId(null);
            await loadTasks();
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Unable to save task.");
        } finally {
            setSubmitting(false);
        }
    };

    const startEditing = (task) => {
        setEditingId(task._id);
        setForm({
            title: task.title,
            description: task.description || "",
            dueDate: task.dueDate
                ? new Date(task.dueDate).toISOString().slice(0, 16)
                : ""
        });
        setError("");
    };

    const cancelEditing = () => {
        setEditingId(null);
        setForm({ title: "", description: "", dueDate: "" });
    };

    const toggleTask = async (task) => {
        try {
            await apiClient.patch(`/tasks/${task._id}`, { isCompleted: !task.isCompleted });
            await loadTasks();
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Unable to update task.");
        }
    };

    const deleteTask = async (taskId) => {
        try {
            await apiClient.delete(`/tasks/${taskId}`);
            await loadTasks();
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Unable to delete task.");
        }
    };

    const filteredTasks = useMemo(() => {
        const query = search.trim().toLowerCase();
        return tasks.filter((task) => {
            const matchesFilter =
                filter === "all" ||
                (filter === "completed" && task.isCompleted);
            const matchesSearch =
                !query ||
                task.title.toLowerCase().includes(query) ||
                task.description?.toLowerCase().includes(query);
            return matchesFilter && matchesSearch;
        });
    }, [filter, search, tasks]);

    const formatDueDate = (dueDate) => {
        if (!dueDate) return "";
        return new Intl.DateTimeFormat("en", {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit"
        }).format(new Date(dueDate));
    };

    return (
        <main className="dashboard-shell">
            <aside className="dashboard-sidebar">
                <div className="dashboard-brand">
                    <span className="dashboard-brand-mark">T</span>
                    <span>Taskly</span>
                </div>

                <nav className="dashboard-nav" aria-label="Task filters">
                    <button type="button" onClick={() => document.getElementById("enter-tasks")?.scrollIntoView({ behavior: "smooth" })}>
                        <span>Enter tasks</span>
                    </button>
                    <button type="button" className={filter === "all" ? "active" : ""} onClick={() => { setFilter("all"); document.getElementById("all-tasks")?.scrollIntoView({ behavior: "smooth" }); }}>
                        <span>All tasks</span><strong>{tasks.length}</strong>
                    </button>
                    <button type="button" className={filter === "completed" ? "active" : ""} onClick={() => { setFilter("completed"); document.getElementById("all-tasks")?.scrollIntoView({ behavior: "smooth" }); }}>
                        <span>Completed</span><strong>{tasks.filter((task) => task.isCompleted).length}</strong>
                    </button>
                </nav>

                <button type="button" className="dashboard-logout" onClick={logout}>Sign out</button>
            </aside>

            <section className="dashboard-content">
                <header className="dashboard-header">
                    <div>
                        <p className="dashboard-eyebrow">Workspace</p>
                        <h1>My tasks</h1>
                    </div>
                    <label className="task-search">
                        <span className="sr-only">Search tasks</span>
                        <input
                            type="search"
                            placeholder="Search tasks"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </label>
                </header>

                <section className="task-workspace" aria-label="Task manager">
                    <form id="enter-tasks" className="task-form" onSubmit={saveTask}>
                        <div className="task-form-heading">
                            <div>
                                <p className="task-form-label">{editingId ? "Editing task" : "New task"}</p>
                                <h2>{editingId ? "Update details" : "Add to your list"}</h2>
                            </div>
                            {editingId && (
                                <button type="button" className="task-cancel" onClick={cancelEditing}>Cancel</button>
                            )}
                        </div>
                        <label>
                            <span>Title</span>
                            <input
                                name="title"
                                type="text"
                                placeholder="What needs to be done?"
                                value={form.title}
                                onChange={handleChange}
                            />
                        </label>
                        <label>
                            <span>Description</span>
                            <input
                                name="description"
                                type="text"
                                placeholder="Add a short note"
                                value={form.description}
                                onChange={handleChange}
                            />
                        </label>
                        <label>
                            <span>Due date</span>
                            <input
                                name="dueDate"
                                type="datetime-local"
                                value={form.dueDate}
                                onChange={handleChange}
                            />
                        </label>
                        <button type="submit" className="task-save" disabled={submitting}>
                            {submitting ? "Saving..." : editingId ? "Save changes" : "Create task"}
                        </button>
                    </form>

                    <div id="all-tasks" className="task-panel">
                        <div className="task-panel-heading">
                            <h2>{filter === "completed" ? "Completed" : "All tasks"}</h2>
                            <span>{filteredTasks.length} {filteredTasks.length === 1 ? "task" : "tasks"}</span>
                        </div>

                        {error && <p className="auth-error" role="alert">{error}</p>}
                        {loading ? (
                            <p className="task-empty">Loading tasks...</p>
                        ) : filteredTasks.length === 0 ? (
                            <div className="task-empty">
                                <strong>No tasks here</strong>
                                <p>{search ? "Try a different search." : "Create a task to get started."}</p>
                            </div>
                        ) : (
                            <ul className="task-list">
                                {filteredTasks.map((task) => (
                                    <li key={task._id} className={task.isCompleted ? "task-complete" : ""}>
                                        <button
                                            type="button"
                                            className="task-checkbox"
                                            onClick={() => toggleTask(task)}
                                            aria-label={task.isCompleted ? "Mark task incomplete" : "Mark task complete"}
                                            aria-pressed={task.isCompleted}
                                        >
                                            {task.isCompleted ? "✓" : ""}
                                        </button>
                                        <div className="task-copy">
                                            <strong>{task.title}</strong>
                                            {task.description && <p>{task.description}</p>}
                                        </div>
                                        {task.dueDate && <time>{formatDueDate(task.dueDate)}</time>}
                                        <div className="task-actions">
                                            <button type="button" className="task-edit" onClick={() => startEditing(task)}>Edit</button>
                                            <button type="button" className="task-delete" onClick={() => deleteTask(task._id)}>Delete</button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </section>
            </section>
        </main>
    );
};

export default Dashboard;