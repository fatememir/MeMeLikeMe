// از بالا به پایین چک می‌شن و اولین شرط درست برنده‌ست.
// test: v = یک عدد (۰ تا ۱)، avg = میانگین چپ و راست صورت. برای تنظیم حساسیت فقط عددهای همین‌جا رو عوض کن.
// q: چیزی که توی GIPHY جستجو می‌شه.
// line: جمله‌ی بعد از پیدا شدن میم | top/bottom: نوشته‌ی روی سیب | read: عدد نمونه‌ی صفحه‌ی اول
export const MOODS = [
  { id: 'wink', name: 'Wink', q: 'wink meme', bg: '#ffb3d1',
    line: 'Smooth. Nobody saw that but us.',
    top: 'Told them I read it', bottom: 'I did not', read: 'blinkL 0.81',
    // چشمک واقعی معمولاً چشم رو کامل نمی‌بنده، پس جمع شدن چشم (squint) رو هم حساب می‌کنیم
    test: (v) => {
      const closed = (side) => v('eyeBlink' + side) + v('eyeSquint' + side);
      return Math.abs(closed('Left') - closed('Right')) > 0.5;
    } },
  { id: 'laughing', name: 'Laughing', q: 'laughing meme', bg: '#ffd23f',
    line: 'Whatever it was, tell us later.',
    top: 'Laughing at my joke', bottom: 'Before I tell it', read: 'jawOpen 0.46',
    test: (v, avg) => avg('mouthSmile') > 0.5 && v('jawOpen') > 0.3 },
  { id: 'happy', name: 'Happy', q: 'happy meme', bg: '#ffe89a',
    line: 'Good day, clearly. Hold on to it.',
    top: 'Meeting cancelled', bottom: 'Best news all week', read: 'smile 0.89',
    test: (v, avg) => avg('mouthSmile') > 0.5 },
  { id: 'shocked', name: 'Shocked', q: 'shocked meme', bg: '#8fe0ff',
    line: 'We gasped too.',
    top: 'Checked my balance', bottom: 'On purpose', read: 'jawOpen 0.72',
    test: (v) => v('jawOpen') > 0.4 },
  // قبل از Angry و Sad، چون چشم بسته ابروها رو هم پایین میاره
  { id: 'sleepy', name: 'Sleepy', q: 'sleepy meme', bg: '#c3b0f0',
    line: 'You can open your eyes now.',
    top: 'One more episode', bottom: 'Four hours ago', read: 'blinkL 0.77',
    test: (v, avg) => avg('eyeBlink') > 0.4 },
  { id: 'angry', name: 'Angry', q: 'angry meme', bg: '#ff8468',
    line: 'Okay. Deep breath. Here is a GIF.',
    top: 'It worked yesterday', bottom: 'I changed nothing', read: 'browDown 0.64',
    test: (v, avg) => avg('browDown') > 0.4 },
  { id: 'sad', name: 'Sad', q: 'sad meme', bg: '#a9c1fa',
    line: 'There, there. This might help.',
    top: 'There was one slice left', bottom: 'Was', read: 'pout 0.66',
    // mouthFrown توی عمل خیلی کم بالا می‌ره؛ لب برچیده بیشتر با mouthShrugLower دیده می‌شه
    test: (v, avg) => v('mouthShrugLower') > 0.35 || avg('mouthFrown') > 0.3 },
  { id: 'poker', name: 'Poker face', q: 'poker face meme', bg: '#a8dfb8',
    line: 'Impossible to read. We tried.',
    top: 'I am fine', bottom: 'This is my face', read: 'smile 0.02',
    test: () => true },
];

export function moodFrom(scores) {
  const v = (name) => scores[name] ?? 0;
  const avg = (name) => (v(name + 'Left') + v(name + 'Right')) / 2;
  return MOODS.find((m) => m.test(v, avg));
}
