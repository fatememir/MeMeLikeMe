// از بالا به پایین چک می‌شن و اولین شرط درست برنده‌ست.
// v = یک عدد (۰ تا ۱)، avg = میانگین چپ و راست صورت.
// برای تنظیم حساسیت فقط عددهای همین جدول رو عوض کن؛ q چیزیه که توی GIPHY جستجو می‌شه.
export const MOODS = [
  { id: 'wink',     fa: 'چشمک',       q: 'wink meme',       bg: '#ffb3d1', test: (v) => Math.abs(v('eyeBlinkLeft') - v('eyeBlinkRight')) > 0.4 },
  { id: 'laughing', fa: 'ترکیدم',     q: 'laughing meme',   bg: '#ffd23f', test: (v, avg) => avg('mouthSmile') > 0.5 && v('jawOpen') > 0.3 },
  { id: 'happy',    fa: 'خوشحال',     q: 'happy meme',      bg: '#ffe27a', test: (v, avg) => avg('mouthSmile') > 0.5 },
  { id: 'shocked',  fa: 'چی؟!',       q: 'shocked meme',    bg: '#8fe0ff', test: (v) => v('jawOpen') > 0.4 },
  { id: 'angry',    fa: 'عصبانی',     q: 'angry meme',      bg: '#ff7a5c', test: (v, avg) => avg('browDown') > 0.4 },
  { id: 'sad',      fa: 'غمگین',      q: 'sad meme',        bg: '#9db8f5', test: (v, avg) => avg('mouthFrown') > 0.3 },
  { id: 'sleepy',   fa: 'خوابم میاد', q: 'sleepy meme',     bg: '#b9a5e8', test: (v, avg) => avg('eyeBlink') > 0.55 },
  { id: 'poker',    fa: 'پوکرفیس',    q: 'poker face meme', bg: '#d9c8ff', test: () => true },
];

export function moodFrom(scores) {
  const v = (name) => scores[name] ?? 0;
  const avg = (name) => (v(name + 'Left') + v(name + 'Right')) / 2;
  return MOODS.find((m) => m.test(v, avg));
}
