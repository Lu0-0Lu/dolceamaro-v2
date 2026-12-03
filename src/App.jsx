import { Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { HomePage } from '@/pages/HomePage';
import { CategoryPage } from '@/pages/CategoryPage';
import { CartPage } from '@/pages/CartPage';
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
                    element={<div className="mx-auto max-w-[1200px] px-6 py-10">CRUD Menu Manager (Coming Next)</div>}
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