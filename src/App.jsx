import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { HomePage } from '@/pages/HomePage';
import { MenuPage } from '@/pages/MenuPage';
import { CartPage } from '@/pages/CartPage';
import { ManagePage } from '@/pages/ManagePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

const CategoryRedirect = () => {
    const { category } = useParams();
    return (
        <Navigate
            to={`/menu?category=${encodeURIComponent(category ?? '')}`}
            replace
        />
    );
};

function App() {
    return (
        <Layout>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/menu" element={<MenuPage />} />
                <Route path="/category/:category" element={<CategoryRedirect />} />
                <Route path="/manage" element={<ManagePage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </Layout>
    );
}

export default App;