import { parseChat } from './parser.js';
import { analyzeChat } from './analytics.js';
import { demoChat } from './demo.js';
import { getCopy, getLanguage, saveLanguage } from './i18n.js';
import { openSharePreview } from './share.js';
import './v2.css';

export function initUI(state) {
  const app = document.querySelector('#app');
  let language = getLanguage();
  let demo = false;
  let importError = '';
  let importing = false;
  let importRequest = 0;
  let pendingChat = null;

  function showRecap(messages, isDemo) {
    importRequest++;
    importing = false;
    importError = '';
    pendingChat = null;
    demo = isDemo;
    state.chatData = messages;
    state.stats = analyzeChat(messages);
    render('#results-title');
  }

  function reset() {
    state.chatData = null;
    state.stats = null;
    demo = false;
    render('#file-button');
  }

  async function importFile(file) {
    if (!file) return;
    const request = ++importRequest;
    pendingChat = null;
    const isZip = /\.zip$/i.test(file.name);
    let error = '';
    if (!isZip && !/\.txt$/i.test(file.name)) error = 'typeError';
    else if (!file.size) error = 'emptyError';
    importError = error;
    importing = !error;
    render('#file-button');
    if (error) return;

    try {
      const result = isZip
        ? await (await import('./zip-import.js')).readZipChat(file)
        : { content: await file.text() };
      if (request !== importRequest) return;
      if (result.error) importError = result.error;
      else return readChat(result.content);
    } catch {
      if (request !== importRequest) return;
      importError = isZip ? 'zipError' : 'readError';
    }
    importing = false;
    render();
  }

  function readChat(content, order) {
    const { messages, dateIssue } = parseChat(content, order);
    if (messages.length) return showRecap(messages, false);
    importing = false;
    if (dateIssue === 'chooseDateOrder') {
      pendingChat = content;
      render('#date-order');
      return;
    }
    pendingChat = null;
    importError = dateIssue || (content.trim() ? 'formatError' : 'emptyError');
    render();
  }

  function render(focusTarget) {
    const copy = getCopy(language);
    document.documentElement.lang = language;
    document.title = `Chat Wrapped — ${copy.title}`;
    app.innerHTML = `<div class="app-frame">
      <header class="site-header">
        ${state.stats ? '<button type="button" class="brand" id="home">chat <i>wrapped</i></button>' : '<span class="brand">chat <i>wrapped</i></span>'}
        <label class="field"><span>${copy.language}</span><select id="language"><option value="en">EN</option><option value="bs">BS</option></select></label>
      </header>
      ${state.stats ? resultsMarkup(state.stats, copy, demo) : welcomeMarkup(copy, importError, importing, pendingChat !== null)}
    </div>`;
    const localeInput = app.querySelector('#language');
    localeInput.value = language;
    localeInput.addEventListener('change', () => {
      language = localeInput.value;
      saveLanguage(language);
      render('#language');
    });

    if (state.stats) {
      app.querySelector('#home').addEventListener('click', reset);
      app.querySelector('#import-own').addEventListener('click', reset);
      app.querySelector('#year-select').addEventListener('change', (event) => {
        state.stats = analyzeChat(state.chatData, Number(event.target.value));
        render('#year-select');
      });
      const shareButton = app.querySelector('#share-recap');
      shareButton.addEventListener('click', () => openSharePreview(state.stats, copy, demo, shareButton));
    } else {
      const picker = app.querySelector('#file-input');
      app.querySelector('#file-button').addEventListener('click', () => picker.click());
      picker.addEventListener('change', () => importFile(picker.files[0]));
      app.querySelector('#demo-button').addEventListener('click', () => showRecap(parseChat(demoChat, 'DMY').messages, true));
      app.querySelector('#date-format-form')?.addEventListener('submit', (event) => {
        event.preventDefault();
        readChat(pendingChat, app.querySelector('#date-order').value);
      });
      const dropZone = app.querySelector('#drop-zone');
      dropZone.addEventListener('dragover', (event) => {
        event.preventDefault();
        dropZone.classList.add('dragover');
      });
      dropZone.addEventListener('dragleave', (event) => {
        if (!dropZone.contains(event.relatedTarget)) dropZone.classList.remove('dragover');
      });
      dropZone.addEventListener('drop', (event) => {
        event.preventDefault();
        dropZone.classList.remove('dragover');
        importFile(event.dataTransfer.files[0]);
      });
    }
    if (focusTarget) app.querySelector(focusTarget)?.focus();
  }
  render();
}

function welcomeMarkup(copy, error, importing, needsDateOrder) {
  return `<main class="welcome-v2">
    <div class="intro-v2"><h1>${copy.title}</h1><p>${copy.intro}</p></div>
    <section class="surface import-panel">
      <div id="drop-zone" class="drop-target">
        <button type="button" class="primary-action" id="file-button" aria-describedby="privacy import-feedback">${copy.choose}</button>
        <input type="file" id="file-input" accept=".txt,.zip,text/plain,application/zip" hidden>
        <small>${copy.drop}</small>
      </div>
      <p id="privacy">${copy.private}</p>
      <div id="import-feedback" role="${error ? 'alert' : 'status'}">${error ? copy[error] : importing ? copy.reading : ''}</div>
      ${needsDateOrder ? `<form id="date-format-form" class="date-format-form">
        <p id="date-order-help">${copy.chooseDateOrder}</p>
        <label class="field">${copy.dateOrder}
          <select id="date-order" required aria-describedby="date-order-help">
            <option value="">${copy.selectDateOrder}</option>
            <option value="DMY">DD/MM · ${copy.dayFirstExample}</option>
            <option value="MDY">MM/DD · ${copy.monthFirstExample}</option>
          </select>
        </label>
        <button class="secondary-action" type="submit">${copy.continueImport}</button>
      </form>` : ''}
      <button type="button" class="secondary-action" id="demo-button">${copy.demo} <span aria-hidden="true">↗</span></button>
      <details class="export-guide"${error ? ' open' : ''}>
        <summary>${copy.instructions}</summary>
        <p><strong>iPhone</strong> ${copy.iphone}</p>
        <p><strong>Android</strong> ${copy.android}</p>
        <p>${copy.zipHint}</p>
      </details>
    </section>
  </main>`;
}

function resultsMarkup(stats, copy, demo) {
  const { number, date, duration } = copy;
  const lead = stats.topParticipants[0];
  const weekday = new Intl.DateTimeFormat(copy.locale, { weekday: 'long' });
  const month = new Intl.DateTimeFormat(copy.locale, { month: 'short' });
  const metrics = [
    [copy.talkative, lead[0], `${number(lead[1])} ${copy.posts}`],
    [copy.peak, `${String(stats.peakHour).padStart(2, '0')}:00`],
    [copy.streak, copy.days(stats.longestStreak)],
    [copy.replies, stats.averageReply === null ? copy.noData : duration(stats.averageReply * 60000)],
    [copy.active, number(stats.activeDays), `${number(stats.messagesPerActiveDay)} ${copy.dayAverage}`],
    [copy.words, number(stats.totalWords)],
    [copy.weekday, weekday.format(new Date(2026, 0, 4 + stats.peakWeekday))],
    [copy.media, copy.percent(stats.media / stats.totalMessages), `${number(stats.media)} ${copy.mediaNote}`],
    [copy.average, new Intl.NumberFormat(copy.locale, { maximumFractionDigits: 2 }).format(stats.averagePerDay), copy.yearAverage],
    [copy.busiest, date(new Date(`${stats.topDay[0]}T12:00:00`)), `${number(stats.topDay[1])} ${copy.posts}`],
    [copy.busiestMonth, new Intl.DateTimeFormat(copy.locale, { month: 'long' }).format(new Date(stats.year, stats.busiestMonth, 1)), `${number(stats.monthly[stats.busiestMonth])} ${copy.posts}`],
    [copy.weekend, copy.percent(stats.weekendMessages / stats.totalMessages), `${number(stats.weekendMessages)} ${copy.posts}`],
    [copy.lateNight, copy.percent(stats.lateNightMessages / stats.totalMessages), `${number(stats.lateNightMessages)} ${copy.posts} · ${copy.lateNightHours}`],
  ];
  const longestBreak = stats.longestBreak;
  return `<main class="results-v2">
    <header class="recap-header">
      <div>${demo ? `<p class="demo-label">${copy.demoLabel}</p>` : ''}
        <h1 id="results-title" tabindex="-1">${copy.recap} ${stats.year}</h1></div>
      <label class="field"><span>${copy.year}</span><select id="year-select">
        ${stats.years.map((year) => `<option${year === stats.year ? ' selected' : ''}>${year}</option>`).join('')}
      </select></label>
    </header>
    <div class="highlights-v2">
      <section class="surface hero-v2">
        <h2>${copy.messages}</h2><strong class="headline-number">${number(stats.totalMessages)}</strong>
        <button type="button" class="primary-action" id="share-recap">${copy.shareRecap} ↗</button>
      </section>
      <section class="surface starter-panel">
        <h2>${copy.first}</h2>${startersMarkup(stats.starterSummary, copy)}
      </section>
      <section class="surface break-panel">
        <h2>${copy.break}</h2>
        ${longestBreak ? `<strong>${escapeHtml(duration(longestBreak.durationMs))}</strong>
          <p>${date(longestBreak.start)} → ${date(longestBreak.end)}</p>` : `<p>${copy.noBreak}</p>`}
      </section>
    </div>
    <h2 class="details-heading">${copy.details}</h2>
    <div class="metrics-v2">${metrics.map(([label, value, note]) => `<section class="surface stat-v2">
      <h3>${label}</h3><strong>${escapeHtml(value)}</strong>${note ? `<small>${escapeHtml(note)}</small>` : ''}
    </section>`).join('')}</div>
    <div class="detail-grid">
      <section class="surface"><h3>${copy.months}</h3>
        <ol class="months-v2">${stats.monthly.map((count, index) => `<li>
          <span>${month.format(new Date(stats.year, index, 1))}</span>
          <meter min="0" max="${Math.max(...stats.monthly)}" value="${count}" aria-label="${month.format(new Date(stats.year, index, 1))}"></meter>
          <strong>${number(count)}</strong>
        </li>`).join('')}</ol>
      </section>
      <section class="surface"><h3>${copy.people}</h3>
        <ul class="people-v2">${Object.entries(stats.participants).sort((a, b) => b[1] - a[1]).map(([name, count]) => `<li>
          <strong>${escapeHtml(name)}</strong> <span>${number(count)} ${copy.posts}</span>
          ${stats.topWordsByParticipant[name]?.length ? `<small>${copy.wordsNote} · ${tokens(stats.topWordsByParticipant[name], number)}</small>` : ''}
        </li>`).join('')}</ul>
      </section>
      <section class="surface"><h3>${copy.longest}</h3>
        ${stats.longestMessages.length ? stats.longestMessages.map(({ sender, wordCount, content }) => `<details class="long-message">
          <summary>${escapeHtml(sender)} · ${number(wordCount)} ${copy.wordUnit}</summary>
          <blockquote>${escapeHtml(content)}</blockquote>
        </details>`).join('') : `<p>${copy.noText}</p>`}
      </section>
      <section class="surface"><h3>${copy.vibe}</h3>
        <p>${tokens(stats.topEmojis, number) || '—'}</p><p>${tokens(stats.topWords, number) || '—'}</p>
      </section>
    </div>
    <footer class="recap-footer"><button type="button" class="secondary-action" id="import-own">${copy.importOwn}</button></footer>
  </main>`;
}

function startersMarkup({ total, tied, leaders }, copy) {
  if (!total) return `<p>${copy.noStarters}</p>`;
  return `${tied ? `<p class="tie-label">${copy.tied}</p>` : ''}
    <ul class="starter-list">${leaders.map(({ name, count }) => `<li>
      <span>${escapeHtml(name)}</span><strong>${copy.number(count)} · ${copy.percent(count / total)}</strong>
    </li>`).join('')}</ul><p class="starter-rule">${copy.starterRule}</p>`;
}

function tokens(entries, number) {
  return entries.map(([label, count]) => `${escapeHtml(label)} ×${number(count)}`).join(' · ');
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}
