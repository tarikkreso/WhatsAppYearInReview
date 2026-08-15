export function analyzeChat(messages) {
    if (!messages || messages.length === 0) return null;

    const validMessages = messages.filter(m => m.date instanceof Date && !isNaN(m.date));

    const stats = {
        totalMessages: validMessages.length,
        participants: {}, // { "Name": count }
        hourly: new Array(24).fill(0),
        daily: new Array(7).fill(0), // 0 = Sunday
        monthly: new Array(12).fill(0),
        topDay: { date: '', count: 0 },
        streak: { current: 0, longest: 0 },
        words: {},
        emojis: {},
        timeline: {}, // "YYYY-MM-DD": count
        averageResponseTime: 0, // Simplified
    };

    let maxDayCount = 0;
    let previousDateStr = null;
    let currentStreak = 0;

    // For average reply time
    let lastMessage = null;
    let totalReplyTimeMs = 0;
    let replyCount = 0;

    validMessages.forEach(msg => {
        // Participants
        if (!stats.participants[msg.sender]) {
            stats.participants[msg.sender] = 0;
        }
        stats.participants[msg.sender]++;

        // Time analysis
        const hour = msg.date.getHours();
        stats.hourly[hour]++;

        const day = msg.date.getDay();
        stats.daily[day]++;

        const month = msg.date.getMonth();
        stats.monthly[month]++;

        // Timeline / Streak
        const dateStr = msg.date.toISOString().split('T')[0];
        stats.timeline[dateStr] = (stats.timeline[dateStr] || 0) + 1;

        if (stats.timeline[dateStr] > maxDayCount) {
            maxDayCount = stats.timeline[dateStr];
            stats.topDay = { date: dateStr, count: maxDayCount };
        }

        // Streak Calculation
        if (previousDateStr !== dateStr) {
            if (previousDateStr) {
                const prevDate = new Date(previousDateStr);
                const currDate = new Date(dateStr);
                const diffTime = Math.abs(currDate - prevDate);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                if (diffDays === 1) {
                    currentStreak++;
                } else {
                    stats.streak.longest = Math.max(stats.streak.longest, currentStreak);
                    currentStreak = 1;
                }
            } else {
                currentStreak = 1;
            }
            previousDateStr = dateStr;
        }

        // Reply Time (only if different sender)
        if (lastMessage && lastMessage.sender !== msg.sender) {
            const diffMs = msg.date - lastMessage.date;
            // Ignore replies > 6 hours (likely new conversation)
            if (diffMs > 0 && diffMs < 6 * 60 * 60 * 1000) {
                totalReplyTimeMs += diffMs;
                replyCount++;
            }
        }
        lastMessage = msg;

        // Word Count & Emojis
        if (!msg.isMedia) {
            const words = msg.content.split(/\s+/);
            // This is expensive for large chats, maybe sample or optimize?
            // For now, let's just count total words per person roughly
            // or top words? Top words is heavier.
            // Let's just do emoji analysis robustly.

            const emojiRegex = /[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu;
            const matches = msg.content.match(emojiRegex);
            if (matches) {
                matches.forEach(emoji => {
                    stats.emojis[emoji] = (stats.emojis[emoji] || 0) + 1;
                });
            }
        }
    });

    // Finalize Streak
    stats.streak.longest = Math.max(stats.streak.longest, currentStreak);

    // Average Reply Time
    stats.averageResponseTimeStr = replyCount > 0
        ? (totalReplyTimeMs / replyCount / 1000 / 60).toFixed(1) + ' min'
        : 'N/A';

    // Sort Emojis
    stats.topEmojis = Object.entries(stats.emojis)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    return stats;
}
