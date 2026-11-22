import { unzipSync } from 'fflate';

const maxArchiveBytes = 100 * 1024 * 1024;
const maxChatBytes = 32 * 1024 * 1024;

export async function readZipChat(file) {
  if (file.size > maxArchiveBytes) return { error: 'zipTooLarge' };
  const archive = new Uint8Array(await file.arrayBuffer());
  if (archive.length < 22) return { error: 'zipError' };

  // Inspect entry names first so attachments are never inflated.
  const textEntries = [];
  unzipSync(archive, {
    filter(entry) {
      if (/\.txt$/i.test(entry.name) && !/(^|\/)__MACOSX\//i.test(entry.name)) textEntries.push(entry);
      return false;
    },
  });
  const preferred = textEntries.filter(({ name }) => /(^|\/)_chat\.txt$/i.test(name));
  const candidates = preferred.length ? preferred : textEntries;
  if (candidates.length !== 1) return { error: candidates.length ? 'zipMultiple' : 'zipNoChat' };

  const chat = candidates[0];
  if (!Number.isSafeInteger(chat.originalSize) || chat.originalSize < 0 || chat.originalSize > maxChatBytes || chat.size > maxArchiveBytes) {
    return { error: 'zipTooLarge' };
  }
  const files = unzipSync(archive, { filter: (entry) => entry.name === chat.name });
  const bytes = files[chat.name];
  if (!bytes || bytes.length !== chat.originalSize) return { error: 'zipError' };
  return { content: new TextDecoder().decode(bytes) };
}
