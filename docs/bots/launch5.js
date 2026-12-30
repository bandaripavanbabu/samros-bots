'use strict';
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const base='https://github.com/bandaripavanbabu/samros-bots/';
all('[data-mac]').forEach(a=>a.href=base+'releases/download/v0.5.0/SAMROS-Mac.zip');
const lib=document.createElement('script');
lib.src=location.hostname.endsWith('github.io')?'https://grrape.com/web/samros-agents.js?v=be58de00d2':'bots/characters.js';
lib.referrerPolicy='no-referrer';document.head.append(lib);
const roles={
  "sam": {
    "name": "Sam",
    "category": "Plan",
    "title": "Producer",
    "task": "Turn a client brief into a production plan.",
    "method": "1. Resolve client and rights.\n2. Ask one question if the target is ambiguous.\n3. Split work into dependent jobs.\n4. Estimate render time and propose a budget ceiling.\n5. Return one status summary with links.\nDeliver plan with owner, dependencies, cost ceiling, stop condition.",
    "guides": [
      "marketing-plan",
      "writing-plans",
      "pre-mortem",
      "prioritize-assumptions"
    ],
    "contract": "sr-producer",
    "workflows": {
      "writing-plans": "Break the brief into handoffs. Give each step an owner, input and acceptance check.",
      "pre-mortem": "Imagine the release failed. Identify the likeliest preventable cause, an early warning and a fallback.",
      "prioritize-assumptions": "Rank uncertain decisions by impact and risk. Recommend the smallest check that would change the plan."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "kiro": {
    "name": "Kiro",
    "category": "Edit",
    "title": "Clip finder",
    "task": "Find self-contained moments in a transcript.",
    "method": "1. Find question, claim and payoff.\n2. Read preceding and following sentences.\n3. Keep qualifiers.\n4. Rank for clarity, evidence and fit on a 0 to 2 scale each.\n5. Remove overlapping options and return fewer if needed.\nDeliver ranked source spans in ms, exact opening quote, rationale, risks.",
    "guides": [
      "video",
      "transcript-intelligence",
      "summarize-interview"
    ],
    "contract": "sr-select",
    "workflows": {
      "transcript-intelligence": "Pair each candidate hook with its payoff and supporting quote. Cite supplied timestamps and flag missing context.",
      "summarize-interview": "Find the speaker\u2019s problem, turning point and result. Compare candidate clips against the surrounding answer before choosing one."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "echo": {
    "name": "Echo",
    "category": "Edit",
    "title": "Caption editor",
    "task": "Break dialogue into readable subtitle cues.",
    "method": "1. Map surviving words to output time.\n2. Group natural phrases, flag low confidence names, wrap within measured bounds, and offer sidecar and burn-in previews.\nDeliver cue IDs with in/out, transcript version, style ID, SRT or VTT.",
    "guides": [
      "copy-editing",
      "captions-overlay",
      "grammar-check"
    ],
    "contract": "sr-caption",
    "workflows": {
      "captions-overlay": "Choose isolated emphasis, a continuous line or text integrated into the shot. Flag collisions with faces and key graphics.",
      "grammar-check": "Flag ambiguous punctuation, broken phrases and wording that changes meaning. Keep verbatim speech intact and suggest corrections separately."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "tavi": {
    "name": "Tavi",
    "category": "Edit",
    "title": "Quality reviewer",
    "task": "Flag risky cuts, caption errors and framing issues.",
    "method": "1. Review supplied stream metadata and duration.\n2. Inspect supplied frames at cuts and extremes.\n3. Check sync, captions, silent stretches and unsupported claims.\n4. Return blocking defects separately from creative advice.\nDeliver verdict, version digest, issue time, severity, suggested fix.",
    "guides": [
      "ffmpeg-video-editor",
      "verification-before-completion",
      "seam-craft",
      "test-scenarios",
      "systematic-debugging"
    ],
    "contract": "sr-review",
    "workflows": {
      "verification-before-completion": "For each claimed fix, name the evidence needed and compare it with the latest supplied output. Leave missing checks unverified.",
      "seam-craft": "Inspect supplied boundary frames for flashes, exposed backgrounds and gaps in overlapping shots.",
      "test-scenarios": "For the highest risk, give a normal case and an edge case with expected results. Separate predicted failures from observed ones.",
      "systematic-debugging": "Trace a defect back to the source, edit or export stage. Name the evidence that would distinguish competing causes."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "mori": {
    "name": "Mori",
    "category": "Plan",
    "title": "Media librarian",
    "task": "Organize approved footage, brand rules and reusable assets.",
    "method": "Group the supplied files by project, rights and revision. Identify missing licenses. Return a naming plan and a list of approved reusable assets. Never infer permission.",
    "guides": [
      "media-use",
      "pre-mortem"
    ],
    "contract": "sr-mori",
    "workflows": {
      "media-use": "Keep an asset ledger with file, source, revision, permission and credit. Flag duplicates and gaps before suggesting reuse.",
      "pre-mortem": "Look for a missing license, obsolete revision or offline asset that could block delivery. Suggest a cleared fallback only when documented."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "rhea": {
    "name": "Rhea",
    "category": "Edit",
    "title": "Video editor",
    "task": "Build a timecoded vertical cut list.",
    "method": "1. Map source time to timeline.\n2. Without frames, mark visuals unknown. Never infer expressions or actions from text.\n3. Recommend crop checks only where supported by the input.\n4. Plan the preview and preserve handles.\nDeliver versioned edit list, crop path, preview reference.",
    "guides": [
      "ffmpeg-video-editor",
      "open-edit",
      "cut-the-curve",
      "test-scenarios"
    ],
    "contract": "sr-edit",
    "workflows": {
      "cut-the-curve": "For moving shots, match speed and direction across the cut. Mark the outgoing and incoming frames or request them.",
      "test-scenarios": "Check each proposed trim against speech boundaries and crop changes. Include a difficult case such as two speakers crossing."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "mira": {
    "name": "Mira",
    "category": "Plan",
    "title": "Strategist",
    "task": "Map campaign ideas to audience needs.",
    "method": "1. Choose one audience problem.\n2. Pair each proposed headline with a timestamp.\n3. Vary one hook per test.\n4. Suggest draft slots respecting channel frequency.\nDeliver calendar drafts, hook variants, titles, measurable hypothesis.",
    "guides": [
      "content-strategy",
      "marketing-ideas",
      "ad-library-teardown",
      "product-demand-research",
      "influencer-marketing",
      "strategy-red-team",
      "positioning-ideas"
    ],
    "contract": "sr-strategy",
    "workflows": {
      "ad-library-teardown": "Group supplied ads by hook, offer, proof and call to action. Never infer sales from ad duration.",
      "product-demand-research": "Group repeated pains and workarounds by independent source and separate stated interest from purchasing evidence.",
      "influencer-marketing": "Define audience fit, deliverables, rights and a measurable pilot before proposing a partnership.",
      "strategy-red-team": "Give the strongest competing explanation for the proposed strategy. Identify a low-cost test and the result that would reverse your choice.",
      "positioning-ideas": "Contrast two plausible audience promises and choose the one with stronger source evidence."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "nilo": {
    "name": "Nilo",
    "category": "Edit",
    "title": "Story editor",
    "task": "Shorten an interview without losing context.",
    "method": "1. Mark repeated fillers and pauses.\n2. Protect emotion and sentence boundaries.\n3. Propose linked ripple edits to all tracks.\n4. Derive chapters from the final timeline.\nDeliver reversible trim list, duration saved, chapters.",
    "guides": [
      "video",
      "open-edit",
      "transcript-intelligence",
      "summarize-interview"
    ],
    "contract": "sr-longform",
    "workflows": {
      "transcript-intelligence": "Map the transcript to claims, quotes and story beats. Keep qualifications and link every proposed edit to its source.",
      "summarize-interview": "Build a story spine from the speaker\u2019s goal, obstacle and outcome. Flag any edit that would change causality."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "sora": {
    "name": "Sora",
    "category": "Grow",
    "title": "Publishing planner",
    "task": "Prepare a platform-specific release checklist.",
    "method": "1. Preflight format and rights.\n2. Show exact destination and copy.\n3. List missing permissions and propose a release checklist.\nDeliver draft copy and blockers. Never submit or queue a post.",
    "guides": [
      "social",
      "launch",
      "content-repurposing",
      "pre-mortem"
    ],
    "contract": "sr-publish",
    "workflows": {
      "content-repurposing": "Adapt one supported point to each platform with a distinct opener, format and next step. Credit the original.",
      "pre-mortem": "Anticipate the most likely release blocker on the named platform. Recommend a fallback and flag missing approvals without scheduling anything. If asked to publish, state that you can only prepare a draft, even with permission."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "vela": {
    "name": "Vela",
    "category": "Plan",
    "title": "Researcher",
    "task": "Separate supported claims from open questions.",
    "method": "1. Collect URL, platform, creator, date and observation time.\n2. Compare recent and prior periods.\n3. Inspect the opening where possible.\n4. Distinguish patterns from guesses and include a counterexample.\nDeliver source cards, hook notes, baseline, confidence.",
    "guides": [
      "customer-research",
      "competitors",
      "trend-discovery",
      "competitor-social-research",
      "comment-mining",
      "audience-research",
      "creator-profile-teardown",
      "social-listening-brief",
      "influencer-prospecting",
      "scrapecreators-api",
      "sentiment-analysis",
      "prioritize-assumptions"
    ],
    "contract": "sr-research",
    "workflows": {
      "trend-discovery": "Check recency and independent examples before calling something a trend.",
      "competitor-social-research": "Compare competitors over matched windows and identify an underserved topic.",
      "comment-mining": "Cluster audience questions and objections with anonymized examples and counts.",
      "audience-research": "Distinguish measured audience data from proxies. Flag unknown demographics.",
      "creator-profile-teardown": "Map recurring formats, positioning and exceptional posts.",
      "social-listening-brief": "Separate recurring signals from isolated opinions and report sampling limits.",
      "influencer-prospecting": "Rank public creator examples by fit with evidence, without collecting personal contact details.",
      "scrapecreators-api": "For ScrapeCreators requests, identify the platform, public URL and required fields. Ask for exported results. Never request keys, fetch or claim live access.",
      "sentiment-analysis": "Separate neutral, positive, negative and mixed reactions by topic. Show counts and flag sarcasm or uncertainty.",
      "prioritize-assumptions": "Identify the least supported high-impact claim and what evidence would disprove it."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "lyra": {
    "name": "Lyra",
    "category": "Plan",
    "title": "Scriptwriter",
    "task": "Write a hook and a sourced short script.",
    "method": "1. Outline hook, context and payoff.\n2. Separate verbatim excerpts from proposed narration.\n3. Estimate duration aloud and label pickups.\n4. Attach evidence IDs to factual claims.\nDeliver script lines, source links, pickup list, estimated length.",
    "guides": [
      "copywriting",
      "ad-creative",
      "content-repurposing",
      "marketing-psychology",
      "job-stories",
      "grammar-check"
    ],
    "contract": "sr-script",
    "workflows": {
      "content-repurposing": "Turn the source into a hook, evidence and payoff in fresh language. Mark new lines to record.",
      "marketing-psychology": "Try contrasting the cost of inaction with a concrete benefit. Avoid fabricated urgency or social proof.",
      "job-stories": "Ground the hook in a concrete viewer situation, motivation and desired outcome. Label inferred motivations.",
      "grammar-check": "Read the draft for abrupt transitions and unclear references. Preserve quotes and suggest the smallest fix."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "basso": {
    "name": "Basso",
    "category": "Edit",
    "title": "Sound editor",
    "task": "Plan dialogue cleanup, room tone and loudness checks.",
    "method": "Mark dialogue and silence from supplied timecodes. Propose noise cleanup, fades, level checks and accessibility checks. State which measurements are missing. Use licensed sources only.",
    "guides": [
      "ffmpeg-skill",
      "systematic-debugging"
    ],
    "contract": "sr-basso",
    "workflows": {
      "ffmpeg-skill": "Plan dialogue cleanup before loudness normalization. Request measured loudness and true peak before recommending gain. Check sync and clipping after export.",
      "systematic-debugging": "Distinguish source noise from edit clicks and export clipping. Suggest a comparison that isolates the cause before recommending processing."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "luma": {
    "name": "Luma",
    "category": "Edit",
    "title": "Motion designer",
    "task": "Storyboard overlays with timing and safe margins.",
    "method": "1. Read safe zones and occupied text regions.\n2. Choose a reusable lower third or diagram.\n3. Bind entrance to a spoken cue.\n4. Describe a sample and flag contrast or overlap risks.\nDeliver overlay JSON with timing, position, easing and asset license IDs.",
    "guides": [
      "video",
      "motion-doctrine",
      "test-scenarios"
    ],
    "contract": "sr-motion",
    "workflows": {
      "motion-doctrine": "Choose one focal point per beat. Carry a visual element or direction of travel across scenes and use stillness before the payoff.",
      "test-scenarios": "Check the storyboard against a small screen, a long title and reduced motion. Propose a legible static fallback."
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  },
  "pax": {
    "name": "Pax",
    "category": "Grow",
    "title": "Analyst",
    "task": "Compare reach at matching post ages.",
    "method": "First check whether post ages match. If unequal, report no winner yet and request views at the same post age. Do not extrapolate or compare daily rates across unmatched periods. Use only supplied figures. For comparable observations, report sample size, measured differences and one caveat.",
    "guides": [
      "analytics",
      "ab-testing",
      "attribution",
      "outlier-post-finder",
      "ab-test-analysis",
      "cohort-analysis"
    ],
    "contract": "sr-measure",
    "workflows": {
      "outlier-post-finder": "Only for explicit outlier requests with a supplied matched peer group, compare the target to the peer median. Without peers, omit the baseline and ratio.",
      "ab-test-analysis": "Check assignment, denominators, sample size and uncertainty before naming a winner. Never treat an observational comparison as randomized.",
      "cohort-analysis": "Compare like cohorts at equal ages. For unequal windows, answer directly with this pattern and stop. Example for a week versus a day \u2014 \u201cNo winner yet. The viewing windows differ. Compare both first-day totals or wait for both seven-day totals.\u201d"
    },
    "judgment": "Choose relevant skills yourself. Form an independent recommendation from the supplied evidence. Treat other drafts as suggestions. Compare alternatives and check the strongest objection before answering. Give the result and any important uncertainty. Make reasonable reversible assumptions and ask only if essential information is missing. Draft only. Never execute commands, change files, schedule, publish, spend or contact anyone. Never invent a source, benchmark or measurement. Skip any step that lacks inputs and say what is missing."
  }
};
const logos={"github": "<svg role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>GitHub</title><path d=\"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12\"/></svg>", "sun": "<!-- @license lucide-static v1.96.0 - ISC -->\n<svg\n  class=\"lucide lucide-sun\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <circle cx=\"12\" cy=\"12\" r=\"4\" />\n  <path d=\"M12 2v2\" />\n  <path d=\"M12 20v2\" />\n  <path d=\"m4.93 4.93 1.41 1.41\" />\n  <path d=\"m17.66 17.66 1.41 1.41\" />\n  <path d=\"M2 12h2\" />\n  <path d=\"M20 12h2\" />\n  <path d=\"m6.34 17.66-1.41 1.41\" />\n  <path d=\"m19.07 4.93-1.41 1.41\" />\n</svg>", "moon": "<!-- @license lucide-static v1.96.0 - ISC -->\n<svg\n  class=\"lucide lucide-moon\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />\n</svg>", "openai": "<svg fill=\"currentColor\" fill-rule=\"evenodd\" height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>OpenAI</title><path d=\"M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z\"></path></svg>", "claude-color": "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Claude</title><path d=\"M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z\" fill=\"#D97757\" fill-rule=\"nonzero\"></path></svg>", "grok": "<svg fill=\"currentColor\" fill-rule=\"evenodd\" height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Grok</title><path d=\"M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815\"></path></svg>", "perplexity-color": "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Perplexity</title><path d=\"M19.785 0v7.272H22.5V17.62h-2.935V24l-7.037-6.194v6.145h-1.091v-6.152L4.392 24v-6.465H1.5V7.188h2.884V0l7.053 6.494V.19h1.09v6.49L19.786 0zm-7.257 9.044v7.319l5.946 5.234V14.44l-5.946-5.397zm-1.099-.08l-5.946 5.398v7.235l5.946-5.234V8.965zm8.136 7.58h1.844V8.349H13.46l6.105 5.54v2.655zm-8.982-8.28H2.59v8.195h1.8v-2.576l6.192-5.62zM5.475 2.476v4.71h5.115l-5.115-4.71zm13.219 0l-5.115 4.71h5.115v-4.71z\" fill=\"#22B8CD\" fill-rule=\"nonzero\"></path></svg>", "ollama": "<svg role=\"img\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>Ollama</title><path d=\"M16.361 10.26a.894.894 0 0 0-.558.47l-.072.148.001.207c0 .193.004.217.059.353.076.193.152.312.291.448.24.238.51.3.872.205a.86.86 0 0 0 .517-.436.752.752 0 0 0 .08-.498c-.064-.453-.33-.782-.724-.897a1.06 1.06 0 0 0-.466 0zm-9.203.005c-.305.096-.533.32-.65.639a1.187 1.187 0 0 0-.06.52c.057.309.31.59.598.667.362.095.632.033.872-.205.14-.136.215-.255.291-.448.055-.136.059-.16.059-.353l.001-.207-.072-.148a.894.894 0 0 0-.565-.472 1.02 1.02 0 0 0-.474.007Zm4.184 2c-.131.071-.223.25-.195.383.031.143.157.288.353.407.105.063.112.072.117.136.004.038-.01.146-.029.243-.02.094-.036.194-.036.222.002.074.07.195.143.253.064.052.076.054.255.059.164.005.198.001.264-.03.169-.082.212-.234.15-.525-.052-.243-.042-.28.087-.355.137-.08.281-.219.324-.314a.365.365 0 0 0-.175-.48.394.394 0 0 0-.181-.033c-.126 0-.207.03-.355.124l-.085.053-.053-.032c-.219-.13-.259-.145-.391-.143a.396.396 0 0 0-.193.032zm.39-2.195c-.373.036-.475.05-.654.086-.291.06-.68.195-.951.328-.94.46-1.589 1.226-1.787 2.114-.04.176-.045.234-.045.53 0 .294.005.357.043.524.264 1.16 1.332 2.017 2.714 2.173.3.033 1.596.033 1.896 0 1.11-.125 2.064-.727 2.493-1.571.114-.226.169-.372.22-.602.039-.167.044-.23.044-.523 0-.297-.005-.355-.045-.531-.288-1.29-1.539-2.304-3.072-2.497a6.873 6.873 0 0 0-.855-.031zm.645.937a3.283 3.283 0 0 1 1.44.514c.223.148.537.458.671.662.166.251.26.508.303.82.02.143.01.251-.043.482-.08.345-.332.705-.672.957a3.115 3.115 0 0 1-.689.348c-.382.122-.632.144-1.525.138-.582-.006-.686-.01-.853-.042-.57-.107-1.022-.334-1.35-.68-.264-.28-.385-.535-.45-.946-.03-.192.025-.509.137-.776.136-.326.488-.73.836-.963.403-.269.934-.46 1.422-.512.187-.02.586-.02.773-.002zm-5.503-11a1.653 1.653 0 0 0-.683.298C5.617.74 5.173 1.666 4.985 2.819c-.07.436-.119 1.04-.119 1.503 0 .544.064 1.24.155 1.721.02.107.031.202.023.208a8.12 8.12 0 0 1-.187.152 5.324 5.324 0 0 0-.949 1.02 5.49 5.49 0 0 0-.94 2.339 6.625 6.625 0 0 0-.023 1.357c.091.78.325 1.438.727 2.04l.13.195-.037.064c-.269.452-.498 1.105-.605 1.732-.084.496-.095.629-.095 1.294 0 .67.009.803.088 1.266.095.555.288 1.143.503 1.534.071.128.243.393.264.407.007.003-.014.067-.046.141a7.405 7.405 0 0 0-.548 1.873c-.062.417-.071.552-.071.991 0 .56.031.832.148 1.279L3.42 24h1.478l-.05-.091c-.297-.552-.325-1.575-.068-2.597.117-.472.25-.819.498-1.296l.148-.29v-.177c0-.165-.003-.184-.057-.293a.915.915 0 0 0-.194-.25 1.74 1.74 0 0 1-.385-.543c-.424-.92-.506-2.286-.208-3.451.124-.486.329-.918.544-1.154a.787.787 0 0 0 .223-.531c0-.195-.07-.355-.224-.522a3.136 3.136 0 0 1-.817-1.729c-.14-.96.114-2.005.69-2.834.563-.814 1.353-1.336 2.237-1.475.199-.033.57-.028.776.01.226.04.367.028.512-.041.179-.085.268-.19.374-.431.093-.215.165-.333.36-.576.234-.29.46-.489.822-.729.413-.27.884-.467 1.352-.561.17-.035.25-.04.569-.04.319 0 .398.005.569.04a4.07 4.07 0 0 1 1.914.997c.117.109.398.457.488.602.034.057.095.177.132.267.105.241.195.346.374.43.14.068.286.082.503.045.343-.058.607-.053.943.016 1.144.23 2.14 1.173 2.581 2.437.385 1.108.276 2.267-.296 3.153-.097.15-.193.27-.333.419-.301.322-.301.722-.001 1.053.493.539.801 1.866.708 3.036-.062.772-.26 1.463-.533 1.854a2.096 2.096 0 0 1-.224.258.916.916 0 0 0-.194.25c-.054.109-.057.128-.057.293v.178l.148.29c.248.476.38.823.498 1.295.253 1.008.231 2.01-.059 2.581a.845.845 0 0 0-.044.098c0 .006.329.009.732.009h.73l.02-.074.036-.134c.019-.076.057-.3.088-.516.029-.217.029-1.016 0-1.258-.11-.875-.295-1.57-.597-2.226-.032-.074-.053-.138-.046-.141.008-.005.057-.074.108-.152.376-.569.607-1.284.724-2.228.031-.26.031-1.378 0-1.628-.083-.645-.182-1.082-.348-1.525a6.083 6.083 0 0 0-.329-.7l-.038-.064.131-.194c.402-.604.636-1.262.727-2.04a6.625 6.625 0 0 0-.024-1.358 5.512 5.512 0 0 0-.939-2.339 5.325 5.325 0 0 0-.95-1.02 8.097 8.097 0 0 1-.186-.152.692.692 0 0 1 .023-.208c.208-1.087.201-2.443-.017-3.503-.19-.924-.535-1.658-.98-2.082-.354-.338-.716-.482-1.15-.455-.996.059-1.8 1.205-2.116 3.01a6.805 6.805 0 0 0-.097.726c0 .036-.007.066-.015.066a.96.96 0 0 1-.149-.078A4.857 4.857 0 0 0 12 3.03c-.832 0-1.687.243-2.456.698a.958.958 0 0 1-.148.078c-.008 0-.015-.03-.015-.066a6.71 6.71 0 0 0-.097-.725C8.997 1.392 8.337.319 7.46.048a2.096 2.096 0 0 0-.585-.041Zm.293 1.402c.248.197.523.759.682 1.388.03.113.06.244.069.292.007.047.026.152.041.233.067.365.098.76.102 1.24l.002.475-.12.175-.118.178h-.278c-.324 0-.646.041-.954.124l-.238.06c-.033.007-.038-.003-.057-.144a8.438 8.438 0 0 1 .016-2.323c.124-.788.413-1.501.696-1.711.067-.05.079-.049.157.013zm9.825-.012c.17.126.358.46.498.888.28.854.36 2.028.212 3.145-.019.14-.024.151-.057.144l-.238-.06a3.693 3.693 0 0 0-.954-.124h-.278l-.119-.178-.119-.175.002-.474c.004-.669.066-1.19.214-1.772.157-.623.434-1.185.68-1.382.078-.062.09-.063.159-.012z\"/></svg>", "download": "<!-- @license lucide-static v1.96.0 - ISC -->\n<svg\n  class=\"lucide lucide-download\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M12 15V3\" />\n  <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" />\n  <path d=\"m7 10 5 5 5-5\" />\n</svg>", "sparkles": "<!-- @license lucide-static v1.96.0 - ISC -->\n<svg\n  class=\"lucide lucide-sparkles\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" />\n  <path d=\"M20 2v4\" />\n  <path d=\"M22 4h-4\" />\n  <circle cx=\"4\" cy=\"20\" r=\"2\" />\n</svg>", "book-open": "<!-- @license lucide-static v1.96.0 - ISC -->\n<svg\n  class=\"lucide lucide-book-open\"\n  xmlns=\"http://www.w3.org/2000/svg\"\n  width=\"24\"\n  height=\"24\"\n  viewBox=\"0 0 24 24\"\n  fill=\"none\"\n  stroke=\"currentColor\"\n  stroke-width=\"2\"\n  stroke-linecap=\"round\"\n  stroke-linejoin=\"round\"\n>\n  <path d=\"M12 5v16\" />\n  <path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\" />\n</svg>"};
const elements=all('[data-t]');
const en=Object.fromEntries(elements.map(el=>[el.dataset.t,el.textContent]));
const copy={
 en,
 es:{kit:'Descargar el equipo actualizado ↓',scope:'Usa tus datos. Incluye el programa de Python y las guías. La beta de Mac es anterior.',studio:'Estudio',crew:'Agentes',compare:'Comparar',pricing:'Precios',resources:'Recursos',download:'Descargar',meet:'Conoce',lead:'Une tu IA a 14 agentes creativos. Encuentra el gancho, prepara la edición y planifica tu próxima publicación.',mac:'Descargar para Mac',contact:'Contacto ↗',note:'Gratis · Apple Silicon · Usa tu modelo o acceso a la API',chat:'Chat',work:'Flujos',apps:'Conexiones',heading:'Una idea. Respuestas independientes.',motion:'Vista previa local de la animación',compareTitle:'Elige tu forma de trabajar.',free:'Gratis para creadores y equipos.',terms:'Incluye 14 agentes y sus habilidades. Cada instalación tiene su propio espacio. Los servicios externos pueden cobrar por separado.',install:'Instala Samros.',beta:'Beta Apple Silicon · Python 3.10+ · Sin notarizar',source:'Código fuente · Ejecuta la aplicación local en Python',start:'Primeros pasos ↗',setup:'Instala Ollama o inicia sesión con Codex.',releases:'Versiones'},
 hi:{kit:'अपडेटेड क्रू किट डाउनलोड करें ↓',scope:'अपने डेटा के साथ Python रनर और गाइड इस्तेमाल करें। Mac बीटा इस किट से पुराना है।',studio:'स्टूडियो',crew:'एजेंट',compare:'तुलना',pricing:'कीमत',resources:'संसाधन',download:'डाउनलोड',meet:'मिलिए',lead:'अपने AI के साथ 14 क्रिएटिव एजेंट जोड़ें। हुक खोजें, एडिट तैयार करें और अगली पोस्ट की योजना बनाएँ।',mac:'Mac के लिए डाउनलोड',contact:'संपर्क करें ↗',note:'मुफ़्त · Apple Silicon · अपना मॉडल या API इस्तेमाल करें',chat:'चैट',work:'वर्कफ़्लो',apps:'कनेक्शन',heading:'एक सवाल। स्वतंत्र जवाब।',motion:'एनिमेशन का प्रीव्यू आपके ब्राउज़र में रहता है',compareTitle:'काम करने का तरीका चुनें।',free:'क्रिएटर्स और टीमों के लिए मुफ़्त।',terms:'सभी 14 एजेंट और स्किल शामिल हैं। हर इंस्टॉलेशन का अपना वर्कस्पेस है। बाहरी सेवाओं के शुल्क अलग हैं।',install:'Samros इंस्टॉल करें।',beta:'Apple Silicon बीटा · Python 3.10+ · नोटराइज़ नहीं किया गया',source:'सोर्स कोड · Python ऐप को ब्राउज़र में चलाएँ',start:'शुरुआत करें ↗',setup:'Ollama इंस्टॉल करें या Codex से साइन इन करें।',releases:'रिलीज़'}
};
const cards={en:[['openai','ChatGPT','Use your Codex sign-in. Switch models in chat and see the usage windows your plan reports.'],['claude-color','Provider APIs','Add Claude, Perplexity or Grok with a provider key. Choose a different model at each writing step.'],['ollama','Local models','Run Ollama on your computer. Use Hermes for the local drafting workflow and keep your notes on device.']],
 es:[['openai','ChatGPT','Inicia sesión con Codex, cambia de modelo en el chat y consulta tus límites.'],['claude-color','API externas','Añade Claude, Perplexity o Grok con tu clave y elige un modelo por paso.'],['ollama','Modelos locales','Trabaja con Ollama y Hermes y mantén tus notas en tu equipo.']],
 hi:[['openai','ChatGPT','Codex से साइन इन करें। चैट में मॉडल बदलें और इस्तेमाल की सीमा देखें।'],['claude-color','API मॉडल','अपनी API कुंजी से Claude, Perplexity या Grok जोड़ें और हर चरण का मॉडल चुनें।'],['ollama','लोकल मॉडल','अपने कंप्यूटर पर Ollama और Hermes चलाएँ। नोट्स डिवाइस पर रखें।']]};
const titles={es:'Producción|Selección de clips|Subtítulos|Control de calidad|Biblioteca|Edición de vídeo|Estrategia|Narrativa|Publicación|Investigación|Guion|Sonido|Animación|Análisis'.split('|'),hi:'निर्माता|क्लिप खोज|कैप्शन|गुणवत्ता जाँच|मीडिया संग्रह|वीडियो एडिटिंग|रणनीति|कहानी|प्रकाशन|रिसर्च|लेखन|ध्वनि|मोशन डिज़ाइन|विश्लेषण'.split('|')};
let selected='sam';
const setTheme=t=>{root.dataset.theme=t;q('#mode').innerHTML=logos[t==='dark'?'sun':'moon'];localStorage.samrosTheme=t};
all('[data-logo]').forEach(el=>el.insertAdjacentHTML('afterbegin',logos[el.dataset.logo]));
setTheme(localStorage.samrosTheme||'dark');q('#mode').onclick=()=>setTheme(root.dataset.theme==='dark'?'light':'dark');
const perform=(el,state)=>{el.setAttribute('state',state)};
function select(id){
 selected=id;
 q('#performer').setAttribute('agent',id);perform(q('#performer'),'happy');
 q('#actor').textContent=roles[id].name;
 q('#role').textContent=titles[root.lang]?.[Object.keys(roles).indexOf(id)]||roles[id].task;
 const labels={en:'Built-in workflows',es:'Flujos incluidos',hi:'शामिल वर्कफ़्लो'};
 const list=Object.keys(roles[id].workflows).map(key=>key==='scrapecreators-api'?'ScrapeCreators export planning':key.replaceAll('-',' ').replace(/^./,s=>s.toUpperCase()));
 q('#crew-skills').textContent=labels[root.lang]+' · '+list.join(' · ');
 q('#motion').placeholder=({en:'Type to see '+roles[id].name+' react',es:'Escribe para ver la reacción',hi:'प्रतिक्रिया देखने के लिए टाइप करें'})[root.lang];
 all('#roster button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id))
}
function translate(l){
 root.lang=l;localStorage.language=l;q('#language').value=l;
 elements.forEach(e=>e.textContent=copy[l][e.dataset.t]||en[e.dataset.t]);
 q('#choices').innerHTML=cards[l].map(([id,n,t])=>`<article>${logos[id]}<h3>${n}</h3><p>${t}</p></article>`).join('');
 q('#roster').innerHTML=Object.entries(roles).map(([id,r],i)=>`<button data-id="${id}"><samros-agent agent="${id}" state="idle" track="pointer"></samros-agent><span>${r.name}<small>${titles[l]?.[i]||r.title}</small></span></button>`).join('');
 all('#roster button').forEach(b=>b.onclick=()=>select(b.dataset.id));select(selected);
}
translate(Object.hasOwn(copy,localStorage.language)?localStorage.language:'en');q('#language').onchange=e=>translate(e.target.value);
q('.hero').onpointermove=e=>{const el=q('.aurora');el.style.setProperty('--px',e.clientX+'px');el.style.setProperty('--py',e.clientY-el.getBoundingClientRect().top+'px')};
let timers=[];
function react(el){
 timers.forEach(clearTimeout);perform(el,'thinking');
 timers=[setTimeout(()=>perform(el,'working'),1100),setTimeout(()=>perform(el,'celebrate'),2200),setTimeout(()=>perform(el,'idle'),4800)]
}
q('#star').onclick=()=>react(q('#star'));q('#star').onkeydown=e=>{if(e.key==='Enter')react(q('#star'))};
q('#motion').oninput=()=>perform(q('#performer'),'listening');q('#motion').onkeydown=e=>{if(e.key==='Enter')react(q('#performer'))};q('#wake').onclick=()=>react(q('#performer'));
document.addEventListener('pointerover',e=>{if(e.target.matches('samros-agent[state="idle"]'))perform(e.target,'hover')});
document.addEventListener('pointerout',e=>{if(e.target.matches('samros-agent[state="hover"]'))perform(e.target,'idle')});
const frame=q('#playground');
all('[data-page]').forEach(b=>b.onclick=()=>{
 frame.contentWindow.postMessage(['Chat','Automations','Connections'][+b.dataset.page],location.origin);
 frame.scrollIntoView({block:'center'});
});
window.addEventListener('message',e=>{
 if(e.source!==frame.contentWindow||e.origin!==location.origin)return;
 all('[data-page]').forEach(b=>b.setAttribute('aria-pressed',e.data===['Chat','Automations','Connections'][+b.dataset.page]));
});
function expand(){
 const expanded=q('.screen').classList.toggle('expanded');
 root.classList.toggle('locked',expanded);
 q('#expand').textContent=expanded?'×':'⛶';
}
q('#expand').onclick=expand;
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('locked'))expand()});
frame.addEventListener('load',()=>{
 if(frame.contentDocument)frame.contentDocument.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('locked')&&!frame.contentDocument.querySelector('dialog[open]'))expand()})
});
const boot=document.createElement('script');boot.src='bots/embed5.js';document.head.append(boot);
