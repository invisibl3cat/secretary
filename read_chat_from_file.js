import fs from 'node:fs';

const chatLogFile = process.argv[2];
const chatLogContent = fs.readFileSync(chatLogFile, 'utf8');
const chatLog = JSON.parse(chatLogContent);

// Check if the message object has the expected shape
function tryGetChatMessageText(chatMsg) {
    if (chatMsg.__typename !== 'VideoComment') return null;
    if (chatMsg.message?.__typename !== 'VideoCommentMessage') return null;

    const frags = chatMsg.message.fragments;
    for (const frag of frags) {
        if (frag.__typename !== 'VideoCommentMessageFragment') return null;
        if (frag.emote !== null) return null;

        if (!frag.text) {
            console.log('WTF?');
            console.log(chatMsg);

            return null;
        }

        // Ignore empty messages and bot commands
        const trimmed = frag.text.trim();
        if (!trimmed || trimmed[0] === '!') return null;

        return trimmed;
    }

    return null;
}

for (const chatMsg of chatLog) {
    const text = tryGetChatMessageText(chatMsg);

    if (text) {
        const response = await fetch("http://localhost:5000/query", {
            method: 'POST',
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ question: text }),
        });

        if (response.ok) {
            const json = await response.json();
            console.log(json);
        } else {
            console.error(response);
        }
    }
}
