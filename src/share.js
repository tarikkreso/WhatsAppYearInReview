export async function shareRecap(stats) {
  const canvas = document.createElement('canvas'); canvas.width = 1080; canvas.height = 1350;
  const ctx = canvas.getContext('2d'); const number = new Intl.NumberFormat(); const people = stats.topParticipants.slice(0, 4); const names = people.map(([name]) => name).join('  ·  ');
  ctx.fillStyle = '#17312a'; ctx.fillRect(0, 0, 1080, 1350); ctx.fillStyle = '#cef1dc'; ctx.beginPath(); ctx.arc(940, 180, 360, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#f6c961'; ctx.beginPath(); ctx.arc(80, 1285, 240, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '600 38px Arial'; ctx.fillText('chat wrapped', 72, 92); ctx.fillStyle = '#8fd2a7'; ctx.font = '500 24px monospace'; ctx.fillText(`${stats.year} RECAP`, 74, 157);
  ctx.fillStyle = '#fff'; ctx.font = '700 150px Arial'; ctx.fillText(number.format(stats.totalMessages), 70, 345); ctx.font = '600 46px Arial'; ctx.fillText('messages', 76, 412);
  ctx.fillStyle = '#a7d9b6'; ctx.font = '500 21px monospace'; ctx.fillText('CHAT BETWEEN', 75, 488); ctx.fillStyle = '#fff'; ctx.font = '600 38px Arial'; ctx.fillText(fitText(ctx, names, 905), 75, 540);
  ctx.fillStyle = '#25463b'; ctx.roundRect(72, 585, 936, 160, 24); ctx.fill(); ctx.fillStyle = '#a7d9b6'; ctx.font = '500 20px monospace'; ctx.fillText('MOST TALKATIVE', 105, 630); ctx.fillStyle = '#fff'; ctx.font = '600 39px Arial'; ctx.fillText(fitText(ctx, people[0]?.[0] || '—', 530), 105, 687); ctx.fillStyle = '#c7dbce'; ctx.font = '400 25px Arial'; ctx.fillText(`${number.format(people[0]?.[1] || 0)} messages`, 105, 720);
  const metrics = [['ACTIVE DAYS', `${stats.activeDays}`], ['LONGEST STREAK', `${stats.longestStreak} days`], ['PEAK HOUR', formatHour(stats.peakHour)], ['BIGGEST DAY', `${number.format(stats.topDay?.[1] || 0)} msgs`]];
  metrics.forEach(([label, value], index) => { const col = index % 2; const row = Math.floor(index / 2); const x = 72 + col * 468; const y = 785 + row * 145; ctx.fillStyle = '#f5f6f1'; ctx.roundRect(x, y, 444, 120, 22); ctx.fill(); ctx.fillStyle = '#557167'; ctx.font = '500 17px monospace'; ctx.fillText(label, x + 25, y + 38); ctx.fillStyle = '#17312a'; ctx.font = '700 37px Arial'; ctx.fillText(value, x + 25, y + 85); });
  ctx.fillStyle = '#a7d9b6'; ctx.font = '500 20px monospace'; ctx.fillText('YOUR VIBE', 78, 1110); ctx.font = '76px Arial'; ctx.fillText(stats.topEmojis.map(([emoji]) => emoji).join('  ') || '✦', 78, 1200); ctx.fillStyle = '#17312a'; ctx.font = '600 25px Arial'; ctx.fillText('Made with Chat Wrapped', 78, 1292);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png')); const file = new File([blob], `chat-wrapped-${stats.year}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) { await navigator.share({ title: 'My Chat Wrapped', files: [file] }); return; }
  const link = document.createElement('a'); link.href = URL.createObjectURL(file); link.download = file.name; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function formatHour(hour) { return `${String(hour).padStart(2, '0')}:00`; }
function fitText(ctx, text, width) { let result = text; while (ctx.measureText(result).width > width && result.length > 1) result = `${result.slice(0, -2)}…`; return result; }
