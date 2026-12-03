import React from "react";

export const FacebookLogo: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <rect width="48" height="48" rx="14" fill="#1877F2" />
    <path
      d="M29.8 25.5L30.6 20.3H25.6V16.9C25.6 15.5 26.3 14.1 28.5 14.1H30.8V9.7C30.8 9.7 28.7 9.3 26.7 9.3C22.5 9.3 19.8 11.8 19.8 16.4V20.3H15.2V25.5H19.8V38H25.6V25.5H29.8Z"
      fill="white"
    />
  </svg>
);

export const TikTokLogo: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <rect width="48" height="48" rx="14" fill="#111318" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
    <path
      d="M32.8 18.8C30.4 18.8 28.4 16.9 28.2 14.5V13.5H24.6V28.7C24.6 30.6 23.1 32.1 21.2 32.1C19.3 32.1 17.8 30.6 17.8 28.7C17.8 26.9 19.2 25.4 21 25.3V21.6C17.2 21.7 14.2 24.8 14.2 28.7C14.2 32.6 17.3 35.8 21.2 35.8C25.1 35.8 28.3 32.6 28.3 28.7V20.7C29.7 21.7 31.4 22.3 33.2 22.3V18.8H32.8Z"
      fill="#25F4EE"
      transform="translate(-1.2 -1)"
    />
    <path
      d="M32.8 18.8C30.4 18.8 28.4 16.9 28.2 14.5V13.5H24.6V28.7C24.6 30.6 23.1 32.1 21.2 32.1C19.3 32.1 17.8 30.6 17.8 28.7C17.8 26.9 19.2 25.4 21 25.3V21.6C17.2 21.7 14.2 24.8 14.2 28.7C14.2 32.6 17.3 35.8 21.2 35.8C25.1 35.8 28.3 32.6 28.3 28.7V20.7C29.7 21.7 31.4 22.3 33.2 22.3V18.8H32.8Z"
      fill="#FE2C55"
      transform="translate(1.2 1)"
    />
    <path
      d="M32.8 18.8C30.4 18.8 28.4 16.9 28.2 14.5V13.5H24.6V28.7C24.6 30.6 23.1 32.1 21.2 32.1C19.3 32.1 17.8 30.6 17.8 28.7C17.8 26.9 19.2 25.4 21 25.3V21.6C17.2 21.7 14.2 24.8 14.2 28.7C14.2 32.6 17.3 35.8 21.2 35.8C25.1 35.8 28.3 32.6 28.3 28.7V20.7C29.7 21.7 31.4 22.3 33.2 22.3V18.8H32.8Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const InstagramLogo: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <defs>
      <linearGradient id="igGrad" x1="6" y1="42" x2="42" y2="6" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FED576" />
        <stop offset="0.32" stopColor="#F47133" />
        <stop offset="0.64" stopColor="#BC3081" />
        <stop offset="1" stopColor="#4C63D2" />
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="14" fill="url(#igGrad)" />
    <rect x="12" y="12" width="24" height="24" rx="7" stroke="white" strokeWidth="2.8" />
    <circle cx="24" cy="24" r="5.5" stroke="white" strokeWidth="2.8" />
    <circle cx="31.2" cy="16.8" r="1.7" fill="white" />
  </svg>
);

export const YouTubeLogo: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <rect width="48" height="48" rx="14" fill="#FF0000" />
    <path d="M20 17.5L31.5 24L20 30.5V17.5Z" fill="white" />
  </svg>
);

export const WhatsAppLogo: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <rect width="48" height="48" rx="14" fill="#25D366" />
    <path
      d="M24 12C17.4 12 12 17.3 12 23.8C12 26.2 12.7 28.4 14 30.2L12.7 36L18.7 34.4C20.3 35.3 22.1 35.7 24 35.7C30.6 35.7 36 30.4 36 23.8C36 17.3 30.6 12 24 12ZM30.2 28.4C29.9 29.2 28.6 29.9 27.9 30C27.2 30.1 26.4 30.2 25.4 29.9C24.8 29.7 24 29.4 23 29C19.5 27.5 17.3 23.9 17.1 23.7C16.9 23.4 15.6 21.7 15.6 19.9C15.6 18.1 16.5 17.2 16.9 16.8C17.2 16.5 17.6 16.4 17.9 16.4H18.7C19 16.4 19.3 16.4 19.6 17.1C19.9 17.9 20.7 19.8 20.8 20C20.9 20.2 21 20.5 20.8 20.8C20.7 21.1 20.6 21.3 20.3 21.6L19.8 22.2C19.6 22.4 19.4 22.6 19.6 23C19.8 23.4 20.6 24.7 21.8 25.7C23.3 27 24.5 27.4 24.9 27.6C25.3 27.8 25.5 27.7 25.8 27.4C26 27.1 26.8 26.2 27.1 25.8C27.4 25.4 27.7 25.5 28.1 25.6C28.5 25.8 30.4 26.7 30.8 26.9C31.2 27.1 31.5 27.2 31.6 27.4C31.7 27.6 31.7 28.2 31.4 28.9L30.2 28.4Z"
      fill="white"
    />
  </svg>
);

export const GabonFlagBadge: React.FC = () => (
  <div
    style={{
      width: 34,
      height: 24,
      borderRadius: 5,
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
      border: "1px solid rgba(255,255,255,0.2)",
    }}
  >
    <div style={{ flex: 1, backgroundColor: "#009E60" }} />
    <div style={{ flex: 1, backgroundColor: "#FCD116" }} />
    <div style={{ flex: 1, backgroundColor: "#3A75C4" }} />
  </div>
);
