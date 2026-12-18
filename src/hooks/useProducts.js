import { useEffect, useState } from 'react';
import axios from 'axios';
import { getAllProducts } from '@/services/productService';

export const  useProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [reloadKey, setReloadKey] = useState(0);

    const refetch = () => setReloadKey((prev) => prev + 1);

    useEffect(() => {
        const controller = new AbortController();

        const fetchProducts = async () => {
            setLoading(true);
            setError(null);

            try {
                const data = await getAllProducts(controller.signal);
                setProducts(data);
            } catch (err) {
                if (axios.isCancel(err)) return;
                setError(err.message);
            } finally {
                if (!controller.signal.aborter) {
                    setLoading(false);
                }
            }
        };

        fetchProducts();

        return () => controller.abort();
    }, [reloadKey]);

    return { products, setProducts, loading, error, refetch };
};