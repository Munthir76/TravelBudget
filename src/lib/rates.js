const cache = new Map();

export async function getRates(base) {
  const old = cache.get(base);
  if (old && old.expires > Date.now()) return old.data;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`, {
      signal: controller.signal
    });
    if (!response.ok) throw new Error('Rate service unavailable. Try again.');

    const data = await response.json();
    if (data.result !== 'success' || !data.rates) throw new Error('Rates could not be loaded.');

    // Cache until the next daily update, or for one hour if that time is unknown
    const expires = data.time_next_update_unix * 1000;
    cache.set(base, { data, expires: expires > Date.now() ? expires : Date.now() + 3600000 });
    return data;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('Request timed out. Please try again.');
    // fetch throws a TypeError when the network cannot be reached
    if (error instanceof TypeError) {
      throw new Error('Could not reach the rate service. Check your internet connection.');
    }
    // response.json() throws a SyntaxError for a malformed reply
    if (error instanceof SyntaxError) throw new Error('Rates could not be loaded.');
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
