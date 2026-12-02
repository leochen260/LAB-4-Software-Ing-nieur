import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Header from './components/Header'
import HomePage from './pages/HomePage'
import CategoriesPage from './pages/CategoriesPage'
import NewCategoryPage from './pages/NewCategoryPage'
import DoctorsPage from './pages/DoctorsPage'

function App() {
  return (
    <BrowserRouter>
      <Header />
      <nav>
        <Link to="/">Home</Link>
        <Link to="/categories">Categories</Link>
        <Link to="/categories/new">New category</Link>
        <Link to="/doctors">Doctors</Link>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/categories/new" element={<NewCategoryPage />} />
          <Route path="/doctors" element={<DoctorsPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

export default App
