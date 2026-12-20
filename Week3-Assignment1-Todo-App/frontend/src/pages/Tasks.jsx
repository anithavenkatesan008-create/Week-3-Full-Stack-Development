
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  Trash2,
  LogOut,
  Plus,
  ListTodo,
  Clock3,
  CircleCheck
} from "lucide-react";
import API from "../api/axios";
import "./Tasks.css";

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const loadTasks = async () => {
    try {
      const response = await API.get("/tasks");
      setTasks(response.data);
    } catch (error) {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      await API.post("/tasks", { title, description });
      setTitle("");
      setDescription("");
      setMessage("Task added successfully!");
      loadTasks();
    } catch (error) {
      setMessage("Unable to add task.");
    }
  };

  const toggleTask = async (task) => {
    try {
      await API.put(`/tasks/${task._id}`, {
        completed: !task.completed
      });
      loadTasks();
    } catch (error) {
      setMessage("Unable to update task.");
    }
  };

  const deleteTask = async (id) => {
    try {
      await API.delete(`/tasks/${id}`);
      setMessage("Task deleted successfully!");
      loadTasks();
    } catch (error) {
      setMessage("Unable to delete task.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const completedCount = tasks.filter(
    (task) => task.completed
  ).length;

  const pendingCount = tasks.length - completedCount;

  return (
    <div className="dashboard">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <ListTodo size={25} />
          </div>
          <span>TaskFlow</span>
        </div>

        <div className="sidebar-label">MENU</div>

        <div className="nav-item active">
          <ListTodo size={19} />
          My Tasks
        </div>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">
              {(user.name || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user.name || "User"}</strong>
              <small>Personal Workspace</small>
            </div>
          </div>

          <button className="logout-btn" onClick={logout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <span className="welcome-label">MY WORKSPACE</span>
            <h1>Hello, {user.name || "there"}!</h1>
            <p>Let's make today productive.</p>
          </div>

          <div className="date-badge">
            <span>YOUR TASKS</span>
            <strong>{tasks.length} Total</strong>
          </div>
        </header>

        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon total-icon">
              <ListTodo size={23} />
            </div>
            <div>
              <span>Total Tasks</span>
              <h2>{tasks.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon pending-icon">
              <Clock3 size={23} />
            </div>
            <div>
              <span>Pending</span>
              <h2>{pendingCount}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon completed-icon">
              <CircleCheck size={23} />
            </div>
            <div>
              <span>Completed</span>
              <h2>{completedCount}</h2>
            </div>
          </div>

        </section>

        <section className="content-grid">

          <div className="add-card">
            <div className="section-heading">
              <div>
                <span className="section-label">NEW TASK</span>
                <h2>Create a task</h2>
                <p>Add something you want to accomplish.</p>
              </div>
              <div className="plus-icon">
                <Plus size={23} />
              </div>
            </div>

            <form onSubmit={addTask}>
              <label>Task title</label>
              <input
                type="text"
                placeholder="What needs to be done?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <label>Description</label>
              <textarea
                placeholder="Add a few details about your task..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="4"
              />

              <button type="submit" className="add-button">
                <Plus size={19} />
                Add Task
              </button>
            </form>

            {message && (
              <p className="message">{message}</p>
            )}
          </div>

          <div className="tasks-section">
            <div className="tasks-heading">
              <div>
                <span className="section-label">YOUR WORK</span>
                <h2>My Tasks</h2>
              </div>
              <span className="task-count">
                {tasks.length} Tasks
              </span>
            </div>

            {tasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <ListTodo size={35} />
                </div>
                <h3>No tasks yet</h3>
                <p>Create your first task and start getting things done!</p>
              </div>
            ) : (
              <div className="task-list">
                {tasks.map((task) => (
                  <div
                    className={`task-card ${
                      task.completed ? "task-done" : ""
                    }`}
                    key={task._id}
                  >
                    <div className="task-main">
                      <div className="task-check">
                        {task.completed && <Check size={17} />}
                      </div>

                      <div className="task-details">
                        <h3>{task.title}</h3>
                        <p>
                          {task.description || "No description provided"}
                        </p>
                        <span className={
                          task.completed
                            ? "status completed-status"
                            : "status pending-status"
                        }>
                          {task.completed ? "Completed" : "Pending"}
                        </span>
                      </div>
                    </div>

                    <div className="task-actions">
                      <button
                        className="complete-button"
                        onClick={() => toggleTask(task)}
                      >
                        {task.completed ? "Mark Pending" : "Complete"}
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => deleteTask(task._id)}
                        title="Delete task"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        </section>

        <footer className="dashboard-footer">
          Made for a more productive day.
        </footer>

      </main>
    </div>
  );
}

export default Tasks;
