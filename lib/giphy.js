// GIPHY می‌خواد جستجو از مرورگر انجام بشه، برای همین کلید NEXT_PUBLIC_ داره و مخفی نیست.
const KEY = process.env.NEXT_PUBLIC_GIPHY_KEY;

// GIPHY اجازه‌ی کش کردن جواب‌ها رو نمی‌ده، پس هر میم یک درخواسته (کلید بتا: ۱۰۰ تا در ساعت).
// برای تصادفی بودن، هر بار یکی از ۵۰ نتیجه‌ی اول رو می‌گیریم.

export async function randomGif(query) {
  if (!KEY) throw new Error('The GIPHY key is missing. Set NEXT_PUBLIC_GIPHY_KEY.');

  const offset = Math.floor(Math.random() * 50);
  const params = new URLSearchParams({ api_key: KEY, q: query, limit: '1', offset, rating: 'pg-13' });
  const res = await fetch(`https://api.giphy.com/v1/gifs/search?${params}`).catch(() => null);
  if (!res) throw new Error('Could not reach GIPHY. Check your connection.');
  if (res.status === 429) throw new Error('We used up this hour’s GIFs. Come back in a bit.');
  if (res.status === 401 || res.status === 403) throw new Error('GIPHY did not accept the key.');
  if (!res.ok) throw new Error('GIPHY is not answering. Try the next one.');
  const { data } = await res.json();
  if (!data.length) throw new Error('No GIF came back. Try the next one.');
  const { downsized, fixed_height } = data[0].images; // downsized واضح‌تره، ولی همیشه نیست
  return downsized?.url || fixed_height.url;
}
