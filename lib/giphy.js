// GIPHY می‌خواد جستجو از مرورگر انجام بشه، برای همین کلید NEXT_PUBLIC_ داره و مخفی نیست.
const KEY = process.env.NEXT_PUBLIC_GIPHY_KEY;

// هر حالت فقط یک بار جستجو می‌شه (۲۵ تا GIF)، چون کلید بتا ۱۰۰ درخواست در ساعت داره.
const cache = {};

export async function randomGif(query) {
  if (!KEY) throw new Error('کلید GIPHY تنظیم نشده. NEXT_PUBLIC_GIPHY_KEY رو اضافه کن.');

  if (!cache[query]) {
    const params = new URLSearchParams({ api_key: KEY, q: query, limit: '25', rating: 'pg-13' });
    const res = await fetch(`https://api.giphy.com/v1/gifs/search?${params}`).catch(() => null);
    if (!res) throw new Error('به GIPHY وصل نشد. اینترنت رو چک کن.');
    if (res.status === 429) throw new Error('سقف درخواست این ساعت پر شده.');
    if (res.status === 401 || res.status === 403) throw new Error('کلید GIPHY درست نیست.');
    if (!res.ok) throw new Error('GIPHY جواب نداد.');
    const { data } = await res.json();
    if (!data.length) throw new Error('میمی پیدا نشد.');
    cache[query] = data.map((g) => g.images.fixed_height.url);
  }

  const list = cache[query];
  return list[Math.floor(Math.random() * list.length)];
}
