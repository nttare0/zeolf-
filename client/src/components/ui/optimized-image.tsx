import { useState, useEffect } from 'react';
import styles from './optimized-image.module.css';

interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  placeholder?: string;
}

const OptimizedImage = ({ src, alt, placeholder, ...props }: OptimizedImageProps) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.src = src;
    img.onload = () => setLoaded(true);
    img.onerror = () => setError(true);
  }, [src]);

  if (error) {
    return <img src={placeholder || '/placeholder.jpg'} alt={alt} {...props} />;
  }

  return (
    <>
      {!loaded && placeholder && (
        <img
          src={placeholder}
          alt={alt}
          style={{ filter: 'blur(10px)' }}
          {...props}
        />
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        style={{
          opacity: loaded ? 1 : 0,
          transition: 'opacity 0.3s ease-in-out',
        }}
        {...props}
      />
    </>
  );
};

export default OptimizedImage;
