import React, { useState } from 'react';

const FALLBACK_SVG = '/images/crafts/pochampally-ikat.svg';

export default function CraftImage({ src, alt, style, className = '' }) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_SVG);

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      style={{ objectFit: 'cover', backgroundColor: '#f2eadc', ...style }}
      onError={() => {
        if (imgSrc !== FALLBACK_SVG) {
          setImgSrc(FALLBACK_SVG);
        }
      }}
    />
  );
}
