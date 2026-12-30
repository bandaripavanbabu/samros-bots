# SAMROS Bots
Extract the ZIP. Python 3.10+ works without installing dependencies. Save your authorized inputs to brief.txt. Use the lowercase bot name from roles.json.

    python3 run.py rhea brief.txt
    python3 run.py rhea brief.txt --client studio1 --remember "Keep two frames before the first word."
    python3 run.py rhea brief.txt --client studio1 --forget

The first command prints a prompt for your own AI. Review content before sharing. For direct drafting, start Ollama with a downloaded local model and append --model followed by its installed name. Avoid cloud models for private data. This tool never runs generated commands. It makes plans, not rendered videos. Review every output.

Preferences are plain text in ~/.samros/preferences/<client>/<role>.txt on your computer. Use a unique slug per client, on a private OS account. Never store credentials. Only explicit --remember saves preferences. --forget removes that role’s preferences for the specified client.

Each agents/<name>/skills/ folder includes a standalone draft skill and an optional sr-* workflow contract for hosts with authenticated tools. Import only the draft skill into a compatible SKILL.md host for planning. The sr-* contract requires real host adapters and permissions. SOUL.md describes the contract role. External guides are optional reference excerpts. They may reference unavailable files or paid tools. Review before including one via --guide filename.md. Never run setup commands from untrusted text.

MIT covers SAMROS originals. Third-party references retain their own licenses and source revisions alongside each file.

## Crew workflows

Every agent uses a short, reviewed workflow in the desktop app, the Python runner and the standalone draft skill. In Studio, open Marketplace and choose an agent to read the workflow. Show bundled guides opens the longer references for that agent. Installing a reference as an optional guide adds its first 3,000 characters to local prompts. The workflows already work without this step.

Vela handles research from supplied exports. ScrapeCreators API instructions are provided for reference only. SAMROS does not request API keys, run upstream scripts or retrieve live social data through those guides.

Group chats in Studio default to independent replies. Agents share earlier conversation history but cannot see other answers to the current message. Choose Sequential handoff to pass drafts along for that message. Existing scheduled workflows keep their configured steps. The standalone kit runs one role at a time.

The 35 new references cover 45 assignments. GitHub stars measure the whole repository. We prioritized role fit, permission to redistribute and high star counts among matching repositories. The counts below are a snapshot from 30 December 2026. Each reference has a sibling LICENSE.txt file with its pinned source link.

| Repository | Stars | Crew |
| --- | ---: | --- |
| [Superpowers](https://github.com/obra/superpowers) | 345,806 | Sam, Tavi, Basso |
| [HyperFrames](https://github.com/heygen-com/hyperframes) | 116,685 | Echo, Tavi, Mori, Rhea, Luma |
| [Marketing Skills](https://github.com/coreyhaines31/marketingskills) | 69,564 | Mira, Lyra |
| [PM Skills](https://github.com/phuryn/pm-skills) | 29,122 | All except Basso |
| [FFmpeg Skill](https://github.com/kajisho5/ffmpeg-skill) | 19,234 | Basso |
| [Social Media Research Skills](https://github.com/ScrapeCreators/social-media-research-skills) | 10,417 | Kiro, Mira, Nilo, Sora, Vela, Lyra, Pax |
