import React from 'react';

interface AcademyCrestProps {
  className?: string;
}

/**
 * لوگوی اختصاصی برداری آکادمی تخصصی فوتبال محمدامین حزباوی (اهواز)
 * شامل سپر قهرمانی، قوس پل سفید اهواز، توپ فوتبال، مونوگرام MAH و موج کارون
 */
export const AcademyCrest: React.FC<AcademyCrestProps> = ({ className = 'w-14 h-14' }) => {
  return (
    <svg
      viewBox="0 0 120 136"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="نشان رسمی آکادمی فوتبال محمدامین حزباوی اهواز"
    >
      <defs>
        <linearGradient id="mahGold" x1="12" y1="8" x2="108" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD43B" />
          <stop offset="50%" stopColor="#F5B800" />
          <stop offset="100%" stopColor="#B88300" />
        </linearGradient>
        <linearGradient id="mahShieldBg" x1="60" y1="10" x2="60" y2="126" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1B1F2B" />
          <stop offset="100%" stopColor="#080A0F" />
        </linearGradient>
      </defs>

      {/* سپر بیرونی طلایی */}
      <path
        d="M60 6L108 22V66C108 96 87 117 60 130C33 117 12 96 12 66V22L60 6Z"
        fill="url(#mahShieldBg)"
        stroke="url(#mahGold)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* حاشیه ظریف داخلی */}
      <path
        d="M60 13L101 26.8V65.5C101 91.2 82.8 110 60 122C37.2 110 19 91.2 19 65.5V26.8L60 13Z"
        stroke="rgba(245, 184, 0, 0.35)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* تاج کوچک بالای سپر */}
      <path
        d="M46 29L52 21L60 27L68 21L74 29H46Z"
        fill="url(#mahGold)"
      />

      {/* قوس پل سفید اهواز */}
      <path
        d="M27 65C36 45 84 45 93 65"
        stroke="url(#mahGold)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M36 65V54M48 65V49M60 65V48M72 65V49M84 65V54"
        stroke="rgba(255, 212, 59, 0.55)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <line x1="25" y1="65" x2="95" y2="65" stroke="url(#mahGold)" strokeWidth="2" strokeLinecap="round" />

      {/* توپ فوتبال مرکزی */}
      <circle cx="60" cy="40" r="8.5" fill="#0B0D12" stroke="url(#mahGold)" strokeWidth="1.8" />
      <path
        d="M60 35.5L64 38.4L62.5 43H57.5L56 38.4L60 35.5Z"
        fill="url(#mahGold)"
      />

      {/* مونوگرام MAH */}
      <text
        x="60"
        y="88"
        textAnchor="middle"
        fill="url(#mahGold)"
        fontFamily="system-ui, sans-serif"
        fontWeight="900"
        fontSize="21"
        letterSpacing="2.2"
      >
        MAH
      </text>

      {/* موج رودخانه کارون */}
      <path
        d="M32 100C40 95 48 105 56 100C64 95 72 105 80 100C84 97.5 87 98.5 89 100"
        stroke="url(#mahGold)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M40 108C47 104 53 111 60 107.5C67 104 73 111 80 108"
        stroke="rgba(245, 184, 0, 0.5)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
};
