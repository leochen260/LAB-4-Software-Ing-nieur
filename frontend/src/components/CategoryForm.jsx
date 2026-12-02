// components/CategoryForm.jsx
import { useState } from "react";
import PropTypes from "prop-types";

const USAGES = ["desktop", "laptop", "gaming"];

// Formulaire contrôlé : un useState par champ
export default function CategoryForm({ onCreated }) {
  const [name, setName] = useState("");
  const [usage, setUsage] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function resetForm() {
    setName("");
    setUsage("");
    setDescription("");
  }

  // POST /api/categories en JSON
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, usage, description }),
      });

      if (!res.ok) {
        // 400 (validation) ou 409 (nom déjà utilisé) : l'API renvoie { error }
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      const created = await res.json();
      resetForm();
      if (onCreated) onCreated(created);
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <p style={{ color: "red" }}>Error: {error}</p>}

      <div>
        <label htmlFor="category-name">Name</label>
        <input
          id="category-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="category-usage">Usage</label>
        <select
          id="category-usage"
          value={usage}
          onChange={(e) => setUsage(e.target.value)}
        >
          <option value="">-- Choose a usage --</option>
          {USAGES.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="category-description">Description</label>
        <textarea
          id="category-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <button type="submit" disabled={submitting}>
        {submitting ? "Creating..." : "Create"}
      </button>
    </form>
  );
}

CategoryForm.propTypes = {
  onCreated: PropTypes.func,
};
