function parseCookies(req, _res, next) {
  const header = req.headers.cookie;
  const cookies = {};

  if (header && typeof header === 'string') {
    const pairs = header.split(';');
    for (const pair of pairs) {
      const idx = pair.indexOf('=');
      if (idx === -1) continue;
      const key = pair.slice(0, idx).trim();
      const rawVal = pair.slice(idx + 1).trim();
      if (!key) continue;
      try {
        cookies[key] = decodeURIComponent(rawVal);
      } catch (_err) {
        cookies[key] = rawVal;
      }
    }
  }

  req.cookies = cookies;
  next();
}

module.exports = parseCookies;
