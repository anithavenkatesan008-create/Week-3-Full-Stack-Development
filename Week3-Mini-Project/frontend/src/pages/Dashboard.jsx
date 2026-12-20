
import { useEffect, useState } from "react";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import {
    Plus,
    Trash2,
    CheckCircle,
    Clock,
    ListTodo,
    LogOut,
    Pencil,
    X
} from "lucide-react";

function Dashboard() {
    const { user, logout } = useAuth();

    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("Medium");
    const [filter, setFilter] = useState("All");
    const [message, setMessage] = useState("");

    const [editingTask, setEditingTask] = useState(null);

    const loadTasks = async () => {
        try {
            const response = await API.get("/tasks");
            setTasks(response.data);
        } catch (error) {
            setMessage("Unable to load tasks");
        }
    };

    useEffect(() => {
        loadTasks();
    }, []);

    const addTask = async (e) => {
        e.preventDefault();

        if (!title.trim()) {
            setMessage("Please enter a task title");
            return;
        }

        try {
            await API.post("/tasks", {
                title,
                description,
                priority
            });

            setTitle("");
            setDescription("");
            setPriority("Medium");
            setMessage("Task added successfully!");

            loadTasks();
        } catch (error) {
            setMessage("Failed to add task");
        }
    };

    const startEditing = (task) => {
        setEditingTask(task);
        setTitle(task.title);
        setDescription(task.description || "");
        setPriority(task.priority || "Medium");
        setMessage("");
    };

    const cancelEditing = () => {
        setEditingTask(null);
        setTitle("");
        setDescription("");
        setPriority("Medium");
    };

    const saveTask = async (e) => {
        e.preventDefault();

        if (!title.trim()) {
            setMessage("Please enter a task title");
            return;
        }

        try {
            await API.put(`/tasks/${editingTask._id}`, {
                title,
                description,
                priority
            });

            setMessage("Task updated successfully!");

            cancelEditing();
            loadTasks();
        } catch (error) {
            setMessage("Failed to update task");
        }
    };

    const toggleTask = async (task) => {
        try {
            const newStatus =
                task.status === "Completed" ? "Pending" : "Completed";

            await API.put(`/tasks/${task._id}`, {
                status: newStatus
            });

            loadTasks();
        } catch (error) {
            setMessage("Unable to update task");
        }
    };

    const deleteTask = async (id) => {
        try {
            await API.delete(`/tasks/${id}`);

            if (editingTask?._id === id) {
                cancelEditing();
            }

            loadTasks();
            setMessage("Task deleted successfully!");
        } catch (error) {
            setMessage("Unable to delete task");
        }
    };

    const handleLogout = () => {
        logout();
    };

    const filteredTasks = tasks.filter((task) => {
        if (filter === "Pending") return task.status === "Pending";
        if (filter === "Completed") return task.status === "Completed";
        return true;
    });

    const completedCount = tasks.filter(
        (task) => task.status === "Completed"
    ).length;

    const pendingCount = tasks.length - completedCount;

    return (
        <div className="dashboard">

            <header className="dashboard-header">
                <div>
                    <h1>TaskFlow</h1>
                    <p>Manage your work, one task at a time.</p>
                </div>

                <div className="user-section">
                    <span>Welcome, {user?.name}</span>

                    <button onClick={handleLogout}>
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </header>

            <main className="dashboard-content">

                <h2>Your Dashboard</h2>
                <p>Stay organized and get things done!</p>

                <div className="stats-container">

                    <div className="stat-card">
                        <ListTodo />
                        <h3>{tasks.length}</h3>
                        <p>Total Tasks</p>
                    </div>

                    <div className="stat-card">
                        <Clock />
                        <h3>{pendingCount}</h3>
                        <p>Pending Tasks</p>
                    </div>

                    <div className="stat-card">
                        <CheckCircle />
                        <h3>{completedCount}</h3>
                        <p>Completed Tasks</p>
                    </div>

                </div>

                <section className="task-form-card">

                    <h2>
                        {editingTask ? (
                            <><Pencil size={20} /> Edit Task</>
                        ) : (
                            <><Plus size={20} /> Add New Task</>
                        )}
                    </h2>

                    <form onSubmit={editingTask ? saveTask : addTask}>

                        <input
                            type="text"
                            placeholder="Task title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />

                        <textarea
                            placeholder="Task description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />

                        <select
                            value={priority}
                            onChange={(e) => setPriority(e.target.value)}
                        >
                            <option value="Low">Low Priority</option>
                            <option value="Medium">Medium Priority</option>
                            <option value="High">High Priority</option>
                        </select>

                        <button type="submit">
                            {editingTask ? "Save Changes" : (
                                <><Plus size={18} /> Add Task</>
                            )}
                        </button>

                        {editingTask && (
                            <button
                                type="button"
                                onClick={cancelEditing}
                            >
                                <X size={18} /> Cancel
                            </button>
                        )}

                    </form>
                </section>

                <section className="tasks-section">

                    <div className="tasks-heading">
                        <h2>My Tasks</h2>

                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        >
                            <option value="All">All Tasks</option>
                            <option value="Pending">Pending</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>

                    {message && (
                        <p className="dashboard-message">{message}</p>
                    )}

                    {filteredTasks.length === 0 ? (
                        <p className="empty-message">
                            No tasks found. Add your first task!
                        </p>
                    ) : (
                        filteredTasks.map((task) => (

                            <div className="task-card" key={task._id}>

                                <div className="task-details">
                                    <h3>{task.title}</h3>
                                    <p>{task.description}</p>

                                    <span>{task.priority} Priority</span>
                                    <span className="task-status">
                                        {task.status}
                                    </span>
                                </div>

                                <div className="task-actions">

                                    <button
                                        onClick={() => startEditing(task)}
                                    >
                                        <Pencil size={17} />
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => toggleTask(task)}
                                    >
                                        <CheckCircle size={17} />
                                        {task.status === "Completed"
                                            ? "Mark Pending"
                                            : "Complete"}
                                    </button>

                                    <button
                                        className="delete-button"
                                        onClick={() => deleteTask(task._id)}
                                    >
                                        <Trash2 size={17} />
                                        Delete
                                    </button>

                                </div>

                            </div>

                        ))
                    )}

                </section>

            </main>
        </div>
    );
}

export default Dashboard;
