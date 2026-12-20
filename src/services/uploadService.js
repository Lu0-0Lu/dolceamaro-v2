import { apiClient } from '@/services/apiClient';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const validateImageFile = (file) => {
    if (!file || !file.type.startsWith('image/')) {
        throw new Error('Please choose a valid image file (PNG, JPG, or WebP).');
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
        throw new Error('Image must be 5 MB or smaller.');
    }
};

const compressToDataUrl = (file, maxWidth = 800, quality = 0.82) =>
    new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();

        img.onload = () => {
            const scale = Math.min(1, maxWidth / img.width);
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);

            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            URL.revokeObjectURL(objectUrl);
            // WebP preserves transparency for cutout coffee/pastry shots
            resolve(canvas.toDataURL('image/webp', quality));
        };

        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('Could not read the selected image.'));
        };

        img.src = objectUrl;
    });

export const uploadImage = async (file, { maxWidth = 800 } = {}) => {
    validateImageFile(file);

    const mode = import.meta.env.VITE_UPLOAD_MODE || 'mock';

    if (mode === 'api') {
        // Spring Boot v3: @PostMapping("/api/uploads") taking @RequestParam("file") MultipartFile
        const formData = new FormData();
        formData.append('file', file);

        const response = await apiClient.post('/uploads', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data; // expects { url: "/uploads/filename.webp" }
    }

    const dataUrl = await compressToDataUrl(file, maxWidth);
    return { url: dataUrl };
};