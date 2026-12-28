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

      <section className="faces">
        <h2>Eight faces it knows</h2>
        <p>Our apple has practiced all of them. Copy one, or freestyle and see what you get.</p>
        <ul>
          {MOODS.map((m) => (
            <li key={m.id} style={{ background: m.bg }}>
              <Apple mood={m.id} still />
              <h3>{m.name}</h3>
              <p>{m.how}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="how">
        <h2>From your face to a GIF</h2>
        <ol>
          <li>
            <div className="pic"><Apple mood="shocked" still /><b>3</b></div>
            <h3>Strike a pose</h3>
            <p>You get three seconds. Go bigger than feels reasonable, it reads better.</p>
          </li>
          <li>
            <div className="pic bars">
              {[['jawOpen', 72], ['browUp', 58], ['smile', 6], ['frown', 3]].map(([k, n]) => (
                <span key={k}><i>{k}</i><u style={{ '--w': n + '%' }} /><i>{(n / 100).toFixed(2)}</i></span>
              ))}
            </div>
            <h3>We measure it</h3>
            <p>Your browser scores 52 tiny movements, from raised eyebrows to a dropped jaw.</p>
          </li>
          <li>
            <div className="pic search"><div><Apple mood="shocked" still /></div><span>shocked meme</span></div>
            <h3>GIPHY answers</h3>
            <p>The winning mood becomes a search, and one GIF comes back. Not feeling it? Ask for the next one.</p>
          </li>
        </ol>
      </section>

      <section className="end" id="privacy">
        <div>
          <h2>Your picture stays with you</h2>
          <p>The camera is read right here in your browser. No photo or video is saved or uploaded.</p>
          <p>Three things do go out: a search like “shocked meme” to GIPHY, anonymous counts of visits and button presses to our stats, and performance and usage stats from the face reader to Google, who makes it.</p>
          <button onClick={onStart}>Turn on camera</button>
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
