const MESSAGE_PATTERNS = [
  /^\[(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AP]M)?)\]\s([^:]+?):\s([\s\S]*)$/i,
  /^(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AP]M)?)\s[-–]\s([^:]+?):\s([\s\S]*)$/i,
];
const MEDIA_PATTERN = /<(?:media|image|video|sticker|audio|document) omitted>|(?:image|video|sticker|audio|document) omitted/iu;

export function parseChat(fileContent) {
  const messages = [];
  let currentMessage = null;
  for (const rawLine of fileContent.split(/\r?\n/)) {
    const line = rawLine.trim();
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
  const [first, second, rawYear] = dateString.split(/[./-]/).map(Number);
  const year = rawYear < 100 ? 2000 + rawYear : rawYear;
  const dayFirst = first > 12 || second <= 12;
  const day = dayFirst ? first : second;
  const month = dayFirst ? second : first;
  const timeMatch = timeString.trim().match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP]M)?/i);
  if (!timeMatch) return new Date(NaN);
  let [, rawHour, rawMinute, rawSecond = '0', meridiem] = timeMatch;
  let hour = Number(rawHour);
  if (meridiem) hour = hour % 12 + (meridiem.toUpperCase() === 'PM' ? 12 : 0);
  return new Date(year, month - 1, day, hour, Number(rawMinute), Number(rawSecond));
}
