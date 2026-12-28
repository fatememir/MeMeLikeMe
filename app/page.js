'use client';

import { useEffect, useRef, useState } from 'react';
import Apple from '../components/Apple';
import Landing from '../components/Landing';
import { MOODS, moodFrom } from '../lib/moods';
import { randomGif } from '../lib/giphy';

// نسخه‌ی wasm باید با نسخه‌ی پکیج توی package.json یکی باشه.
const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const COUNTDOWN = 3; // چند ثانیه وقت برای ژست گرفتن
const HOLD_MS = 350; // آخر شمارش، حالت باید این‌قدر ثابت مونده باشه (تا پلک زدن حساب نشه)

const CAMERA_ERRORS = {
  NotAllowedError: 'The camera is blocked. Allow it from the icon next to the address bar, then try again.',
  NotFoundError: 'No camera found. Plug one in, then try again.',
  NotReadableError: 'Another app is using the camera. Close it, then try again.',
};

// فقط خود رویداد شمرده می‌شه؛ حالت چهره هیچ‌وقت فرستاده نمی‌شه.
const track = (event) => window.umami?.track(event);

export default function Home() {
  const video = useRef(null);
  const canvas = useRef(null);
  const nums = useRef(null);
  const stop = useRef(() => {});
  const tried = useRef(false);
  const armed = useRef(false); // فقط وقتی true باشه حالت چهره ثبت می‌شه

  const [status, setStatus] = useState('idle'); // idle | loading | error | live
  const [message, setMessage] = useState('');
  const [count, setCount] = useState(null); // ۳، ۲، ۱ و بعد ۰ یعنی «الان ژست رو بگیر»
  const [idea, setIdea] = useState(MOODS[0]); // پیشنهاد ژست موقع شمارش
  const [mood, setMood] = useState(null); // تا دکمه زده نشه همین می‌مونه
  const [gif, setGif] = useState(null);
  const [gifReady, setGifReady] = useState(false);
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
    if (!tried.current) { tried.current = true; track('tried'); } // یک بار در هر بازدید
    let stale = false;
    randomGif(mood.q)
      .then((url) => !stale && setGif(url))
      .catch((e) => !stale && setGifError(e.message));
    return () => { stale = true; };
  }, [mood]);

  function clearRound() {
    armed.current = false;
    setMood(null);
    setGif(null);
    setGifReady(false);
    setGifError('');
  }

  function nextRound() {
    clearRound();
    setIdea(MOODS[Math.floor(Math.random() * MOODS.length)]);
    setCount(COUNTDOWN);
  }

  function exit() {
    stop.current();
    clearRound();
    setCount(null);
    setStatus('idle');
  }

  async function start() {
    setStatus('loading');
    let stream, landmarker, frame, cancelled = false;
    stop.current = () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((t) => t.stop());
      landmarker?.close();
      landmarker = null;
    };

    try {
      setMessage('Say yes to the camera.');
      stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } });
      if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return; }
      video.current.srcObject = stream;
      await video.current.play();

      setMessage('Loading the face reader. The first time takes a few seconds.');
      const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision');
      const reader = await FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(WASM), {
        baseOptions: { modelAssetPath: MODEL },
        runningMode: 'VIDEO',
        numFaces: 1,
        outputFaceBlendshapes: true, // ۵۲ عدد حالت چهره
      });
      if (cancelled) { reader.close(); return; }
      landmarker = reader;
    } catch (e) {
      if (cancelled) return;
      console.error(e);
      stop.current();
      setMessage(CAMERA_ERRORS[e.name] ?? 'The face reader did not load. Check your connection, then try again.');
      setStatus('error');
      return;
    }

    setStatus('live');
    nextRound();
    canvas.current.width = video.current.videoWidth;
    canvas.current.height = video.current.videoHeight;

    let lastTime = -1, candidate = null, since = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      if (!video.current || video.current.currentTime === lastTime) return;
      lastTime = video.current.currentTime;

      const now = performance.now();
      const result = landmarker.detectForVideo(video.current, now);
      const face = result.faceBlendshapes[0];
      drawBox(canvas.current, result.faceLandmarks[0]);
      if (!face) { nums.current.textContent = 'No face in view'; candidate = null; return; }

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

  if (status === 'idle') return <Landing onStart={start} />;

  const live = status === 'live';
  const showGif = gif && gifReady;
  return (
    <main className="booth">
      <section className="cam">
        <video ref={video} playsInline muted hidden={!live} />
        <canvas ref={canvas} hidden={!live} />
        <pre ref={nums} className="nums" />
        {count > 0 && <span key={count} className="count">{count}</span>}
        {mood && <span className="flash" />}
        {!live && (
          <div className="wait">
            <p role="status">{message}</p>
            {status === 'error' && <button onClick={start}>Try again</button>}
          </div>
        )}
        <button className="exit" onClick={exit}>{live ? 'Turn off camera' : 'Go back'}</button>
      </section>

      <section className="result" style={{ background: (mood ?? idea).bg }} aria-live="polite">
        {mood ? (
          <>
            <div className="frame">
              {gif && <img key={gif} src={gif} alt={`${mood.name} GIF`} className={gifReady ? 'gif in' : 'gif'} onLoad={() => setGifReady(true)} onError={() => setGifError('That GIF did not load. Try the next one.')} />}
              {!showGif && <Apple mood={gifError ? 'sad' : mood.id} />}
            </div>
            <h2 key={mood.id}>{mood.name}</h2>
            <p>{gifError || mood.line}</p>
            <button onClick={() => { track('next'); nextRound(); }}>Next meme</button>
          </>
        ) : (
          <>
            <div className="frame"><Apple key={idea.id} mood={status === 'error' ? 'sad' : idea.id} /></div>
            <h2>{status === 'error' ? 'So close' : !live ? 'Warm up your face' : count === 0 ? 'Hold it' : 'Strike a pose'}</h2>
            <p>{status === 'error' ? 'Your face is ready. The camera is not.' : count === 0 ? 'Keep your face in the frame.' : `Out of ideas? ${idea.how}`}</p>
          </>
        )}
        <small>Powered By GIPHY</small>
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
