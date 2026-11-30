import { useState } from 'react';

const DEFAULT_FALLBACK = '/assets/components/logo-for-light.png';

export const ImageWithFallback = ({
    src,
    fallbackSrc = DEFAULT_FALLBACK,
    alt,
    ...rest
}) => {
    const [failedSrc, setFailedSrc] = useState(null);

    const activeSrc = !src || failedSrc === src ? fallbackSrc : src;

    const handleError = () => {
        if (activeSrc !== fallbackSrc) {
            setFailedSrc(src);
        }
    };

    return (
        <img
            src={activeSrc}
            alt={alt}
            onError={handleError}
            {...rest}
            />
        );
    };

