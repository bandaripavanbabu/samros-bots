<p align="center"><img src="docs/bots/sam.png" width="100" alt="Sam"></p>

# SAMROS Studio

[Website](https://samros.si) · [Mac beta](https://github.com/bandaripavanbabu/samros-bots/releases/tag/v0.4.0) · [Report an issue or contact us](https://github.com/bandaripavanbabu/samros-bots/issues/new)

Start a conversation with Sam or bring a few of the 14 creative specialists into a group. Switch models inside chat, save preferences per channel, and schedule drafts and vertical cuts on your own computer. The full crew ships together.

![Chatting with Sam about an espresso short](showcase/sent4.png)

## Build a workflow

Open Automations. Choose a time, channel and repeat interval with the first plus. Add an agent and model for each writing step. A video step center-crops a file from your Library using FFmpeg. A review step sends the result to Inbox. The prompt box proposes writing steps and a time. Review the first date and each model before scheduling. The machine and service must remain running. Local schedules use elapsed-day intervals and can shift at daylight saving transitions. Publishing stays manual.

![Dotted workflow board](showcase/flow4.png)

## Chat providers

Select the model in the Chat header. This affects new messages in direct chats and groups. A group calls one model per agent in order. Usage limits apply. Each automation step uses its chosen model. Phone bridges use the local engine. Studio stores conversations on this device, scoped to a room and channel. Switching to a cloud provider shares your message, relevant recent turns, channel name, approved style, specialist role and earlier team replies with that provider. Do not enter secrets. Private guide files are excluded from cloud prompts. Prior replies may reflect them.

- Install Codex CLI and sign in with ChatGPT to use the ChatGPT option. The Mac build also looks for the CLI bundled with ChatGPT. The local Codex app server streams replies over stdio in ephemeral read-only threads. SAMROS requests disabled shell, apps, plugins and web search. Usage displays the Codex windows returned for your account. This does not import your ChatGPT history or memories.
- Start Ollama to see installed models. The studio default uses Hermes when detected on first launch.
- For an additional compatible provider, launch python3 serve.py with SAMROS_AI_URL set to the full HTTPS chat completions endpoint, SAMROS_AI_MODEL set to the model identifier and SAMROS_AI_KEY supplied securely through your environment. Restart the service after changing the environment. Only use an endpoint you trust.
- Optional local role guides belong in ~/.samros/Private-Bot-Library.zip with entries under role/name/GUIDE.md. In Marketplace select the role, choose My private guides, review and install. Skills supply instructions at runtime. They do not train a model.
- External Hermes gateway entries describe separate Hermes services. They do not grant SAMROS access. See the [Hermes messaging guide](https://hermesagent.com/docs/user-guide/messaging/).

- Add Claude, Grok or Perplexity from the chat model picker using an API key and a valid provider model ID. Keys entered there live in server memory until quit. Check your provider billing. Scheduled steps using those models require the key to be available again after a restart. To configure at launch supply ANTHROPIC_API_KEY, XAI_API_KEY or PERPLEXITY_API_KEY together with SAMROS_CLAUDE_MODEL, SAMROS_GROK_MODEL or SAMROS_PERPLEXITY_MODEL. Usage counts device runs and output characters separately from provider-reported balances.

## Connections

![Connected services directory](showcase/apps4.png)

For Google, register a Desktop OAuth client and enable the relevant API. Store your private client file outside this repository at ~/.samros/google-client.json. Reopen Connections and select the service. The consent page opens in the system browser. The app uses an ephemeral loopback redirect, PKCE and OS keyring. YouTube identity uses read-only access. Uploading requires the separate connector scope below. Gmail displays headers on request. Connecting Calendar or Drive stores the grant for the optional tools. Use a Python environment with requirements-connectors.txt. When the Hermes payload is detected SAMROS runs those helpers with its interpreter.

Discord installation uses the application ID from Discord’s developer portal. Add it in the Discord dialog or supply DISCORD_CLIENT_ID at launch. Approve the bot in Discord. Installation does not start the private message bridge. See Phone bridges.

## Instagram

For a self-hosted installation register your own Meta application. Serve desktop/instagram-return.html at a dedicated HTTPS redirect under your control, with access logging of query strings disabled. Register the exact URL with Meta. This page only forwards the short-lived code and state to the initiating computer. Keep ~/.samros/instagram-client.json private, readable by your OS user only. It needs id, secret, redirect and version (your enabled Graph version). Never ship a Meta secret in a public client. A managed multi-user installation needs a confidential OAuth backend. In Connections, use Instagram Login to grant basic profile and insights access. The app verifies the profile before creating the channel. The short-lived grant is saved using keyring. Reconnect when expired. No automatic renewal or public posting. These flows require a configured app and live account testing.

Alternatively configure a channel with environment variables.


1. Use a professional Instagram Creator or Business account. Set up Instagram Login in the Meta developer console. Follow [Meta’s official collection](https://www.postman.com/meta/instagram/overview) for the API version, user token, basic access, media insights and optional content publishing permissions. Complete review where required.
2. Register an Instagram channel using its exact username. Click Sync views to identify its required environment variable names. For channel 7 set SAMROS_IG_7_ID and SAMROS_IG_7_TOKEN plus IG_GRAPH_VERSION in the environment of the local service. Use the numeric Instagram user ID. Keep tokens outside the project. Terminal environment settings apply when launching python3 serve.py from that terminal after quitting the native app.
3. Click Sync views again. The read-only importer checks the username, then retrieves video views from the latest 25 media items. Repeated imports update existing entries for this channel. Calendar groups by local publication date. The video log aggregates the last recorded view totals, separate from daily readings. Provider failures, permissions and unavailable metrics can prevent refresh. No automatic background sync.
4. Publishing is a separate MCP operation. See Optional MCP tools below for permissions and the explicit final confirmation. Logging a video or approving a draft never publishes it.

## Desktop

[Download the Apple Silicon beta](https://github.com/bandaripavanbabu/samros-bots/releases/download/v0.4.0/SAMROS-Mac.zip). This Swift and WebKit app is ad hoc signed and unnotarized. Install Python 3.10+ in the Homebrew or /usr/local path and start Ollama with qwen3:4b installed. Open SAMROS.app. You can also build with desktop/build-mac.sh and Xcode command line tools or use the source launcher below. The original character renderer is fetched separately from Grrape and cached after a digest check. Its rights remain separate.

1. In Channels register workspaces, then select one and save its voice in Memory. These are local records. Guides from Marketplace apply across channels for the selected role. Review imported text and keep it free of private information. Refresh checks the public GitHub Pages catalog for new Markdown.
2. Chat keeps context per channel in direct conversations and custom groups. Sam and specialists pass drafts along the selected sequence. Use Follow up to carry context forward. Inbox decisions stay local. The desktop selects Hermes if the Hermes Agent Mac payload is detected on first use. Set SAMROS_HERMES to an equivalent agent-payload directory if necessary. Hermes uses a temporary home with model tools disabled. Ollama provides inference in both modes.
3. Automations schedules drafts while the service runs. Keep the machine awake. Test one channel before scheduling a large batch of local briefs. These start one minute apart at the earliest, with a serial inference worker. Pause stops schedule progression. Existing jobs may finish. Analytics includes daily readings and the video log. Approving a draft does not publish it.
4. Place trusted files in ~/.samros/Library. Install FFmpeg for local inspection, trim, audio and center-crop commands in Computer. General desktop control is disabled. Close the Mac window to keep jobs running or quit the app to stop its worker.

### Optional MCP tools

Install requirements-connectors.txt with pip in an isolated Python environment. Start serve.py with that interpreter if Hermes is absent. Create ~/.samros/connectors.json using absolute paths to a trusted interpreter and the checked out server. Example for a read-only library:

    {"Local":{"command":"/absolute/venv/bin/python","args":["/absolute/project/mcp_library.py"],"allow":["list_media"]}}

Discover tools in Connections. Inspect the requested arguments before confirming each call. An MCP executable has your OS permissions. Only register code you trust.

For creator_tools.py use a separate entry with its own allow list. For Google, enable the target API, configure a desktop OAuth client and run the following from the isolated environment with your own private client file:

    python connect_google.py studio /private/client.json gmail.metadata

Repeat only for required scopes. Each grant is stored via keyring. Pass SAMROS_ACCOUNT=studio to the process launching serve.py and include SAMROS_ACCOUNT in that entry’s env_keys array. The scope and tool pairs are gmail.metadata / inbox_subjects, drive.metadata.readonly / drive_files, calendar.events.owned / schedule_event and youtube.upload / youtube_private_upload. Instagram tools instagram_prepare_reel, instagram_status and instagram_publish_reel require IG_GRAPH_VERSION, IG_USER_ID and IG_TOKEN via env_keys and a supported professional account with publishing permission. Publishing requires the matching account ID. Keep tokens out of files and chat. Use a test account first. Google and Meta approvals, scopes and quotas are separate. These experimental adapters do not provide account sync or automatic distribution.

## Local app

Install [Python 3.10+](https://www.python.org/downloads/) and [Ollama](https://ollama.com/). Download and extract this repository or clone it. With Ollama running, execute these commands from the project root.

    ollama pull qwen3:4b
    python3 serve.py

On Windows use py instead of python3. Open http://127.0.0.1:8765/desktop.html for Studio. Start.command and Start.cmd launch the source app. Keep this service private on loopback. Chat and schedule data are stored unencrypted in ~/.samros/jobs.sqlite. Use a private OS account and avoid secrets in prompts. Stop the app before backing up or removing this database. Check drafts before use.

## Phone bridges

Optional, off by default. These reply to authorized inbound messages and may incur provider fees. Keep serve.py running. Set the named environment variables in a trusted local process. Do not commit credentials or paste them into a brief. Start one bridge per service. Message Sam directly or start a message with a role name, for example “echo Split this line into two captions…”. The provider receives your messages and replies. Long replies are shortened. Full drafts remain in Task history. Failed deliveries require a manual check.

- **Discord** — Create a bot in the [Developer Portal](https://discord.com/developers/applications), invite it into your private server and enable direct messages. Install with python3 -m pip install 'discord.py>=2.4,<3' in a virtual environment. Set DISCORD_USER_ID to your numeric user ID and DISCORD_BOT_TOKEN to your bot token. Run python3 bridge.py discord. Only one-to-one DMs are handled.
- **Telegram** — Create a bot with [BotFather](https://t.me/BotFather). Set TELEGRAM_BOT_TOKEN and TELEGRAM_USER_ID (your numeric ID). Use a dedicated polling bot with no webhook set. Run python3 bridge.py telegram. Only private chats are handled.
- **WhatsApp** — Configure a [Meta WhatsApp Business Cloud API app](https://developers.facebook.com/docs/whatsapp/). Set WA_PHONE_ID, WA_OWNER (authorized sender number with country code, digits only), WA_GRAPH_VERSION (supported Graph API version with v prefix), WA_TOKEN, WA_VERIFY_TOKEN (your random webhook verification string) and WA_APP_SECRET. Run python3 bridge.py whatsapp. Publish only the /whatsapp callback on port 8767 through a secured HTTPS reverse proxy. Set the callback and verification token in Meta and subscribe to messages. The bridge verifies the signature, phone ID and sender. Never expose the workspace on 8765 or Ollama on 11434.

Connectors are experimental. Validate provider setup using your own test accounts before relying on delivery.

## Source

Edit docs/index.html and docs/bots for the website. serve.py provides the loopback app. bridge.py provides the optional phone adapters. The unpacked kit is under kit/. Each agent includes a drafting skill and a distinct host contract for an authorized application. The contract alone cannot grant tools. See kit/README.md.

MIT applies to original SAMROS code. Sam artwork and the separately served character engine are excluded. Grrape brand marks are reserved and excluded. See docs/bots/icons for Lucide and Simple Icons notices. Fonts include their OFL licenses. Optional reference Markdown retains its upstream license and source link next to each file. Do not run commands from unreviewed guides. Models and external services have their own terms.
