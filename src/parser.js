const DATE = '(?:\\d{1,4}\\s*[./-]\\s*\\d{1,2}\\s*[./-]\\s*\\d{1,4}\\.?)';
const TIME = '(?:\\d{1,2}:\\d{2}(?::\\d{2})?(?:\\s?[AP]M)?)';
const MESSAGE_PATTERNS = [
  new RegExp(`^\\[?(${DATE}),?\\s+(${TIME})\\]?\\s*(?:[-–]\\s*)?([^:]+?):\\s([\\s\\S]*)$`, 'i'),
];
const MEDIA_PATTERN = /<(?:media|image|video|sticker|audio|document) omitted>|(?:image|video|sticker|audio|document) omitted/iu;

export function parseChat(fileContent, order) {
  const messages = [];
  let currentMessage = null;
  const possibleOrders = new Set();
  let ambiguous = false;
  for (const rawLine of fileContent.split(/\r\n?|\n/)) {
    // WhatsApp exports can prefix lines with invisible direction marks (LRM/RLM).
    // Remove them before matching so media entries remain separate messages.
    const line = rawLine.replace(/[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim();
    if (!line) continue;
    const match = MESSAGE_PATTERNS.map((pattern) => line.match(pattern)).find(Boolean);
    if (!match) { if (currentMessage) currentMessage.content += `\n${line}`; continue; }
    if (currentMessage) messages.push(currentMessage);
    const [, dateString, timeString, sender, content] = match;
    const firstOrder = parseDateTime(dateString, timeString, 'DMY');
    const secondOrder = parseDateTime(dateString, timeString, 'MDY');
    if (firstOrder && !secondOrder) possibleOrders.add('DMY');
    if (!firstOrder && secondOrder) possibleOrders.add('MDY');
    if (firstOrder && secondOrder && +firstOrder !== +secondOrder) ambiguous = true;
    currentMessage = { firstOrder, secondOrder, sender: sender.trim(), content: content.trim(), isMedia: MEDIA_PATTERN.test(content) };
  }
  if (currentMessage) messages.push(currentMessage);
  if (possibleOrders.size > 1) return { messages: [], dateIssue: 'mixedDates' };
  const inferredOrder = possibleOrders.values().next().value;
  if (!order && !inferredOrder && ambiguous) return { messages: [], dateIssue: 'chooseDateOrder' };
  const monthFirst = (inferredOrder ?? order) === 'MDY';
  return {
    messages: messages.flatMap(({ firstOrder, secondOrder, ...message }) => {
      const date = monthFirst ? secondOrder : firstOrder;
      return date ? [{ ...message, date }] : [];
    }),
  };
}

function parseDateTime(dateString, timeString, order) {
  const parts = dateString.replace(/\s/g, '').replace(/\.$/, '').split(/[./-]/);
  const [first, second, third] = parts.map(Number);
  const isoFormat = parts[0].length === 4;
  const year = (isoFormat ? first : third) < 100 ? 2000 + (isoFormat ? first : third) : (isoFormat ? first : third);
  const dayFirst = order === 'DMY';
  const day = isoFormat ? third : (dayFirst ? first : second);
  const month = isoFormat ? second : (dayFirst ? second : first);
  const timeMatch = timeString.trim().match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP]M)?/i);
  if (!timeMatch) return null;
  const [, rawHour, rawMinute, rawSecond = '0', meridiem] = timeMatch;
  let hour = Number(rawHour);
  const minute = Number(rawMinute);
  const secondOfMinute = Number(rawSecond);
  if (minute > 59 || secondOfMinute > 59 || (meridiem ? hour < 1 || hour > 12 : hour > 23)) return null;
  if (meridiem) hour = hour % 12 + (meridiem.toUpperCase() === 'PM' ? 12 : 0);
  const date = new Date(year, month - 1, day, hour, minute, secondOfMinute);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}
