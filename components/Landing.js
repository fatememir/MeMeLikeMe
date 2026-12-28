'use client';

import { useEffect, useState } from 'react';
import { MOODS } from '../lib/moods';
import Apple from './Apple';

const SHOW = ['happy', 'shocked', 'angry', 'wink', 'sad', 'laughing', 'sleepy', 'poker'].map((id) => MOODS.find((m) => m.id === id));

export default function Landing({ onStart }) {
  const [i, setI] = useState(0);
  const mood = SHOW[i];

  // هر ۲.۶ ثانیه یک قیافه‌ی جدید، مگر این‌که کاربر حرکت رو توی سیستمش خاموش کرده باشه
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setI((i + 1) % SHOW.length), 2600);
    return () => clearTimeout(t);
  }, [i]);

  return (
    <main>
      <section className="hero" style={{ background: mood.bg }}>
        <div className="pitch">
          <p className="brand">Meme Like Me</p>
          <h1>Pull a face. Get the meme.</h1>
          <p>Turn on your camera and hold a pose through the countdown. We read your expression and find a GIF that feels exactly the same.</p>
          <button onClick={onStart}>Turn on camera</button>
          <p className="fine">Your picture never leaves this device. <a href="#privacy">What does get sent</a></p>
        </div>
        <button className="stage" onClick={() => setI((i + 1) % SHOW.length)} aria-label="Show the next face">
          <span className="cap" key={mood.top}>{mood.top}</span>
          <Apple key={mood.id} mood={mood.id} box={mood.read} />
          <span className="cap" key={mood.bottom}>{mood.bottom}</span>
        </button>
      </section>

      <section className="how">
        <div>
          <h2>You get three seconds</h2>
          <p>Strike a pose and hold it. Then we show you your meme.</p>
        </div>
        <p className="digits" aria-hidden="true"><b>3</b><b>2</b><b>1</b></p>
      </section>

      <section className="end" id="privacy">
        <div>
          <h2>Your picture stays with you</h2>
          <p>The camera is read right here in your browser. No photo or video is saved or uploaded.</p>
          <p>Three things do go out: a search like “shocked meme” to GIPHY, anonymous counts of visits and button presses to our stats, and performance and usage stats from the face reader to Google, who makes it.</p>
        </div>
        <div className="crowd">
          <Apple mood="wink" /><Apple mood="happy" /><Apple mood="laughing" />
        </div>
      </section>

      <footer>
        <span>Meme Like Me</span>
        <span>Powered By GIPHY</span>
      </footer>
    </main>
  );
}
