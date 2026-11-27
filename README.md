# Chat Wrapped

Turn an exported WhatsApp chat into a year-in-review. Find out who usually texts first after a pause, when you talked the most, and how long the chat went quiet.

**[Open Chat Wrapped](https://my-chat-wrapped.vercel.app/)** · Select **Try a demo** to explore a fictional chat.

![Demo showing the home page, a yearly recap, and the Longest Silence Instagram Story preview](docs/screenshots/demo.gif)

## Make your recap

1. Open a conversation in WhatsApp and choose **Export Chat → Without Media**. On iPhone, look under the contact or group name. On Android, use **⋮ → More**.
2. Select the exported `.txt` or `.zip` in Chat Wrapped. If both date formats are possible, the app asks you to choose **DD/MM** or **MM/DD**.
3. Pick a year. Open **Share your recap** to export a **Who texted first?** or **Longest silence** card as a Story or post. Stories use initials by default. For a tappable URL on Instagram, copy the app link and paste it into the Story’s **Link** sticker.

The browser reads your chat and creates the card on your device. There’s no account or chat upload, and PNGs contain summary stats and the selected name display instead of message text. The interface and cards support English and Bosnian.

## Screenshots

| Yearly recap | Instagram Story preview |
| --- | --- |
| ![Yearly recap with message totals, conversation starters, and the longest break](docs/screenshots/recap.png) | ![Instagram Story preview with the longest silence, initials, and public link](docs/screenshots/share.png) |

## Run locally

Use Node.js 22.12 or later on a supported release line, and npm.

```sh
npm ci
npm run dev
```

Run the import tests with `node --test` and build the static site with `npm run build`. The Vercel project uses the Vite preset and serves the `dist` directory.
