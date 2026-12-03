// pages/CategoriesPage.jsx
import { Link } from "react-router-dom";
import CategoryList from "../components/CategoryList";

export default function CategoriesPage() {
  return (
    <div>
      <div className="page-head">
        <h2>Categories</h2>
        <Link to="/categories/new" className="button primary">New category</Link>
      </div>
      <CategoryList />
    </div>
  );
}
