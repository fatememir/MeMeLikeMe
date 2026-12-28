'use client';

import { useEffect, useRef, useState } from 'react';
import { moodFrom } from '../lib/moods';
import { randomGif } from '../lib/giphy';

// نسخه‌ی wasm باید با نسخه‌ی پکیج توی package.json یکی باشه.
const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const COUNTDOWN = 3; // چند ثانیه وقت برای ژست گرفتن
const HOLD_MS = 350; // آخر شمارش، حالت باید این‌قدر ثابت مونده باشه (تا پلک زدن حساب نشه)

const CAMERA_ERRORS = {
  NotAllowedError: 'اجازه‌ی دوربین داده نشد. از کنار نوار آدرس بازش کن و دوباره بزن.',
  NotFoundError: 'دوربینی پیدا نشد.',
  NotReadableError: 'برنامه‌ی دیگه‌ای داره از دوربین استفاده می‌کنه.',
};

export default function Home() {
  const video = useRef(null);
  const canvas = useRef(null);
  const nums = useRef(null);
  const stop = useRef(() => {});

  const [status, setStatus] = useState('idle'); // idle | loading | live
  const [message, setMessage] = useState('شکلک دربیار، میمش رو ببین. تصویر دوربین از مرورگرت بیرون نمی‌ره.');
  const [count, setCount] = useState(null); // ۳، ۲، ۱ و بعد ۰ یعنی «الان ژست رو بگیر»
  const armed = useRef(false); // فقط وقتی true باشه حالت چهره ثبت می‌شه
  const [mood, setMood] = useState(null); // تا دکمه زده نشه همین می‌مونه
  const [gif, setGif] = useState(null);
  const [gifError, setGifError] = useState('');

  useEffect(() => () => stop.current(), []);

  // شمارش معکوس
  useEffect(() => {
    if (count === null) return;
    if (count === 0) { armed.current = true; return; }
    const t = setTimeout(() => setCount(count - 1), 1000);
    return () => clearTimeout(t);
  }, [count]);

  // وقتی حالت ثبت شد، میمش رو بگیر
  useEffect(() => {
    if (!mood) return;
    let stale = false;
    randomGif(mood.q)
      .then((url) => !stale && setGif(url))
      .catch((e) => !stale && setGifError(e.message));
    return () => { stale = true; };
  }, [mood]);

  function nextRound() {
    setMood(null);
    setGif(null);
    setGifError('');
    setCount(COUNTDOWN);
  }

  async function start() {
    setStatus('loading');
    let stream, landmarker, frame;
    stop.current = () => {
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((t) => t.stop());
      landmarker?.close();
    };

    try {
      setMessage('اجازه‌ی دوربین رو بده…');
      stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } });
      video.current.srcObject = stream;
      await video.current.play();

      setMessage('در حال دانلود مدل چهره… (بار اول کمی طول می‌کشه)');
      const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision');
      landmarker = await FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(WASM), {
        baseOptions: { modelAssetPath: MODEL },
        runningMode: 'VIDEO',
        numFaces: 1,
        outputFaceBlendshapes: true, // ۵۲ عدد حالت چهره
      });
    } catch (e) {
      console.error(e);
      stop.current();
      setMessage(CAMERA_ERRORS[e.name] ?? 'مدل لود نشد. اینترنت رو چک کن و دوباره بزن.');
      setStatus('idle');
      return;
    }

    setStatus('live');
    nextRound();
    canvas.current.width = video.current.videoWidth;
    canvas.current.height = video.current.videoHeight;

    let lastTime = -1, candidate = null, since = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      if (video.current.currentTime === lastTime) return;
      lastTime = video.current.currentTime;

      const now = performance.now();
      const result = landmarker.detectForVideo(video.current, now);
      const face = result.faceBlendshapes[0];
      drawBox(canvas.current, result.faceLandmarks[0]);
      if (!face) { nums.current.textContent = 'no face'; candidate = null; return; }

      const scores = Object.fromEntries(face.categories.map((c) => [c.categoryName, c.score]));
      nums.current.textContent = debugText(scores);

      const next = moodFrom(scores);
      if (next !== candidate) { candidate = next; since = now; }
      if (armed.current && now - since > HOLD_MS) {
        armed.current = false;
        setCount(null);
        setMood(next);
      }
    };
    loop();
  }

  const live = status === 'live';
  return (
    <main>
      <section className="pane cam">
        <video ref={video} playsInline muted hidden={!live} />
        <canvas ref={canvas} hidden={!live} />
        <pre ref={nums} className="nums" />
        {count > 0 && <span key={count} className="count">{count.toLocaleString('fa')}</span>}
        {!live && (
          <div className="intro">
            <h1>آینه‌ی میم</h1>
            <p role="status">{message}</p>
            <button onClick={start} disabled={status === 'loading'}>روشن کردن دوربین</button>
          </div>
        )}
      </section>

      <section className="pane meme" style={{ background: mood?.bg ?? '#d9c8ff' }}>
        {gif && <img key={gif} className="gif" src={gif} alt={mood.fa} />}
        {gifError && <p className="note">{gifError}</p>}
        <span className="credit">Powered By GIPHY</span>
        {mood && <button className="next" onClick={nextRound}>میم بعدی</button>}
        <p className="mood" aria-live="polite">{mood ? mood.fa : count === 0 ? 'همین‌جوری بمون…' : live ? 'ژست بگیر!' : ''}</p>
      </section>
    </main>
  );
}

function drawBox(canvas, points) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!points) return;
  const xs = points.map((p) => p.x * canvas.width);
  const ys = points.map((p) => p.y * canvas.height);
  const x = Math.min(...xs), y = Math.min(...ys);
  ctx.strokeStyle = '#3dff5a';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, Math.max(...xs) - x, Math.max(...ys) - y);
}

function debugText(s) {
  const avg = (n) => (s[n + 'Left'] + s[n + 'Right']) / 2;
  return Object.entries({
    smile: avg('mouthSmile'),
    jawOpen: s.jawOpen,
    browDown: avg('browDown'),
    frown: avg('mouthFrown'),
    blinkL: s.eyeBlinkLeft,
    blinkR: s.eyeBlinkRight,
  }).map(([k, n]) => k.padEnd(9) + n.toFixed(2)).join('\n');
}
