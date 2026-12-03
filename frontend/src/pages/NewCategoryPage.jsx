// pages/NewCategoryPage.jsx
import { Link, useNavigate } from "react-router-dom";
import CategoryForm from "../components/CategoryForm";

export default function NewCategoryPage() {
  const navigate = useNavigate();

  return (
    <div>
      <h2>New category</h2>
      <Link to="/categories">← Back to categories</Link>
      {/* Après création, retour sur la liste */}
      <CategoryForm onCreated={() => navigate("/categories")} />
    </div>
  );
}
