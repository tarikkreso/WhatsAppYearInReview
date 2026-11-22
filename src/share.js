const formats = { story: 1920, instagram: 1920, post: 1350 };

export function openSharePreview(stats, copy, demo, trigger) {
  const dialog = document.createElement('dialog');
  dialog.className = 'share-dialog';
  dialog.setAttribute('aria-labelledby', 'share-title');
  dialog.innerHTML = `<div class="share-layout">
    <header><h2 id="share-title">${copy.shareRecap}</h2><button type="button" class="secondary-action" id="close-share" autofocus>${copy.close}</button></header>
    <div class="share-preview"><img alt="${copy.preview}" hidden></div>
    <div class="share-settings">
      <label class="field">${copy.cardFormat}<select id="card-format"><option value="story">${copy.story} · 9:16</option><option value="instagram">${copy.instagram} · 9:16</option><option value="post">${copy.post} · 4:5</option></select></label>
      <label class="field">${copy.cardTheme}<select id="card-theme"><option value="first">${copy.first}</option><option value="silence">${copy.silence}</option></select></label>
      <label class="field">${copy.nameDisplay}<select id="card-names"><option value="initials">${copy.initials}</option><option value="full">${copy.names}</option></select></label>
      <p class="share-tip">${copy.shareTip}</p>
      <button type="button" class="primary-action" id="native-share" hidden>${copy.share}</button>
      <button type="button" class="secondary-action" id="download" disabled>${copy.download}</button>
      <p id="instagram-steps" class="share-tip" hidden>${copy.instagramSteps}</p>
      <button type="button" class="secondary-action" id="copy-link">${copy.copy}</button>
      <input id="app-link" type="url" aria-label="${copy.appLink}" readonly hidden>
      <p id="link-pending" class="share-tip" hidden>${copy.publicLinkPending}</p>
      <p id="share-status" role="status"></p>
    </div>
  </div>`;
  document.body.append(dialog);

  const format = dialog.querySelector('#card-format');
  const names = dialog.querySelector('#card-names');
  const theme = dialog.querySelector('#card-theme');
  const image = dialog.querySelector('img');
  const status = dialog.querySelector('#share-status');
  const nativeShare = dialog.querySelector('#native-share');
  const download = dialog.querySelector('#download');
  const linkField = dialog.querySelector('#app-link');
  const copyLink = dialog.querySelector('#copy-link');
  const instagramSteps = dialog.querySelector('#instagram-steps');
  const pendingLink = dialog.querySelector('#link-pending');
  const publicLink = document.querySelector('meta[property="og:url"]')?.content || '';
  linkField.value = publicLink;
  copyLink.disabled = !publicLink;
  let file;
  let imageUrl;
  let generation = 0;
  let namesChosen = false;

  async function update() {
    const request = ++generation;
    const instagram = format.value === 'instagram';
    instagramSteps.hidden = !instagram || !publicLink;
    linkField.hidden = format.value === 'post' || !publicLink;
    pendingLink.hidden = Boolean(publicLink);
    file = null;
    download.disabled = true;
    nativeShare.disabled = true;
    image.hidden = true;
    status.textContent = copy.preparing;
    try {
      const cardTheme = theme.value;
      const blob = await renderShareCard(stats, copy, format.value, names.value === 'initials', demo, publicLink, cardTheme);
      if (request !== generation || !dialog.open) return;
      if (imageUrl) URL.revokeObjectURL(imageUrl);
      const suffix = cardTheme === 'silence' ? '-longest-silence' : '';
      file = new File([blob], `chat-wrapped-${stats.year}-${format.value}${suffix}.png`, { type: 'image/png' });
      imageUrl = URL.createObjectURL(file);
      image.src = imageUrl;
      image.hidden = false;
      download.disabled = false;
      const canShare = typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] });
      nativeShare.hidden = !canShare;
      nativeShare.disabled = !canShare;
      status.textContent = canShare ? '' : copy.shareUnavailable;
    } catch {
      if (request === generation && dialog.open) status.textContent = copy.failed;
    }
  }

  format.addEventListener('change', () => {
    if (!namesChosen) names.value = format.value === 'post' ? 'full' : 'initials';
    update();
  });
  theme.addEventListener('change', update);
  names.addEventListener('change', () => {
    namesChosen = true;
    update();
  });
  nativeShare.addEventListener('click', async () => {
    if (!file) return;
    try {
      await navigator.share({ title: 'Chat Wrapped', files: [file] });
    } catch (error) {
      if (error.name !== 'AbortError' && dialog.open) status.textContent = copy.shareFailed;
    }
  });
  download.addEventListener('click', () => {
    if (!file) return;
    const anchor = document.createElement('a');
    anchor.href = imageUrl;
    anchor.download = file.name;
    dialog.append(anchor);
    anchor.click();
    anchor.remove();
  });
  copyLink.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(publicLink);
      status.textContent = copy.copied;
    } catch {
      if (!dialog.open) return;
      linkField.hidden = false;
      linkField.focus();
      linkField.select();
      status.textContent = copy.copyFailed;
    }
  });
  dialog.querySelector('#close-share').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    dialog.remove();
    trigger.focus();
  }, { once: true });
  dialog.showModal();
  update();
}

export function renderShareCard(stats, copy, format, initialsOnly, demo, publicLink = '', theme = 'first') {
  const width = 1080;
  const height = formats[format];
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const story = format !== 'post';
  const top = story ? 230 : 78;
  const floor = story ? height - 325 : height - 155;
  const inset = 80;
  const column = width - inset * 2;
  const { total, tied, leaders } = stats.starterSummary;

  ctx.fillStyle = '#112c22';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#234437';
  ctx.beginPath();
  ctx.arc(920, 82, 305, 0, Math.PI * 2);
  ctx.fill();
  drawText(ctx, 'chat wrapped', inset, top, 37, '#bceace', column);
  drawText(ctx, `${copy.recap} ${stats.year}${demo ? ' · DEMO' : ''}`, inset, top + 60, 29, '#fff6e6', column);
  const silence = theme === 'silence';
  drawText(ctx, silence ? copy.silence : copy.first, inset, top + 173, 77, '#fff6e6', column);

  const rowTop = top + (story ? 285 : 235);
  const rowHeight = story ? 168 : 128;
  if (silence) {
    const gap = stats.longestBreak;
    if (gap) {
      drawText(ctx, copy.duration(gap.durationMs), inset, rowTop + 125, 130, '#f5cc75', column);
      drawText(ctx, `${copy.date(gap.start)} → ${copy.date(gap.end)}`, inset, rowTop + 212, 52, '#fff6e6', column);
      drawText(ctx, copy.noMessagesBetween, inset, rowTop + 266, 35, '#bceace', column);
      const sender = initialsOnly ? toInitials(gap.resumedBy, copy.locale) : gap.resumedBy;
      drawText(ctx, copy.resumedBy, inset, rowTop + 375, 34, '#bceace', column);
      drawText(ctx, sender, inset, rowTop + 443, 57, '#fff6e6', column);
    } else {
      drawText(ctx, copy.noBreak, inset, rowTop + 86, 44, '#bceace', column);
    }
  } else if (total) {
    if (tied) drawText(ctx, copy.tied, inset, rowTop - 24, 31, '#f5cc75', column);
    leaders.forEach(({ name, count }, index) => {
      const row = rowTop + rowHeight * index;
      const nameToShow = initialsOnly ? toInitials(name, copy.locale) : name;
      const result = `${copy.number(count)} · ${copy.percent(count / total)}`;
      drawName(ctx, nameToShow, inset, row, column - 265);
      drawText(ctx, result, width - inset, row + 52, 40, '#f5cc75', 300, 'right');
      ctx.fillStyle = '#315747';
      ctx.fillRect(inset, row + 91, column, 12);
      ctx.fillStyle = '#9be8b7';
      ctx.fillRect(inset, row + 91, column * count / total, 12);
    });
    drawText(ctx, copy.starterRule, inset, rowTop + rowHeight * leaders.length + 20, 28, '#bceace', column);
  } else {
    drawText(ctx, copy.noStarters, inset, rowTop + 44, 38, '#bceace', column);
    leaders.forEach(({ name }, index) => {
      const nameToShow = initialsOnly ? toInitials(name, copy.locale) : name;
      drawText(ctx, nameToShow, inset, rowTop + 125 + index * 62, 42, '#ffffff', column);
    });
  }

  const metricWidth = (column - 24) / 2;
  const metrics = [
    [copy.messages, copy.number(stats.totalMessages)],
    silence
      ? [copy.active, copy.number(stats.activeDays)]
      : [copy.break, stats.longestBreak ? copy.duration(stats.longestBreak.durationMs) : '—'],
  ];
  metrics.forEach(([label, value], index) => {
    const x = inset + index * (metricWidth + 24);
    ctx.fillStyle = index === 0 ? '#bceace' : '#f5cc75';
    ctx.beginPath();
    ctx.roundRect(x, floor - 224, metricWidth, 151, 26);
    ctx.fill();
    drawText(ctx, label, x + 24, floor - 173, 27, '#122e23', metricWidth - 48);
    drawText(ctx, value, x + 24, floor - 108, 54, '#122e23', metricWidth - 48);
  });
  if (story && publicLink) {
    const linkTop = floor - 43;
    ctx.fillStyle = '#fff6e6';
    ctx.beginPath();
    ctx.roundRect(inset, linkTop, column, 148, 26);
    ctx.fill();
    drawText(ctx, copy.tryApp, inset + 32, linkTop + 48, 30, '#325748', column - 64);
    drawText(ctx, publicLink.replace(/\/$/, ''), inset + 32, linkTop + 110, 49, '#112c22', column - 64);
  } else {
    drawText(ctx, 'Chat Wrapped', inset, floor, 29, '#bceace', column);
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('PNG export failed')), 'image/png');
  });
}

function toInitials(name, locale) {
  return name.trim().split(/\s+/u).slice(0, 3)
    .map((word) => Array.from(word)[0]?.toLocaleUpperCase(locale) ?? '')
    .join('');
}

function drawName(ctx, name, x, row, limit) {
  ctx.font = '700 38px system-ui, sans-serif';
  if (ctx.measureText(name).width <= limit) {
    drawText(ctx, name, x, row + 52, 46, '#ffffff', limit);
    return;
  }
  const words = name.split(/\s+/u);
  let cut = 1;
  while (cut < words.length - 1 && ctx.measureText(words.slice(0, cut + 1).join(' ')).width <= limit) cut++;
  const nameLines = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')].filter(Boolean);
  nameLines.forEach((line, index) => drawText(ctx, line, x, row + 35 + index * 40, 38, '#ffffff', limit));
}

function drawText(ctx, value, x, y, size, color, limit, align = 'left') {
  const setFont = () => { ctx.font = `700 ${size}px system-ui, sans-serif`; };
  setFont();
  while (size > 24 && ctx.measureText(value).width > limit) {
    size -= 2;
    setFont();
  }
  if (ctx.measureText(value).width > limit) {
    const characters = Array.from(value);
    do { characters.pop(); } while (characters.length && ctx.measureText(characters.join('') + '…').width > limit);
    value = characters.join('') + '…';
  }
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
}
