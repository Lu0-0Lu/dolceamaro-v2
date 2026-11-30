import { Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { HomePage } from '@/pages/HomePage';

function App() {
    return (
        <Layout>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route
                    path="/category/:category"
                    element={<div className="mx-auto max-w-[1200px] px-6 py-10">Category Page (Coming Next)</div>}
                />
                <Route
                    path="/manage"
                    element={<div className="mx-auto max-w-[1200px] px-6 py-10">CRUD Menu Manager (Coming Next)</div>}
                />
                <Route
                    path="/cart"
                    element={<div className="mx-auto max-w-[1200px] px-6 py-10">Shopping Cart (Coming Next)</div>}
                />
                <Route
                    path="*"
                    element={<div className="mx-auto max-w-[1200px] px-6 py-10">404 — Page Not Found</div>}
                />
            </Routes>
        </Layout>
    );
}

export default App;