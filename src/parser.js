const DATE = '(?:\\d{1,4}\\s*[./-]\\s*\\d{1,2}\\s*[./-]\\s*\\d{1,4}\\.?)';
const TIME = '(?:\\d{1,2}:\\d{2}(?::\\d{2})?(?:\\s?[AP]M)?)';
const MESSAGE_PATTERNS = [
  new RegExp(`^\\[?(${DATE}),?\\s+(${TIME})\\]?\\s*(?:[-–]\\s*)?([^:]+?):\\s([\\s\\S]*)$`, 'i'),
];
const MEDIA_PATTERN = /<(?:media|image|video|sticker|audio|document) omitted>|(?:image|video|sticker|audio|document) omitted/iu;

export function parseChat(fileContent) {
  const messages = [];
  let currentMessage = null;
  for (const rawLine of fileContent.split(/\r?\n/)) {
    // WhatsApp exports can prefix lines with invisible direction marks (LRM/RLM).
    // Remove them before matching so media entries remain separate messages.
    const line = rawLine.replace(/[\u200e\u200f\u202a-\u202e]/g, '').trim();
    if (!line) continue;
    const match = MESSAGE_PATTERNS.map((pattern) => line.match(pattern)).find(Boolean);
    if (!match) { if (currentMessage) currentMessage.content += `\n${line}`; continue; }
    if (currentMessage) messages.push(currentMessage);
    const [, dateString, timeString, sender, content] = match;
    currentMessage = { date: parseDateTime(dateString, timeString), sender: sender.trim(), content: content.trim(), isMedia: MEDIA_PATTERN.test(content) };
  }
  if (currentMessage) messages.push(currentMessage);
  return messages.filter((message) => !Number.isNaN(message.date.getTime()));
}

function parseDateTime(dateString, timeString) {
  const parts = dateString.replace(/\s/g, '').replace(/\.$/, '').split(/[./-]/);
  const [first, second, third] = parts.map(Number);
  const isoFormat = parts[0].length === 4;
  const year = (isoFormat ? first : third) < 100 ? 2000 + (isoFormat ? first : third) : (isoFormat ? first : third);
  const dayFirst = first > 12 || second <= 12;
  const day = isoFormat ? third : (dayFirst ? first : second);
  const month = isoFormat ? second : (dayFirst ? second : first);
  const timeMatch = timeString.trim().match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP]M)?/i);
  if (!timeMatch) return new Date(NaN);
  let [, rawHour, rawMinute, rawSecond = '0', meridiem] = timeMatch;
  let hour = Number(rawHour);
  if (meridiem) hour = hour % 12 + (meridiem.toUpperCase() === 'PM' ? 12 : 0);
  return new Date(year, month - 1, day, hour, Number(rawMinute), Number(rawSecond));
}
