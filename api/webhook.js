// Telegram webhook -> Google Apps Script (doPost)
// Vercel Environment Variables:
//   APPS_SCRIPT_URL  - Apps Script veb-ilova URL (oxiri /exec)
//   WEBHOOK_SECRET   - tasodifiy uzun matn (Apps Script dagi WEBHOOK_KEY bilan bir xil)

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).send('ok');
  }

  const secret = process.env.WEBHOOK_SECRET || '';
  if (secret && req.headers['x-telegram-bot-api-secret-token'] !== secret) {
    return res.status(401).send('unauthorized');
  }

  const target = process.env.APPS_SCRIPT_URL;
  if (!target) {
    return res.status(500).send('APPS_SCRIPT_URL sozlanmagan');
  }

  const url = target + (target.includes('?') ? '&' : '?') + 'key=' + encodeURIComponent(secret);

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
      redirect: 'manual',
      signal: ctrl.signal
    });
  } catch (err) {
    console.error('Apps Script ga yuborishda xato:', err && err.message);
  } finally {
    clearTimeout(timer);
  }

  return res.status(200).send('ok');
};
