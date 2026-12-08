// Illustration for the Home page hero: a gallery of project cards with a trophy and a rating badge.
// Drawn as inline SVG so it needs no image file, scales cleanly and never depends on project data.
export default function HeroIllustration() {
  return (
    <svg
      className="sg-hero-illustration"
      viewBox="0 0 560 440"
      role="img"
      aria-label="A gallery of hackathon projects with ratings and a winner's trophy"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="hi-purple" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a29bfe" />
          <stop offset="1" stopColor="#74b9ff" />
        </linearGradient>
        <linearGradient id="hi-mint" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#55efc4" />
          <stop offset="1" stopColor="#74b9ff" />
        </linearGradient>
        <linearGradient id="hi-sunset" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fdcb6e" />
          <stop offset="1" stopColor="#ff7675" />
        </linearGradient>
        <linearGradient id="hi-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffeaa7" />
          <stop offset="1" stopColor="#fdcb6e" />
        </linearGradient>
        <filter id="hi-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="16" stdDeviation="18" floodColor="#6c5ce7" floodOpacity="0.25" />
        </filter>
        <filter id="hi-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#6c5ce7" floodOpacity="0.22" />
        </filter>
      </defs>

      {/* soft background shapes */}
      <circle cx="290" cy="230" r="190" fill="#a29bfe" opacity="0.18" />
      <circle cx="486" cy="116" r="64" fill="#74b9ff" opacity="0.22" />
      <circle cx="62" cy="372" r="46" fill="#fdcb6e" opacity="0.2" />

      {/* main window */}
      <g filter="url(#hi-shadow)">
        <rect x="60" y="70" width="400" height="290" rx="22" fill="#ffffff" />
      </g>
      <circle cx="86" cy="96" r="5.5" fill="#f87171" />
      <circle cx="104" cy="96" r="5.5" fill="#fbbf24" />
      <circle cx="122" cy="96" r="5.5" fill="#34d399" />
      <rect x="160" y="86" width="190" height="20" rx="10" fill="#f1f0fb" />
      <circle cx="174" cy="96" r="4" fill="none" stroke="#a29bfe" strokeWidth="1.6" />
      <rect x="186" y="94" width="90" height="4" rx="2" fill="#cfcbf0" />

      {/* card 1: chart */}
      <rect x="82" y="124" width="116" height="156" rx="14" fill="#ffffff" stroke="#ece9fb" />
      <rect x="90" y="132" width="100" height="72" rx="10" fill="url(#hi-purple)" />
      <rect x="110" y="170" width="12" height="24" rx="3" fill="#ffffff" opacity="0.95" />
      <rect x="130" y="156" width="12" height="38" rx="3" fill="#ffffff" opacity="0.95" />
      <rect x="150" y="146" width="12" height="48" rx="3" fill="#ffffff" opacity="0.95" />
      <rect x="170" y="162" width="12" height="32" rx="3" fill="#ffffff" opacity="0.7" />
      <rect x="90" y="214" width="70" height="8" rx="4" fill="#2d2a4a" />
      <rect x="90" y="228" width="92" height="6" rx="3" fill="#d9d6f0" />
      <rect x="90" y="246" width="34" height="14" rx="7" fill="#ece9fb" />
      <rect x="128" y="246" width="34" height="14" rx="7" fill="#e0f2ff" />
      <path d="M176 268 l2.2 4.6 5 .7 -3.6 3.5 .9 5 -4.5 -2.4 -4.5 2.4 .9 -5 -3.6 -3.5 5 -.7z" fill="#fdcb6e" transform="translate(-4 -12)" />

      {/* card 2: phone app */}
      <rect x="212" y="124" width="116" height="156" rx="14" fill="#ffffff" stroke="#ece9fb" />
      <rect x="220" y="132" width="100" height="72" rx="10" fill="url(#hi-mint)" />
      <rect x="251" y="140" width="38" height="58" rx="7" fill="#ffffff" opacity="0.95" />
      <rect x="258" y="148" width="24" height="5" rx="2.5" fill="#74b9ff" />
      <rect x="258" y="158" width="24" height="16" rx="4" fill="#d6f5ec" />
      <rect x="258" y="178" width="24" height="5" rx="2.5" fill="#cfe8ff" />
      <rect x="258" y="187" width="16" height="5" rx="2.5" fill="#cfe8ff" />
      <rect x="220" y="214" width="62" height="8" rx="4" fill="#2d2a4a" />
      <rect x="220" y="228" width="84" height="6" rx="3" fill="#d9d6f0" />
      <rect x="220" y="246" width="30" height="14" rx="7" fill="#d6f5ec" />
      <rect x="254" y="246" width="38" height="14" rx="7" fill="#ece9fb" />
      <path d="M306 268 l2.2 4.6 5 .7 -3.6 3.5 .9 5 -4.5 -2.4 -4.5 2.4 .9 -5 -3.6 -3.5 5 -.7z" fill="#fdcb6e" transform="translate(-4 -12)" />

      {/* card 3: sunrise / sustainability */}
      <rect x="342" y="124" width="106" height="156" rx="14" fill="#ffffff" stroke="#ece9fb" />
      <rect x="350" y="132" width="90" height="72" rx="10" fill="url(#hi-sunset)" />
      <circle cx="395" cy="172" r="15" fill="#ffffff" opacity="0.95" />
      <path d="M350 204 v-14 q15 -14 30 -4 q15 -16 30 -2 q10 -4 20 2 v18z" fill="#ffffff" opacity="0.35" />
      <rect x="350" y="214" width="58" height="8" rx="4" fill="#2d2a4a" />
      <rect x="350" y="228" width="76" height="6" rx="3" fill="#d9d6f0" />
      <rect x="350" y="246" width="34" height="14" rx="7" fill="#ffe8d6" />
      <rect x="388" y="246" width="30" height="14" rx="7" fill="#ece9fb" />
      <path d="M430 268 l2.2 4.6 5 .7 -3.6 3.5 .9 5 -4.5 -2.4 -4.5 2.4 .9 -5 -3.6 -3.5 5 -.7z" fill="#fdcb6e" transform="translate(-4 -12)" />

      {/* people strip: the community behind the projects */}
      <rect x="82" y="294" width="366" height="48" rx="14" fill="#f7f6ff" />
      <g>
        <circle cx="108" cy="318" r="14" fill="#a29bfe" stroke="#ffffff" strokeWidth="3" />
        <circle cx="108" cy="313" r="4.5" fill="#ffffff" />
        <path d="M99 327 q9 -10 18 0z" fill="#ffffff" />
        <circle cx="132" cy="318" r="14" fill="#74b9ff" stroke="#ffffff" strokeWidth="3" />
        <circle cx="132" cy="313" r="4.5" fill="#ffffff" />
        <path d="M123 327 q9 -10 18 0z" fill="#ffffff" />
        <circle cx="156" cy="318" r="14" fill="#fd79a8" stroke="#ffffff" strokeWidth="3" />
        <circle cx="156" cy="313" r="4.5" fill="#ffffff" />
        <path d="M147 327 q9 -10 18 0z" fill="#ffffff" />
      </g>
      <rect x="184" y="310" width="110" height="7" rx="3.5" fill="#2d2a4a" opacity="0.85" />
      <rect x="184" y="323" width="76" height="6" rx="3" fill="#d9d6f0" />
      <rect x="380" y="308" width="56" height="22" rx="11" fill="#6c5ce7" />
      <rect x="392" y="316" width="32" height="6" rx="3" fill="#ffffff" opacity="0.9" />

      {/* floating: trophy */}
      <g className="sg-float" filter="url(#hi-soft)">
        <circle cx="462" cy="86" r="38" fill="url(#hi-gold)" />
        <path d="M447 70 h30 v14 a15 15 0 0 1 -30 0z" fill="#ffffff" />
        <path d="M447 74 h-8 a8 8 0 0 0 8 14" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M477 74 h8 a8 8 0 0 1 -8 14" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="459" y="98" width="6" height="9" fill="#ffffff" />
        <rect x="451" y="106" width="22" height="6" rx="3" fill="#ffffff" />
      </g>

      {/* floating: rating badge (outer group positions it, inner group floats) */}
      <g transform="translate(18 154)">
      <g className="sg-float sg-float-slow" filter="url(#hi-soft)">
        <rect x="22" y="196" width="128" height="52" rx="16" fill="#ffffff" />
        <path d="M52 212 l3.6 7.4 8.2 1.1 -6 5.7 1.5 8.1 -7.3 -3.9 -7.3 3.9 1.5 -8.1 -6 -5.7 8.2 -1.1z" fill="#fdcb6e" />
        <rect x="76" y="214" width="58" height="8" rx="4" fill="#2d2a4a" />
        <rect x="76" y="228" width="40" height="6" rx="3" fill="#d9d6f0" />
      </g>
      </g>

      {/* floating: code chip */}
      <g className="sg-float" filter="url(#hi-soft)">
        <rect x="392" y="346" width="96" height="40" rx="20" fill="#6c5ce7" />
        <path d="M418 358 l-8 8 8 8" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M462 358 l8 8 -8 8" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M446 356 l-8 20" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
      </g>

      {/* sparkles */}
      <path d="M40 120 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="#fdcb6e" />
      <path d="M512 214 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#a29bfe" />
      <circle cx="30" cy="62" r="5" fill="#74b9ff" />
      <circle cx="530" cy="330" r="6" fill="#fd79a8" opacity="0.8" />
    </svg>
  );
}
