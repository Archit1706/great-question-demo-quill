/* eslint-disable */
// Mocked interview script + insights for the AI Research Moderator demo.

window.DEMO_DATA = (function () {
  // Each item: { id, text, followUps: [string], paraphrase: (userText) -> string|null }
  // Follow-ups are picked at random when the user gives a substantive answer.
  const QUESTIONS = [
    {
      id: "warmup",
      text: "Thanks for joining. To start — what's your role, and how often does user research show up in your week?",
      followUps: [
        "Got it. And when research does come up, who usually owns it?",
        "Interesting — does that vary by project or stay pretty consistent?"
      ],
      acks: ["Thanks for the context.", "Helpful background."]
    },
    {
      id: "last_time",
      text: "Walk me through the last time you needed to understand a user problem. What did you actually do?",
      followUps: [
        "What made you pick that approach over something else?",
        "Where did you get stuck, if anywhere?",
        "And how long did the whole thing take, start to finish?"
      ],
      acks: ["Okay, picturing that.", "That's useful, thank you."]
    },
    {
      id: "frustration",
      text: "What's the most frustrating part of running — or participating in — user research today?",
      followUps: [
        "Can you give me a recent example of that happening?",
        "Why do you think that part is so painful?"
      ],
      acks: ["Yeah, I hear that a lot.", "Noted."]
    },
    {
      id: "magic_wand",
      text: "If you could wave a magic wand and automate one part of the research process, what would it be — and why that one?",
      followUps: [
        "What would have to be true for you to actually trust that automation?",
        "Anything you'd absolutely want to keep human?"
      ],
      acks: ["Love that.", "Got it."]
    },
    {
      id: "ai_trust",
      text: "How do you feel about AI being involved in conducting interviews — either as a participant, or as the moderator?",
      followUps: [
        "Where's the line for you between helpful and crossing it?",
        "Has anything you've seen recently changed your mind on this?"
      ],
      acks: ["That makes sense.", "Thank you for being candid."]
    },
    {
      id: "quality",
      text: "Last one. What would make you confident an AI-moderated interview was actually high-quality research?",
      followUps: [
        "And how would you want to see that proven — a dashboard, a comparison, something else?",
        "Anything that would be a dealbreaker?"
      ],
      acks: ["Great answer to end on.", "Really helpful, thank you."]
    }
  ];

  // Realistic-feeling synthesis output the demo "produces" at the end.
  const SYNTHESIS = {
    sessionLabel: "Session #2147 — Onboarding for a UX Research Tool",
    duration: "23m 14s",
    wordsUser: 1842,
    wordsAi: 412,
    sentiment: { pos: 48, neu: 38, neg: 14 },
    confidence: 0.91,
    summary: `Participant runs research at a 200-person product org and described user research as <em>"underutilized, mostly because the setup is heavier than the answer."</em> Three frustrations dominated: recruiting the right people, fragmented note-taking across tools, and the time it takes to turn raw sessions into something a PM will actually read. They were cautiously optimistic about AI — willing to let it handle synthesis and scheduling, but want a human to remain the final reviewer for anything user-facing.`,
    themes: [
      {
        id: "recruitment",
        index: "T-01",
        title: "Recruitment is the choke point — not analysis",
        description: "Participant described recruitment as the single biggest barrier to running more research. Tools help with synthesis, but the gap before that — getting the right people into the room — is where weeks disappear.",
        frequency: 4,
        confidence: 0.94,
        sentiment: "negative",
        tag: "moss",
        quotes: [
          { text: "We can do a study in a week. The problem is the three weeks before it, finding 8 people who fit the screener.", ts: "04:12" },
          { text: "I've literally killed projects because we couldn't recruit. Not because we ran out of time to analyze — because we ran out of time to find people.", ts: "11:47" }
        ]
      },
      {
        id: "trust_threshold",
        index: "T-02",
        title: "AI trust scales with the stakes of the decision",
        description: "Willingness to hand work to AI mapped cleanly to the reversibility of the outcome. Scheduling and tagging — fine. Producing a report a VP will see — needs a human in the loop.",
        frequency: 3,
        confidence: 0.88,
        sentiment: "neutral",
        tag: "amber",
        quotes: [
          { text: "If it picks the wrong time slot, I reschedule. If it puts a quote in front of leadership that the user didn't actually say, that's my job.", ts: "16:22" }
        ]
      },
      {
        id: "synthesis_fatigue",
        index: "T-03",
        title: "Synthesis fatigue is real, but it's not about volume",
        description: "Participant doesn't want shorter summaries — they want summaries that link back to source. The pain isn't reading too much, it's not being able to verify a claim quickly when a stakeholder pushes back.",
        frequency: 3,
        confidence: 0.86,
        sentiment: "positive",
        tag: "moss",
        quotes: [
          { text: "I don't need it shorter. I need to be able to click on 'users hate the modal' and hear the four people who said it, in their own voice.", ts: "08:55" },
          { text: "The day I can drop a transcript in and get back something a PM will actually read — without me cleaning it up — is the day this stuff is real.", ts: "19:03" }
        ]
      },
      {
        id: "non_researchers",
        index: "T-04",
        title: "Non-researchers want guardrails, not a blank canvas",
        description: "PMs and designers don't want a research tool that gives them total freedom — they want one that quietly stops them from leading the witness. Templates and live nudges matter more than features.",
        frequency: 2,
        confidence: 0.82,
        sentiment: "positive",
        tag: "plum",
        quotes: [
          { text: "Half of our PMs would happily run their own interviews. The other half ask leading questions for a living. I want a tool that tells them, gently.", ts: "13:30" }
        ]
      }
    ],
    nextActions: [
      { tag: "Validate", text: "Run a 6-person concept test of an in-interview \"leading question detector\" with PMs and designers. T-04 suggests strong appetite, but no current proof point." },
      { tag: "Recruit", text: "Talk to 4 more research ops leaders specifically about the pre-study workflow. T-01 was clearly the dominant pain; we don't have enough breadth yet." },
      { tag: "Build", text: "Prototype \"clickable claims\" — every AI-generated insight links back to the 2-3 source clips that produced it. Directly addresses T-03." },
      { tag: "Eval", text: "Set up an eval set for moderator quality: % open questions, follow-up depth, time-on-question vs. participant. Tie to T-02 trust threshold." }
    ]
  };

  // Mocked live signals that appear in the sidebar during the interview.
  // Mapped by question id to keep the demo deterministic and feel responsive.
  const LIVE_SIGNALS = {
    warmup: [
      { kind: "tag", label: "Role: Research Ops", meta: "extracted", color: "moss" }
    ],
    last_time: [
      { kind: "theme", label: "Synthesis takes too long", meta: "candidate theme", color: "amber" },
      { kind: "tag", label: "Tool: spreadsheets", meta: "mentioned", color: "plum" }
    ],
    frustration: [
      { kind: "theme", label: "Recruitment bottleneck", meta: "high salience", color: "moss" },
      { kind: "sentiment", label: "Sentiment dipped — frustration", meta: "−0.42", color: "amber" }
    ],
    magic_wand: [
      { kind: "tag", label: "Wants: automated scheduling", meta: "intent", color: "moss" },
      { kind: "theme", label: "Wants source-linked summaries", meta: "candidate theme", color: "moss" }
    ],
    ai_trust: [
      { kind: "theme", label: "AI trust depends on stakes", meta: "candidate theme", color: "amber" },
      { kind: "tag", label: "Concern: leadership-facing output", meta: "guardrail", color: "plum" }
    ],
    quality: [
      { kind: "tag", label: "Wants: clickable evidence", meta: "feature signal", color: "moss" },
      { kind: "sentiment", label: "Closing sentiment positive", meta: "+0.31", color: "moss" }
    ]
  };

  return { QUESTIONS, SYNTHESIS, LIVE_SIGNALS };
})();
