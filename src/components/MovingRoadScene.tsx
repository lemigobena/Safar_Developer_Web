import { useEffect, useState } from 'react';
import safarBus from '../assets/safar-bus.webp';
import safarWheelFront from '../assets/safar-wheel-front.webp';
import safarWheelRear from '../assets/safar-wheel-rear.webp';

export type TimeOfDay = 'day' | 'night';

const STARS = [
  { left: '8%', top: '12%', size: 2.5, delay: '0s' },
  { left: '14%', top: '26%', size: 2, delay: '1.1s' },
  { left: '24%', top: '10%', size: 3, delay: '0.6s' },
  { left: '31%', top: '22%', size: 2, delay: '1.8s' },
  { left: '38%', top: '8%', size: 2.5, delay: '2.4s' },
  { left: '46%', top: '19%', size: 2, delay: '0.3s' },
  { left: '53%', top: '11%', size: 2.5, delay: '1.5s' },
  { left: '61%', top: '25%', size: 2, delay: '2.1s' },
  { left: '67%', top: '9%', size: 3, delay: '0.9s' },
  { left: '22%', top: '34%', size: 1.8, delay: '2.7s' },
  { left: '42%', top: '31%', size: 2, delay: '1.3s' },
];

function CloudsSvg() {
  return (
    <svg className="sf-clouds-svg" viewBox="0 0 1200 150" preserveAspectRatio="none" aria-hidden="true">
      <g fill="#ffffff" opacity="0.88">
        <path d="M90 95c0-18 14-32 32-32 4-18 20-32 39-32 22 0 40 16 42 37 14 2 25 14 25 27H90z" />
        <path d="M460 72c0-14 12-26 26-26 5-15 19-26 35-26 19 0 34 14 36 32 12 2 22 10 22 20H460z" />
        <path d="M840 102c0-16 14-29 30-29 6-18 22-30 41-30 22 0 40 16 42 37 14 1 25 11 25 22H840z" />
      </g>
    </svg>
  );
}

function HillsSvg() {
  return (
    <svg className="sf-hills-svg" viewBox="0 0 1200 240" preserveAspectRatio="none" aria-hidden="true">
      <path
        fill="#083631"
        d="M0 240V145C95 100 185 112 290 140C395 168 495 92 610 108C725 124 815 162 925 130C1030 99 1120 112 1200 145V240Z"
      />
      <path
        fill="#0a463f"
        opacity="0.72"
        d="M0 240V172C120 132 230 156 355 170C480 184 590 128 730 146C870 164 995 132 1110 152C1150 159 1180 166 1200 172V240Z"
      />
    </svg>
  );
}

function SkylineSvg() {
  return (
    <svg className="sf-skyline-svg" viewBox="0 0 1200 180" preserveAspectRatio="none" aria-hidden="true">
      <path
        fill="#062c28"
        d="M0 180V140h38v-38h24v38h18v-64h34v64h20v-28h28v28h22v-86h12l12-16 12 16h12v86h26v-44h42v44h20v-74h40v74h24v-36h34v36h22v-96h30v96h24v-54h44v54h16v-26h32v26h28v-70h38v70h22v-42h42v42h24v-88h36v88h24v-38h32v38h28v-58h46v58h38v-76h34v76h46V180Z"
      />
    </svg>
  );
}

function TreesBackSvg() {
  return (
    <svg className="sf-trees-svg" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g transform="translate(80,220)">
        <path d="M-4 0 L-2 -82 Q-2 -95 -28 -108 M-1 -72 Q4 -90 28 -106" stroke="#062f2a" strokeWidth="5" fill="none" strokeLinecap="round" />
        <ellipse cx="-22" cy="-112" rx="44" ry="14" fill="#093f39" />
        <ellipse cx="18" cy="-116" rx="52" ry="15" fill="#0b4b43" />
        <ellipse cx="0" cy="-124" rx="48" ry="12" fill="#0f5c53" opacity="0.7" />
      </g>
      <g transform="translate(265,220)">
        <rect x="-2" y="-128" width="4" height="128" fill="#062c28" />
        <path d="M0 -150 C-18 -118 -24 -70 -18 -28 L18 -28 C24 -70 18 -118 0 -150Z" fill="#0a423b" />
        <path d="M22 -124 C9 -98 5 -58 9 -24 L35 -24 C39 -58 35 -98 22 -124Z" fill="#0c4f47" />
      </g>
      <g transform="translate(470,220)">
        <rect x="-4" y="-68" width="8" height="68" fill="#062c28" />
        <circle cx="0" cy="-86" r="34" fill="#093f39" />
        <circle cx="-24" cy="-76" r="26" fill="#0a463f" />
        <circle cx="24" cy="-78" r="27" fill="#0c4e46" />
        <circle cx="2" cy="-98" r="26" fill="#0f5c53" opacity="0.65" />
      </g>
      <g transform="translate(715,220)">
        <path d="M-3 0 L-2 -94 Q-2 -106 -36 -118 M-1 -82 Q6 -100 32 -114" stroke="#062f2a" strokeWidth="5.5" fill="none" strokeLinecap="round" />
        <ellipse cx="-28" cy="-120" rx="50" ry="15" fill="#093f39" />
        <ellipse cx="22" cy="-124" rx="56" ry="16" fill="#0b4b43" />
        <ellipse cx="-4" cy="-133" rx="46" ry="12" fill="#0f5c53" opacity="0.7" />
      </g>
      <g transform="translate(950,220)">
        <path d="M0 -142 C-16 -108 -20 -66 -14 -26 L14 -26 C20 -66 16 -108 0 -142Z" fill="#093e38" />
        <path d="M-28 -116 C-40 -90 -44 -56 -39 -22 L-17 -22 C-12 -56 -16 -90 -28 -116Z" fill="#0c4f47" />
      </g>
      <g transform="translate(1110,220)">
        <rect x="-3.5" y="-60" width="7" height="60" fill="#062c28" />
        <circle cx="-18" cy="-70" r="24" fill="#093e38" />
        <circle cx="18" cy="-72" r="24" fill="#0b4c44" />
        <circle cx="0" cy="-86" r="28" fill="#0f5c53" opacity="0.65" />
      </g>
    </svg>
  );
}

function TreesFrontSvg() {
  return (
    <svg className="sf-trees-svg" viewBox="0 0 1200 250" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g transform="translate(115,250)">
        <ellipse cx="4" cy="-2" rx="34" ry="6" fill="#000" opacity="0.34" />
        <path d="M-6 0 Q-5 -42 -4 -84 L5 -84 Q6 -42 7 0 Z" fill="#052622" />
        <path d="M-1 -68 L-24 -94 M2 -62 L24 -86" stroke="#052622" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="-28" cy="-100" r="34" fill="#07352f" />
        <circle cx="28" cy="-104" r="35" fill="#0a463f" />
        <circle cx="0" cy="-124" r="42" fill="#0f5c53" />
        <circle cx="12" cy="-138" r="28" fill="#147d70" opacity="0.78" />
        <ellipse cx="14" cy="-152" rx="22" ry="7" fill="#ccf5e8" opacity="0.18" />
      </g>

      <g transform="translate(340,250)">
        <ellipse cx="16" cy="-2" rx="44" ry="6" fill="#000" opacity="0.32" />
        <path d="M-4 0 L-3 -96 L4 -96 L5 0 Z" fill="#052420" />
        <path d="M0 -196 C-24 -154 -30 -96 -22 -44 L22 -44 C30 -96 24 -154 0 -196Z" fill="#073832" />
        <path d="M0 -196 C-12 -154 -14 -96 -8 -46 L20 -46 C26 -96 20 -154 0 -196Z" fill="#0f5c53" opacity="0.88" />
        <path d="M2 -192 C0 -158 2 -118 8 -78 C16 -112 18 -152 2 -192Z" fill="#147d70" opacity="0.7" />
        <g transform="translate(46,0) scale(0.76)">
          <path d="M-4 0 L-3 -96 L4 -96 L5 0 Z" fill="#052420" />
          <path d="M0 -196 C-24 -154 -30 -96 -22 -44 L22 -44 C30 -96 24 -154 0 -196Z" fill="#093f39" />
          <path d="M2 -192 C-4 -152 -2 -104 4 -52 L19 -52 C24 -100 18 -154 2 -192Z" fill="#147d70" opacity="0.68" />
        </g>
      </g>

      <g transform="translate(615,250)">
        <ellipse cx="0" cy="-2" rx="56" ry="7" fill="#000" opacity="0.36" />
        <path
          d="M-6 0 Q-5 -58 -4 -108 Q-4 -126 -44 -146 M-2 -98 Q2 -124 46 -144 M-3 -104 L4 -146"
          stroke="#052622"
          strokeWidth="6.5"
          fill="none"
          strokeLinecap="round"
        />
        <ellipse cx="-38" cy="-148" rx="64" ry="18" fill="#07352f" />
        <ellipse cx="32" cy="-152" rx="70" ry="19" fill="#0a463f" />
        <ellipse cx="-6" cy="-164" rx="78" ry="17" fill="#0f5c53" />
        <ellipse cx="10" cy="-173" rx="54" ry="10" fill="#147d70" opacity="0.82" />
        <ellipse cx="18" cy="-178" rx="34" ry="5" fill="#ccf5e8" opacity="0.2" />
      </g>

      <g transform="translate(885,250)">
        <ellipse cx="2" cy="-2" rx="32" ry="6" fill="#000" opacity="0.34" />
        <path d="M-5.5 0 Q-5 -38 -4 -78 L4 -78 Q5 -38 5.5 0 Z" fill="#052622" />
        <circle cx="-26" cy="-94" r="32" fill="#07352f" />
        <circle cx="24" cy="-96" r="32" fill="#0a463f" />
        <circle cx="0" cy="-118" r="39" fill="#0f5c53" />
        <circle cx="10" cy="-130" r="24" fill="#147d70" opacity="0.75" />
        <ellipse cx="12" cy="-142" rx="18" ry="6" fill="#ccf5e8" opacity="0.16" />
      </g>

      <g transform="translate(1095,250)">
        <ellipse cx="-14" cy="-2" rx="40" ry="6" fill="#000" opacity="0.3" />
        <path d="M-3 0 L-2 -82 L3 -82 L4 0 Z" fill="#052420" />
        <path d="M0 -174 C-20 -138 -24 -86 -18 -40 L18 -40 C24 -86 20 -138 0 -174Z" fill="#083b35" />
        <path d="M2 -170 C-8 -134 -8 -88 -4 -44 L16 -44 C22 -88 18 -134 2 -170Z" fill="#147d70" opacity="0.62" />
        <g transform="translate(-44,0)">
          <rect x="-2" y="-44" width="4" height="44" fill="#052420" />
          <circle cx="0" cy="-58" r="22" fill="#0a463f" />
          <circle cx="5" cy="-64" r="14" fill="#147d70" opacity="0.68" />
        </g>
      </g>
    </svg>
  );
}

function ShrubsSvg() {
  return (
    <svg className="sf-shrubs-svg" viewBox="0 0 1200 44" preserveAspectRatio="none" aria-hidden="true">
      <path
        fill="#07312c"
        d="M0 44V28c14-12 34-12 46 0 12-16 38-18 52-2 10-8 26-8 36 2h68c16-14 38-14 52 0 16-18 46-18 62 0 12-10 30-10 42 2h84c12-12 30-12 42-2 18-16 48-16 64 2 14-10 34-10 46 0h78c14-14 38-14 52 0 16-18 44-18 60-2 12-8 28-8 38 2h74c18-16 44-16 60 0 14-12 34-12 48 0h96v16H0Z"
      />
      <path
        fill="none"
        opacity="0.3"
        d="M36 26c10-6 22-6 30 0M248 24c12-8 28-8 40 0M494 24c14-8 32-8 44 0M722 24c12-8 28-8 40 0M986 24c14-8 30-8 42 0"
        stroke="#ccf5e8"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function useDayNightCycle() {
  const [time, setTime] = useState<TimeOfDay>('day');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTime((prev) => (prev === 'day' ? 'night' : 'day'));
    }, 12_000);
    return () => window.clearInterval(timer);
  }, []);

  return time;
}

export function MovingRoadScene() {
  return (
    <div className="sf-scene" aria-hidden="true">
      <div className="sf-sky-layer sf-sky-night" />
      <div className="sf-sky-layer sf-sky-day" />

      <div className="sf-stars">
        {STARS.map((s, idx) => (
          <span
            key={idx}
            className="sf-star"
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              animationDelay: s.delay,
            }}
          />
        ))}
      </div>

      <div className="sf-moon" />
      <div className="sf-sun" />

      <div className="sf-clouds-track">
        <CloudsSvg />
        <CloudsSvg />
      </div>

      <div className="sf-hills-track">
        <HillsSvg />
        <HillsSvg />
      </div>

      <div className="sf-skyline-track">
        <SkylineSvg />
        <SkylineSvg />
      </div>

      <div className="sf-trees-back-track">
        <TreesBackSvg />
        <TreesBackSvg />
      </div>

      <div className="sf-horizon-glow" />

      <div className="sf-poles-track">
        {Array.from({ length: 8 }).map((_, idx) => (
          <span key={idx} className="sf-pole" />
        ))}
      </div>

      <div className="sf-trees-front-track">
        <TreesFrontSvg />
        <TreesFrontSvg />
      </div>

      <div className="sf-verge" />

      <div className="sf-shrubs-track">
        <ShrubsSvg />
        <ShrubsSvg />
      </div>

      <div className="sf-speed-lines">
        <span className="sf-speed-line l1" />
        <span className="sf-speed-line l2" />
        <span className="sf-speed-line l3" />
      </div>

      <div className="sf-road">
        <div className="sf-road-shoulder top" />
        <div className="sf-road-dashes lane-center" />
        <div className="sf-road-shoulder bottom" />
      </div>

      <div className="sf-bus-rig">
        <div className="sf-shadow-group">
          <div className="sf-shadow-chassis" />
          <div className="sf-shadow-wheel rear" />
          <div className="sf-shadow-wheel front" />
        </div>
        <div className="sf-headlight-beam" />
        <div className="sf-taillight-glow" />
        <div className="sf-bus-body">
          <img src={safarBus} alt="" className="sf-bus-img" />
          <img src="/safar-logo-horizontal-light.svg" alt="" className="sf-bus-logo" />
          <div className="sf-wheel sf-wheel-rear">
            <img src={safarWheelRear} alt="" className="sf-wheel-spin" />
          </div>
          <div className="sf-wheel sf-wheel-front">
            <img src={safarWheelFront} alt="" className="sf-wheel-spin" />
          </div>
        </div>
      </div>
    </div>
  );
}
