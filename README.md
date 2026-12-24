# Chat Wrapped

A free WhatsApp chat analyzer that turns an exported chat into a Wrapped-style recap. The chat is read in the browser and never uploaded.

**Try it:** https://shaktisood.github.io/whatsapp-chat-wrapped/

![Chat Wrapped recap cards](og.png)

## What it does

- Recap cards and a short video, sized for a phone status
- Activity by day, month, quarter or year, plus an hour-by-weekday heatmap
- Member rankings, reply times, awards and report cards
- Friendship map of who talks to whom
- Inside jokes: words that took over for a single month
- Guess Who quiz, predictions and a two-chat battle
- Cards in English, Hinglish and Hindi, with a roast or sweet tone

## Privacy

All processing happens on the device. The page's Content Security Policy sets `connect-src 'none'`, so its code cannot send the chat to a server. Nothing from a chat is stored. Fonts load from Google Fonts.

## How it works

| File | Job |
|---|---|
| `core.js` | Parses Android and iPhone exports (text or zip) and calculates every statistic |
| `text.js` | Card, award and prediction text in three languages |
| `app.js` | Draws the cards on canvas, records the video and runs the interface |
| `index.html` | Page structure and styles |

It is plain JavaScript with no framework, build step or server. The parser works out day-first or month-first dates from the file itself. A new conversation starts after six quiet hours, and reply time is the median gap between two people.

## Run it

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. Run the tests with:

```sh
node test/core.test.js
```

## Limits

- WhatsApp exports one chat at a time and does not record screen time.
- Quoted replies are missing from exports, so the friendship map counts who speaks right after whom.
- The sample chats are invented.

Independent project. Not affiliated with or endorsed by WhatsApp.
