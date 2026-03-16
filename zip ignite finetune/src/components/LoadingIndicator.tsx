import React from 'react';

interface LoadingIndicatorProps {
  className?: string;
  alt?: string;
  style?: React.CSSProperties;
  size?: 'small' | 'medium' | 'large';
  inline?: boolean;
}

const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({ 
  className = "", 
  alt = "Loading...",
  style,
  size = 'large',
  inline = false
}) => {
  const getDefaultClassName = () => {
    if (inline) {
      switch (size) {
        case 'small':
          return 'mr-2 h-3 w-3 xs-mobile:h-2.5 xs-mobile:w-2.5';
        case 'medium':
          return 'mr-2 h-4 w-4';
        case 'large':
        default:
          return 'h-30 w-20 mx-auto';
      }
    } else {
      switch (size) {
        case 'small':
          return 'h-3 w-3 xs-mobile:h-2.5 xs-mobile:w-2.5';
        case 'medium':
          return 'h-4 w-4';
        case 'large':
        default:
          return 'h-30 w-20 mx-auto ';
      }
    }
  };

  return (
    <img 
      src="/oxfordignite/loading_indicator.gif" 
      alt={alt} 
      className={`${getDefaultClassName()} ${className}`}
      style={style}
      onError={(e) => {
        console.error('LoadingIndicator: Failed to load loading_indicator.gif');
        console.log('Current src:', e.currentTarget.src);
      }}
      onLoad={() => {
        console.log('LoadingIndicator: Loaded successfully');
      }}
    />
  );
};

export default LoadingIndicator;
