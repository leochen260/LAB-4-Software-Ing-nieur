// pages/CategoriesPage.jsx
import { Link } from "react-router-dom";
import CategoryList from "../components/CategoryList";

export default function CategoriesPage() {
  return (
    <div>
      <h2>Categories</h2>
      <Link to="/categories/new">+ New category</Link>
      <CategoryList />
    </div>
  );
}
