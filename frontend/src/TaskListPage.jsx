// src/TaskListPage.jsx
import { useEffect, useState } from "react";
import TaskForm from "./TaskForm";
import { API_URL } from "./api";

export default function TaskListPage() {
  const [tasks, setTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(`${API_URL}/tasks`);
      if (!res.ok) throw new Error("Failed to fetch tasks");
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      setError("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleCreate = async (payload) => {
    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create task");
      await fetchTasks();
    } catch (err) {
      setError("Failed to create task");
    }
  };

  const handleUpdate = async (id, payload) => {
    try {
      const res = await fetch(`${API_URL}/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update task");
      setEditingTask(null);
      await fetchTasks();
    } catch (err) {
      setError("Failed to update task");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      const res = await fetch(`${API_URL}/tasks/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete task");
      await fetchTasks();
    } catch (err) {
      setError("Failed to delete task");
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: "16px" }}>
      <h1>Tasks</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {loading && <p>Loading...</p>}

      <h2>Create Task</h2>
      <TaskForm onSubmit={handleCreate} />

      <h2 style={{ marginTop: "24px" }}>Existing Tasks</h2>
      {tasks.length === 0 && <p>No tasks yet.</p>}

      {tasks.map((task) => (
        <div
          key={task.id}
          style={{
            border: "1px solid #ddd",
            padding: "8px",
            marginBottom: "8px",
            borderRadius: "4px",
          }}
        >
          {editingTask?.id === task.id ? (
            <TaskForm
              initialValues={task}
              onSubmit={(payload) => handleUpdate(task.id, payload)}
              onCancel={() => setEditingTask(null)}
            />
          ) : (
            <>
              <strong>{task.title}</strong>
              {task.description && <p>{task.description}</p>}
              <button onClick={() => setEditingTask(task)}>Edit</button>
              <button
                onClick={() => handleDelete(task.id)}
                style={{ marginLeft: "8px" }}
              >
                Delete
              </button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
