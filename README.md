# SAMROS Bots

[Try the interactive tour](https://bandaripavanbabu.github.io/samros-bots/)

Sam leads a team of 16 creative assistants. Draft scripts, cut lists, captions, campaign briefs and publishing checklists on your own computer. The hosted tour uses examples and a prompt copier. The installed app runs real text inference through Ollama. It cannot operate your desktop, inspect unprovided media, render videos, conduct live research or publish posts.

## Local app

Install [Python 3.10+](https://www.python.org/downloads/) and [Ollama](https://ollama.com/). Download and extract this repository or clone it. With Ollama running, execute these commands from the project root.

    ollama pull qwen3:4b
    python3 serve.py

On Windows use py instead of python3. After installing the prerequisites, you can also open Start.command on macOS or Start.cmd on Windows. Open http://127.0.0.1:8765/ and talk to Sam or choose a specialist. To create a standalone assignment, select a bot in the directory and choose Assign task. You may close the browser while the local server is running. Your PC must stay awake. Stop with Ctrl+C. Incomplete local drafts resume after restart.

Use a private OS account. Jobs and replies are stored unencrypted in ~/.samros/jobs.sqlite. Each message starts a fresh brief by default. Enable previous chat to include up to three completed turns for the selected agent, back to the most recent fresh brief. Phone tasks are independent. Clear the selected agent’s web history between clients. To remove all history stop services and remove the database. Saved browser style preferences are separate. Never submit secrets. Use local models only. Check AI drafts for mistakes.

## Phone bridges

Optional, off by default. These reply to authorized inbound messages and may incur provider fees. Keep serve.py running. Set the named environment variables in a trusted local process. Do not commit credentials or paste them into a brief. Start one bridge per service. Message Sam directly or start a message with a role name, for example “echo Split this line into two captions…”. The provider receives your messages and replies. Long replies are shortened. Full drafts remain in Task history. Failed deliveries require a manual check.

- **Discord** — Create a bot in the [Developer Portal](https://discord.com/developers/applications), invite it into your private server and enable direct messages. Install with python3 -m pip install 'discord.py>=2.4,<3' in a virtual environment. Set DISCORD_USER_ID to your numeric user ID and DISCORD_BOT_TOKEN to your bot token. Run python3 bridge.py discord. Only one-to-one DMs are handled.
- **Telegram** — Create a bot with [BotFather](https://t.me/BotFather). Set TELEGRAM_BOT_TOKEN and TELEGRAM_USER_ID (your numeric ID). Use a dedicated polling bot with no webhook set. Run python3 bridge.py telegram. Only private chats are handled.
- **WhatsApp** — Configure a [Meta WhatsApp Business Cloud API app](https://developers.facebook.com/docs/whatsapp/). Set WA_PHONE_ID, WA_OWNER (authorized sender number with country code, digits only), WA_GRAPH_VERSION (supported Graph API version with v prefix), WA_TOKEN, WA_VERIFY_TOKEN (your random webhook verification string) and WA_APP_SECRET. Run python3 bridge.py whatsapp. Publish only the /whatsapp callback on port 8767 through a secured HTTPS reverse proxy. Set the callback and verification token in Meta and subscribe to messages. The bridge verifies the signature, phone ID and sender. Never expose the workspace on 8765 or Ollama on 11434.

Connectors are experimental. Validate provider setup using your own test accounts before relying on delivery.

## Source

Edit docs/index.html and docs/bots for the website. serve.py provides the loopback app. bridge.py provides the optional phone adapters. The unpacked kit is under kit/. Each agent includes a drafting skill and a distinct host contract for an authorized application. The contract alone cannot grant tools. See kit/README.md.

MIT applies to SAMROS originals. Fonts include their OFL licenses. Optional reference Markdown retains its upstream license and source link next to each file. Do not run commands from unreviewed guides. Models and external services have their own terms.
