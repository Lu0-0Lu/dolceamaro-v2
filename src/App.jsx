import { Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { HomePage } from '@/pages/HomePage';
import { CategoryPage } from '@/pages/CategoryPage';
import { CartPage } from '@/pages/CartPage';
import { ManagePage } from '@/pages/ManagePage';
import { NotFoundPage } from '@/pages/NotFoundPage';


function App() {
    return (
        <Layout>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route
                    path="/category/:category"
                    element={<CategoryPage />}
                />
                <Route
                    path="/manage"
                    element={<ManagePage />}
                />
                <Route
                    path="/cart"
                    element={<CartPage />} />
                <Route
                    path="*"
                    element={<NotFoundPage />} />
            </Routes>
        </Layout>
    );
}

export default App;