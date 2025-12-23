import React from 'react';

function Logo({ variant = 'full' }) {
  // Full logo with text
  if (variant === 'full') {
    return (
      <div className="flex items-center gap-2 hover:opacity-80 transition-opacity">
        {/* Icon */}
        <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-white"
          >
            {/* Pen/Document icon */}
            <path
              d="M3 4c0-1.1.9-2 2-2h8l4 4v8c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2V4Z"
              fill="currentColor"
              opacity="0.3"
              stroke="currentColor"
              strokeWidth="0.5"
            />
            <path
              d="M11 2v4h4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M7 11l4-4m0 8l-4 4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        {/* Text */}
        <h1 className="text-xl font-bold text-neutral-900 dark:text-neutral-50 hidden sm:block">
          BlogHub
        </h1>
      </div>
    );
  }

  // Icon only (for mobile)
  if (variant === 'icon') {
    return (
      <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="text-white"
        >
          {/* Pen/Document icon */}
          <path
            d="M3 4c0-1.1.9-2 2-2h8l4 4v8c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2V4Z"
            fill="currentColor"
            opacity="0.3"
            stroke="currentColor"
            strokeWidth="0.5"
          />
          <path
            d="M11 2v4h4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 11l4-4m0 8l-4 4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  // Text only
  return (
    <h1 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">
      BlogHub
    </h1>
  );
}

export default Logo;
