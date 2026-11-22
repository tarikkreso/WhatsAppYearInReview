const STOP_WORDS = new Set(['the', 'and', 'that', 'this', 'with', 'you', 'for', 'are', 'was', 'but', 'have', 'not', 'just', 'from', 'your', 'will', 'nje', 'ima', 'ali', 'sam', 'jesi', 'kad', 'kako', 'što', 'sta', 'da', 'na', 'je', 'se', 'u', 'i', 'to', 'ne']);

export function analyzeChat(messages, selectedYear) {
  const allMessages = messages.filter((message) => !Number.isNaN(message.date.getTime()));
  const years = [...new Set(allMessages.map((message) => message.date.getFullYear()))].sort((a, b) => b - a);
  const year = selectedYear ?? years[0];
  const validMessages = allMessages.filter((message) => message.date.getFullYear() === year).sort((a, b) => a.date - b.date);
  if (!validMessages.length) return null;
  const stats = { year, years, totalMessages: validMessages.length, participants: {}, hourly: Array(24).fill(0), weekdays: Array(7).fill(0), monthly: Array(12).fill(0), timeline: {}, emojis: {}, words: {}, wordsByParticipant: {}, conversationStarters: {}, media: 0, totalWords: 0, longestMessage: null, longestMessages: [], longestBreak: null, longestStreak: 0, topDay: null, replyMinutes: [] };
  for (const key of ['participants', 'words', 'wordsByParticipant', 'conversationStarters']) {
    stats[key] = Object.create(null);
  }
  let lastMessage = null;
  for (const message of validMessages) {
    stats.participants[message.sender] = (stats.participants[message.sender] || 0) + 1;
    stats.hourly[message.date.getHours()]++; stats.weekdays[message.date.getDay()]++; stats.monthly[message.date.getMonth()]++;
    const key = localDateKey(message.date); stats.timeline[key] = (stats.timeline[key] || 0) + 1;
    if (message.isMedia) stats.media++;
    if (!message.isMedia) {
      const messageWords = message.content.match(/[\p{L}\p{N}']+/gu) || [];
      stats.totalWords += messageWords.length;
      const messageRecord = { sender: message.sender, wordCount: messageWords.length, content: message.content };
      stats.longestMessages.push(messageRecord);
      if (!stats.longestMessage || messageWords.length > stats.longestMessage.wordCount) stats.longestMessage = messageRecord;
      if (!stats.wordsByParticipant[message.sender]) stats.wordsByParticipant[message.sender] = Object.create(null);
      for (const word of messageWords.map((word) => word.toLowerCase())) if (word.length >= 3 && !STOP_WORDS.has(word)) { stats.words[word] = (stats.words[word] || 0) + 1; stats.wordsByParticipant[message.sender][word] = (stats.wordsByParticipant[message.sender][word] || 0) + 1; }
      for (const emoji of message.content.match(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu) || []) stats.emojis[emoji] = (stats.emojis[emoji] || 0) + 1;
    }
    if (lastMessage && message.date > lastMessage.date) {
      const gapMs = message.date - lastMessage.date;
      if (!stats.longestBreak || gapMs > stats.longestBreak.durationMs) {
        stats.longestBreak = { durationMs: gapMs, start: lastMessage.date, end: message.date, resumedBy: message.sender };
      }
    }
    if (lastMessage && message.date - lastMessage.date > 6 * 60 * 60 * 1000) stats.conversationStarters[message.sender] = (stats.conversationStarters[message.sender] || 0) + 1;
    if (lastMessage && lastMessage.sender !== message.sender) { const minutes = (message.date - lastMessage.date) / 60000; if (minutes > 0 && minutes <= 360) stats.replyMinutes.push(minutes); }
    lastMessage = message;
  }
  const days = Object.keys(stats.timeline).sort(); let run = 0;
  for (let index = 0; index < days.length; index++) { run = index && daysBetween(days[index - 1], days[index]) === 1 ? run + 1 : 1; stats.longestStreak = Math.max(stats.longestStreak, run); }
  stats.topDay = Object.entries(stats.timeline).sort((a, b) => b[1] - a[1])[0];
  const participantNames = Object.keys(stats.participants);
  if (participantNames.length === 2) {
    stats.longestMessages = participantNames
      .map((sender) => stats.longestMessages.filter((message) => message.sender === sender).sort((a, b) => b.wordCount - a.wordCount)[0])
      .filter(Boolean)
      .sort((a, b) => b.wordCount - a.wordCount);
  } else {
    stats.longestMessages = stats.longestMessages.sort((a, b) => b.wordCount - a.wordCount).slice(0, 2);
  }
  stats.topEmojis = topEntries(stats.emojis, 5); stats.topWords = topEntries(stats.words, 5); stats.topParticipants = topEntries(stats.participants, 4);
  stats.peakHour = stats.hourly.indexOf(Math.max(...stats.hourly));
  stats.peakWeekday = stats.weekdays.indexOf(Math.max(...stats.weekdays));
  stats.busiestMonth = stats.monthly.indexOf(Math.max(...stats.monthly));
  stats.weekendMessages = stats.weekdays[0] + stats.weekdays[6];
  // Late night runs from 10 p.m. through 3:59 a.m. in the export's clock time.
  stats.lateNightMessages = [...stats.hourly.slice(22), ...stats.hourly.slice(0, 4)]
    .reduce((sum, count) => sum + count, 0);
  stats.activeDays = days.length;
  stats.messagesPerActiveDay = Math.round(stats.totalMessages / stats.activeDays);
  stats.averagePerDay = stats.totalMessages / (new Date(stats.year, 1, 29).getMonth() === 1 ? 366 : 365);
  stats.mediaPercentage = Math.round(stats.media / stats.totalMessages * 100);
  const total = Object.values(stats.conversationStarters).reduce((sum, count) => sum + count, 0);
  const starters = Object.keys(stats.participants)
    .map((name) => ({ name, count: stats.conversationStarters[name] ?? 0 }))
    .sort((a, b) => b.count - a.count);
  stats.starterSummary = {
    total,
    tied: total > 0 && starters[0]?.count === starters[1]?.count,
    leaders: starters.slice(0, 3),
  };
  stats.topWordsByParticipant = Object.fromEntries(Object.entries(stats.wordsByParticipant).map(([sender, words]) => [sender, topEntries(words, 5)]));
  stats.averageReply = stats.replyMinutes.length ? Math.round(stats.replyMinutes.reduce((sum, value) => sum + value, 0) / stats.replyMinutes.length) : null;
  return stats;
}
function topEntries(source, length) { return Object.entries(source).sort((a, b) => b[1] - a[1]).slice(0, length); }
function localDateKey(date) { return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-'); }
function daysBetween(a, b) { return Math.round((Date.parse(`${b}T00:00:00`) - Date.parse(`${a}T00:00:00`)) / 86400000); }
