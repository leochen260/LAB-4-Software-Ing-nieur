// components/CategoryList.jsx
import { useEffect, useState } from "react";
import PropTypes from "prop-types";

// Une ligne de la liste : nom + usage + bouton Delete
function CategoryItem({ category, onDelete }) {
  return (
    <li>
      <div className="info">
        <strong>{category.name}</strong> <span className="badge">{category.usage}</span>
        {category.description && <div><small>{category.description}</small></div>}
      </div>
      <button className="delete" onClick={() => onDelete(category._id)}>Delete</button>
    </li>
  );
}

CategoryItem.propTypes = {
  category: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    usage: PropTypes.oneOf(["desktop", "laptop", "gaming"]).isRequired,
    description: PropTypes.string,
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default function CategoryList() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // GET /api/categories au chargement du composant
  useEffect(() => {
    fetch("/api/categories")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setCategories(data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // DELETE /api/categories/:id puis retrait de l'élément sans recharger la page
  async function handleDelete(id) {
    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setCategories((prev) => prev.filter((c) => c._id !== id));
    } catch (e) {
      setError(`Delete failed: ${e.message}`);
    }
  }

  if (loading) return <p>Loading categories...</p>;

  return (
    <>
      {error && <p className="error">Error: {error}</p>}
      {categories.length === 0 ? (
        <p>No categories yet.</p>
      ) : (
        <ul>
          {categories.map((c) => (
            <CategoryItem key={c._id} category={c} onDelete={handleDelete} />
          ))}
        </ul>
      )}
    </>
  );
}
