// src/TaskForm.jsx
import { useState } from "react";

export default function TaskForm({ initialValues, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initialValues?.title || "");
  const [description, setDescription] = useState(
    initialValues?.description || ""
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({ title, description });
    if (!initialValues) {
      setTitle("");
      setDescription("");
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: "12px" }}>
      <div>
        <input
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={{ width: "100%", padding: "8px", marginBottom: "8px" }}
        />
      </div>
      <div>
        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ width: "100%", padding: "8px", marginBottom: "8px" }}
        />
      </div>
      <button type="submit">
        {initialValues ? "Update Task" : "Create Task"}
      </button>
      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          style={{ marginLeft: "8px" }}
        >
          Cancel
        </button>
      )}
    </form>
  );
}
