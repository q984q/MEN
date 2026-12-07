/* ============================================================
   /api/notify — Vercel serverless-функция
   Проксирует уведомления в Telegram, чтобы токен бота
   не светился в клиентском JS.
   Переменные окружения (настроить в Vercel → Settings → Env):
     TELEGRAM_BOT_TOKEN  — токен от @BotFather
     TELEGRAM_CHAT_ID    — id чата (узнать у @userinfobot)
   ============================================================ */

const TELEGRAM_API = 'https://api.telegram.org';

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatMessage(payload) {
  const typeMap = {
    whatsapp_click: '💬 Клик WhatsApp',
    form: '📝 Заявка с формы',
    order: '🛒 Заказ из корзины',
    light_check: '💡 Расчёт «хватит ли света»'
  };
  const title = typeMap[payload.type] || '🔔 Событие: ' + escapeHtml(payload.type);
  const lines = [title];

  if (payload.form) lines.push('Форма: ' + escapeHtml(payload.form));
  if (payload.name) lines.push('Имя: ' + escapeHtml(payload.name));
  if (payload.phone) lines.push('Телефон: ' + escapeHtml(payload.phone));
  if (payload.product) lines.push('Товар: ' + escapeHtml(payload.product));
  if (payload.area) lines.push('Площадь: ' + escapeHtml(payload.area) + ' м²');
  if (payload.total) lines.push('Сумма: ' + Number(payload.total).toLocaleString('ru-RU') + ' ₸');
  if (payload.items) lines.push('Позиций: ' + Number(payload.items));
  if (payload.message) lines.push('Сообщение: ' + escapeHtml(payload.message).slice(0, 500));
  if (payload.text) lines.push('Текст: ' + escapeHtml(payload.text).slice(0, 300));
  if (payload.page) lines.push('Страница: ' + escapeHtml(payload.page));
  lines.push('Время: ' + new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Almaty' }));

  return lines.join('\n');
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  /* Токен не настроен — тихо принимаем событие, сайт не ломаем */
  if (!token || !chatId) {
    return res.status(200).json({ ok: true, skipped: 'telegram_not_configured' });
  }

  let payload = req.body;
  if (typeof payload === 'string') {
    try { payload = JSON.parse(payload); } catch (e) { payload = {}; }
  }
  payload = payload || {};

  /* Простейшая защита от спама: пустые события игнорируем */
  if (!payload.type) {
    return res.status(400).json({ ok: false, error: 'missing_type' });
  }

  try {
    const r = await fetch(TELEGRAM_API + '/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: formatMessage(payload),
        disable_web_page_preview: true
      })
    });
    const data = await r.json().catch(function () { return {}; });
    if (!r.ok || data.ok === false) {
      console.error('telegram error', data);
      return res.status(200).json({ ok: false, error: 'telegram_rejected' });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('notify failed', e && e.message);
    /* Не роняем пользователя из-за Telegram */
    return res.status(200).json({ ok: false, error: 'upstream_failed' });
  }
};
