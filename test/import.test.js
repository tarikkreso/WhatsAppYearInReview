import assert from 'node:assert/strict';
import { test } from 'node:test';
import { zipSync, strToU8 } from 'fflate';
import { parseChat } from '../src/parser.js';
import { analyzeChat } from '../src/analytics.js';
import { readZipChat } from '../src/zip-import.js';

const usChat = '12/13/26, 10:00 AM - Alex: first\n12/4/26, 10:00 AM - Robin: second';
const monthDays = ({ messages }) => messages.map(({ date }) => [date.getMonth() + 1, date.getDate()]);

test('one US or day-first format applies to the entire export', () => {
  assert.deepEqual(monthDays(parseChat(usChat)), [[12, 13], [12, 4]]);
  assert.deepEqual(monthDays(parseChat('[13. 12. 2026., 10:00] Alex: today\n[4. 12. 2026., 10:00] Robin: earlier')), [[12, 13], [12, 4]]);
});

test('ambiguous dates require an explicit choice, while ISO dates do not', () => {
  const ambiguous = '[04/06/26, 10:00] Alex: hi';
  assert.equal(parseChat(ambiguous).dateIssue, 'chooseDateOrder');
  assert.deepEqual(monthDays(parseChat(ambiguous, 'DMY')), [[6, 4]]);
  assert.deepEqual(monthDays(parseChat(ambiguous, 'MDY')), [[4, 6]]);
  assert.deepEqual(monthDays(parseChat('[2026-06-04, 10:00] Alex: hi')), [[6, 4]]);
  assert.equal(parseChat(usChat + '\n[13/12/26, 10:00] Alex: mixed').dateIssue, 'mixedDates');
  assert.equal(parseChat('[31/02/26, 10:00] Alex: invalid').messages.length, 0);
});

test('ZIP import prefers the WhatsApp transcript over other text and media', async () => {
  const zipped = new Blob([zipSync({
    'Export/_chat.txt': strToU8(usChat),
    'notes.txt': strToU8('not the transcript'),
    'image.jpg': new Uint8Array(1024),
  })]);
  const { content } = await readZipChat(zipped);
  const { messages } = parseChat(content);
  assert.deepEqual(monthDays({ messages }), [[12, 13], [12, 4]]);
  assert.equal(analyzeChat(messages).longestBreak.resumedBy, 'Alex');
});

test('ZIP import identifies missing and ambiguous transcripts', async () => {
  const archive = (entries) => new Blob([zipSync(entries)]);
  assert.equal((await readZipChat(archive({ 'image.jpg': new Uint8Array(8) }))).error, 'zipNoChat');
  assert.equal((await readZipChat(archive({ 'a.txt': strToU8('a'), 'b.txt': strToU8('b') }))).error, 'zipMultiple');
});
