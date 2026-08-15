
export function parseChat(fileContent) {
    const lines = fileContent.split(/\r?\n/);
    const messages = [];
    let currentMessage = null;

    // Regex patterns
    // iOS: [15/01/2026, 20:45:12] Sender: Message
    const iosRegex = /^\[(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}),\s(\d{1,2}:\d{2}:\d{2}(?:\s?[AP]M)?)\]\s(.*?):\s(.*)$/i;

    // Android: 15/01/2026, 20:45 - Sender: Message
    const androidRegex = /^(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}),\s(\d{1,2}:\d{2}(?:\s?[AP]M)?)\s-\s(.*?):\s(.*)$/i;

    // Attachment / System
    const omittedRegex = /<Media omitted>|image omitted|video omitted|sticker omitted/i;

    lines.forEach((line) => {
        line = line.trim();
        if (!line) return;

        // Try detecting a new message start
        let match = line.match(iosRegex) || line.match(androidRegex);

        if (match) {
            // If we have a current message building up, push it to messages
            if (currentMessage) {
                messages.push(currentMessage);
            }

            const [_, dateStr, timeStr, sender, content] = match;

            // Parse Date (simplified for now, assumes DD/MM/YYYY or similar)
            const dateTime = parseDateTime(dateStr, timeStr);

            currentMessage = {
                date: dateTime,
                sender: sender.trim(),
                content: content,
                isMedia: omittedRegex.test(content),
            };
        } else {
            // If not a new message, append to previous message (multi-line)
            if (currentMessage) {
                currentMessage.content += '\n' + line;
            }
        }
    });

    // Push last message
    if (currentMessage) {
        messages.push(currentMessage);
    }

    console.log(`Parsed ${messages.length} messages.`);
    return messages;
}

function parseDateTime(dateStr, timeStr) {
    // Normalize date separators
    dateStr = dateStr.replace(/[-]/g, '/');

    // Try to determine format roughly. standard JS Date parsing is tricky with DD/MM vs MM/DD.
    // We will assume DD/MM/YYYY for international usually, or rely on user locale later.
    // For MVP: simple parsing.

    // Combine strings
    // Note: this might fail depending on locale format. 
    // Ideally, we'd detect the format from the first few lines.

    // Attempt standard parsing
    const cleanTime = timeStr.replace('.', ':'); // some android exports utilize dots

    // TODO: Make this robust for MM/DD vs DD/MM
    return new Date(`${dateStr} ${cleanTime}`);
}
