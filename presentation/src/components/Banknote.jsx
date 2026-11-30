import React from "react";
// Engraved contour lines and offset sheets evoke the three parts of the balance.
export default function Banknote() {
  return (
    <svg
      className="banknote w-full"
      viewBox="0 0 610 500"
      role="img"
      aria-label="Illustration of layered emerald banknotes with engraved contours"
    >
      <defs>
        <pattern id="dots" width="15" height="15" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#7cdfae" opacity=".29" />
        </pattern>
        <linearGradient id="paper" x2="1" y2="1">
          <stop stopColor="#20664d" />
          <stop offset=".55" stopColor="#103f36" />
          <stop offset="1" stopColor="#092d29" />
        </linearGradient>
        <clipPath id="trim">
          <rect x="3" y="3" width="294" height="182" rx="8" />
        </clipPath>
      </defs>
      <rect width="610" height="500" fill="url(#dots)" />
      {[3, 2, 1, 0].map((i) => (
        <g key={i} transform={`matrix(1.17,-.43,.82,.67,45,${212 + i * 30})`}>
          <rect
            width="300"
            height="188"
            rx="8"
            fill={i ? "#0c302a" : "url(#paper)"}
            stroke={i ? "#427961" : "#90dbac"}
            strokeWidth="1.7"
          />
          <rect
            x="8"
            y="8"
            width="284"
            height="172"
            rx="5"
            stroke="#75c89b"
            fill="none"
            opacity=".55"
          />
          <g
            clipPath="url(#trim)"
            fill="none"
            stroke="#7cce9f"
            strokeWidth=".75"
          >
            {Array.from({ length: 40 }, (_, k) => (
              <path
                key={k}
                d={`M${-110 + k * 5} -24 Q${100 + k * 4} 53 ${38 + k * 4} 113 T${103 + k * 4} 220`}
                opacity=".64"
              />
            ))}
          </g>
          {!i && (
            <g>
              <ellipse
                cx="166"
                cy="94"
                rx="49"
                ry="60"
                fill="#174735"
                stroke="#a6e8b4"
              />
              <ellipse
                cx="166"
                cy="94"
                rx="42"
                ry="52"
                fill="none"
                stroke="#77bb8c"
              />
              <path
                d="m141 110 13-36 13 36 13-36 12 36"
                fill="none"
                stroke="#a8ecc2"
                strokeWidth="6"
              />
              <text
                x="21"
                y="30"
                fill="#c0efd1"
                fontSize="10"
                letterSpacing="2"
              >
                MONEYWISE
              </text>
              <text
                x="226"
                y="164"
                fill="#b6e4c8"
                fontSize="12"
                letterSpacing="2"
              >
                MW / 01
              </text>
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}
