# SAMROS Bots
Extract the ZIP. Python 3.10+ works without installing dependencies. Save your authorized inputs to brief.txt. Use the lowercase bot name from roles.json.

    python3 run.py rhea brief.txt
    python3 run.py rhea brief.txt --client studio1 --remember "Keep two frames before the first word."
    python3 run.py rhea brief.txt --client studio1 --forget

The first command prints a prompt for your own AI. Review content before sharing. For direct drafting, start Ollama with a downloaded local model and append --model followed by its installed name. Avoid cloud models for private data. This tool never runs generated commands. It makes plans, not rendered videos. Review every output.

Preferences are plain text in ~/.samros/preferences/<client>/<role>.txt on your computer. Use a unique slug per client, on a private OS account. Never store credentials. Only explicit --remember saves preferences. --forget removes that role’s preferences for the specified client.

Each agents/<name>/skills/ folder includes a standalone draft skill and an optional sr-* workflow contract for hosts with authenticated tools. Import only the draft skill into a compatible SKILL.md host for planning. The sr-* contract requires real host adapters and permissions. SOUL.md describes the contract role. External guides are optional reference excerpts. They may reference unavailable files or paid tools. Review before including one via --guide filename.md. Never run setup commands from untrusted text.

MIT covers SAMROS originals. Third-party references retain their own licenses and source revisions alongside each file.
