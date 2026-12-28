// سیب: شخصیت سایت که همه‌ی حالت‌ها رو بازی می‌کنه. حرکت‌هاش توی globals.css با کلاس apple-<mood> تعریف شدن.
const eye = (x, r = 10) => (
  <g className="eye" key={x}>
    <circle cx={x} cy="222" r="25" fill="#fff" />
    <circle cx={x} cy="224" r={r} fill="#24122e" stroke="none" />
    <circle cx={x + 4} cy="219" r={r / 3} fill="#fff" stroke="none" />
  </g>
);
const line = (d) => <path d={d} fill="none" />;

const FACES = {
  wink: <>{eye(160)}{line('M218 226q22-18 46 0')}{line('M164 278q38 30 68-10')}</>,
  laughing: (
    <>
      {line('M136 230q24-32 48 0M216 230q24-32 48 0')}
      <path d="M150 262h100q-5 62-50 62t-50-62z" fill="#6b1024" />
      <path d="M172 308q28-18 56 0-10 14-28 14t-28-14z" fill="#ff7d9c" stroke="none" />
    </>
  ),
  happy: <>{eye(160, 14)}{eye(240, 14)}{line('M158 272q42 42 84 0')}</>,
  shocked: (
    <>
      {eye(160, 5)}{eye(240, 5)}
      {line('M134 178q22-20 44-8M222 170q24-12 44 8')}
      <ellipse className="jaw" cx="200" cy="300" rx="22" ry="32" fill="#6b1024" />
    </>
  ),
  angry: <>{eye(160)}{eye(240)}{line('M128 182l56 26M272 182l-56 26M162 298q38-32 76 0')}</>,
  sad: (
    <>
      {eye(160, 13)}{eye(240, 13)}
      {line('M130 196l42-18M270 196l-42-18M168 300q32-26 64 0')}
      <path className="tear" d="M146 252q-15 24 0 32 15-8 0-32z" fill="#5cc8ff" strokeWidth="5" />
    </>
  ),
  sleepy: (
    <>
      {line('M136 224q24 16 48 0M216 224q24 16 48 0')}
      <ellipse className="jaw" cx="200" cy="288" rx="14" ry="11" fill="#6b1024" />
      <path className="zed" d="M322 128h26l-26 28h26" fill="none" />
      <path className="zed late" d="M356 76h20l-20 22h20" fill="none" />
    </>
  ),
  poker: <>{eye(160)}{eye(240)}{line('M134 196h50M216 196h50M166 288h68')}</>,
};

const DOWN = 'M112 270q-32 28-26 76M288 270q32 28 26 76';
const ARMS = {
  wink: 'M112 270q-50 28-6 66M288 268q52 2 54-54',
  laughing: 'M110 272q-34 62 46 74M290 272q34 62-46 74',
  happy: 'M112 264q-48-12-54-70M288 264q48-12 54-70',
  shocked: 'M112 312q-62-8-4-62M288 312q62-8 4-62',
  angry: 'M112 270q-58 28-4 68M288 270q58 28 4 68',
  sad: 'M112 276q-18 40-14 88M288 276q18 40 14 88',
  sleepy: DOWN,
  poker: DOWN,
};

export default function Apple({ mood, still = false, box, className = '' }) {
  return (
    <svg viewBox="0 40 400 410" className={`apple apple-${mood} ${still ? 'still' : ''} ${className}`} aria-hidden="true">
      <g stroke="#24122e" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M166 384v56h-24M234 384v56h24" fill="none" />
        <g className="body">
          <path d="M200 154c-24-24-66-30-94-8-42 32-44 104-26 160 16 52 48 92 82 92 16 0 26-8 38-8s22 8 38 8c34 0 66-40 82-92 18-56 16-128-26-160-28-22-70-16-94 8z" fill="#e5322d" />
          <path d="M98 190c-14 34-14 74-4 108" fill="none" stroke="#ff8f7d" strokeWidth="11" />
          <path d="M200 156c-4-26-2-46 10-70" fill="none" stroke="#24122e" strokeWidth="18" />
          <path d="M210 118c14-40 52-52 92-44-10 38-46 60-92 44z" fill="#4fae4a" />
          <path d="M226 110c16-14 32-22 50-26" fill="none" strokeWidth="5" />
          <circle cx="122" cy="268" r="15" fill="#ff9d94" stroke="none" />
          <circle cx="278" cy="268" r="15" fill="#ff9d94" stroke="none" />
          {FACES[mood]}
          {ARMS[mood].split(/(?=M)/).map((d, i) => <path key={i} d={d} transform={`translate(${i ? 34 : -34})`} fill="none" strokeWidth="11" />)}
          {box && (
            <g className="track">
              <rect x="116" y="164" width="168" height="176" fill="none" stroke="#3dff5a" strokeWidth="5" />
              <rect x="113.5" y="138" width="146" height="28" fill="#3dff5a" stroke="none" />
              <text x="121" y="158" fill="#24122e" stroke="none">{box}</text>
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
