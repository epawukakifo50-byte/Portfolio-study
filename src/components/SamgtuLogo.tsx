import React from 'react';

interface SamgtuLogoProps {
  variant?: 'blue' | 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const SamgtuLogo: React.FC<SamgtuLogoProps> = ({
  variant = 'blue',
  size = 'md',
  className = '',
}) => {
  const isLightSurface = variant === 'light';
  const logoSrc = isLightSurface
    ? '/assets/samgtu-logo-color.png'
    : '/assets/samgtu-logo-white.png';

  const heightClass =
    size === 'sm'
      ? 'h-9 sm:h-10'
      : size === 'lg'
      ? 'h-12 sm:h-14'
      : 'h-10 sm:h-12';

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src={logoSrc}
        alt="Самарский политех — Опорный университет (СамГТУ)"
        referrerPolicy="no-referrer"
        className={`${heightClass} w-auto object-contain block`}
      />
    </div>
  );
};
