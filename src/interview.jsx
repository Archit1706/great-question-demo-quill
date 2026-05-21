/* eslint-disable */
// Live interview screen
// State machine per question:
//   intro -> asking (TTS speaking) -> awaiting (mic/text input) -> listening (mic open) -> ack -> followup? -> next
// Phases:
//   asking: orb speaking, AI line appearing
//   awaiting / listening: orb listening, user provides input
//   processing: brief "thinking..."
//   ack: orb speaking short ack, sometimes a follow-up

const { Icon, Orb, Topbar, AudioMeter, useTypewriter } = window.UI;
const { QUESTIONS, LIVE_SIGNALS } = window.DEMO_DATA;

// --- Browser speech helpers --------------------------------------------------
function speak(text, { voiceOn, onEnd, onStart }) {
  if (!voiceOn || typeof window.speechSynthesis === "undefined") {
    onStart && onStart();
    // estimate read time ~ 16 chars / sec for visual sync
    const ms = Math.min(7000, Math.max(1500, text.length * 55));
    const id = setTimeout(() => onEnd && onEnd(), ms);
    return () => clearTimeout(id);
  }
  try { window.speechSynthesis.cancel(); } catch (e) {}
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1.0;
  u.pitch = 1.0;
  u.volume = 1.0;
  // Prefer a natural-sounding voice if available
  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((v) => /Samantha|Google US English|Jenny|Aria|Microsoft Aria|Karen/.test(v.name)) ||
    voices.find((v) => /en-US/.test(v.lang)) ||
    voices[0];
  if (preferred) u.voice = preferred;
  u.onstart = () => onStart && onStart();
  u.onend = () => onEnd && onEnd();
  u.onerror = () => onEnd && onEnd();
  try { window.speechSynthesis.speak(u); } catch (e) { onEnd && onEnd(); }
  return () => { try { window.speechSynthesis.cancel(); } catch (e) {} };
}

function createRecognizer() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const r = new SR();
  r.continuous = true;
  r.interimResults = true;
  r.lang = "en-US";
  return r;
}

// --- Component ---------------------------------------------------------------
function Interview({ voiceOn: voiceOnInitial, onComplete }) {
  const [qIdx, setQIdx] = React.useState(0);
  // phase: "asking" | "listening" | "thinking" | "ack" | "done"
  const [phase, setPhase] = React.useState("asking");
  const [voiceOn, setVoiceOn] = React.useState(voiceOnInitial);
  const [micOn, setMicOn] = React.useState(false);
  const [textInput, setTextInput] = React.useState("");
  const [partial, setPartial] = React.useState("");
  const [transcript, setTranscript] = React.useState([]); // [{ who:'ai'|'user', text, ts }]
  const [signals, setSignals] = React.useState([]);
  const [elapsed, setElapsed] = React.useState(0);
  const [askProgress, setAskProgress] = React.useState(0); // 0..1
  const [ackText, setAckText] = React.useState("");
  const [followupAsked, setFollowupAsked] = React.useState(false);

  const recognizerRef = React.useRef(null);
  const cancelSpeakRef = React.useRef(null);
  const askTimerRef = React.useRef(null);

  const q = QUESTIONS[qIdx];
  const total = QUESTIONS.length;
  const sessionStartRef = React.useRef(Date.now());

  // Session timer
  React.useEffect(() => {
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - sessionStartRef.current) / 1000));
    }, 500);
    return () => clearInterval(id);
  }, []);

  // Ask current question (TTS + transcript append)
  const askQuestion = React.useCallback((questionText, isFollowup = false) => {
    setPhase("asking");
    setAskProgress(0);
    setPartial("");
    setTextInput("");

    // Append AI line to transcript
    setTranscript((prev) => [
      ...prev,
      { who: "ai", text: questionText, ts: fmtTime(elapsed), kind: isFollowup ? "followup" : "question" }
    ]);

    // Progress ring during speech
    const startedAt = Date.now();
    const estMs = Math.min(7000, Math.max(2200, questionText.length * 55));
    if (askTimerRef.current) clearInterval(askTimerRef.current);
    askTimerRef.current = setInterval(() => {
      const p = Math.min(1, (Date.now() - startedAt) / estMs);
      setAskProgress(p);
    }, 80);

    cancelSpeakRef.current = speak(questionText, {
      voiceOn,
      onEnd: () => {
        if (askTimerRef.current) clearInterval(askTimerRef.current);
        setAskProgress(1);
        setPhase("listening");
      }
    });
  }, [voiceOn, elapsed]);

  // On question change, ask it.
  React.useEffect(() => {
    setFollowupAsked(false);
    if (q) askQuestion(q.text, false);
    return () => {
      cancelSpeakRef.current && cancelSpeakRef.current();
      if (askTimerRef.current) clearInterval(askTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIdx]);

  // Mic recording lifecycle
  const startListening = () => {
    if (micOn) return;
    if (!recognizerRef.current) recognizerRef.current = createRecognizer();
    const r = recognizerRef.current;
    if (!r) {
      // No browser support — focus the text input instead
      const el = document.querySelector(".text-fallback input");
      el && el.focus();
      return;
    }
    setPartial("");
    setMicOn(true);
    r.onresult = (ev) => {
      let finalText = "";
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const t = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) finalText += t + " ";
        else interim += t;
      }
      setPartial((prev) => (prev + " " + interim).trim().slice(-200));
      if (finalText.trim()) {
        // append to text input buffer; user hits stop to submit
        setTextInput((prev) => (prev + " " + finalText).trim());
      }
    };
    r.onerror = () => { try { r.stop(); } catch (e) {} setMicOn(false); };
    r.onend = () => setMicOn(false);
    try { r.start(); } catch (e) { setMicOn(false); }
  };

  const stopListening = () => {
    const r = recognizerRef.current;
    if (r) { try { r.stop(); } catch (e) {} }
    setMicOn(false);
  };

  // Submit user's response
  const submitResponse = (rawText) => {
    const text = (rawText || "").trim();
    if (!text) return;
    stopListening();
    setPartial("");
    setTextInput("");

    setTranscript((prev) => [
      ...prev,
      { who: "user", text, ts: fmtTime(elapsed) }
    ]);

    // Emit a live signal (deterministic by question id)
    const sigSet = LIVE_SIGNALS[q.id] || [];
    const sigToAdd = sigSet[followupAsked ? Math.min(1, sigSet.length - 1) : 0];
    if (sigToAdd) {
      setTimeout(() => {
        setSignals((prev) => [{ ...sigToAdd, key: Date.now() }, ...prev].slice(0, 8));
      }, 380);
    }

    setPhase("thinking");
    setTimeout(() => {
      // Decide: follow-up or move on
      const shouldFollowUp = !followupAsked && q.followUps?.length && text.length > 25;
      if (shouldFollowUp) {
        const fu = q.followUps[Math.floor(Math.random() * q.followUps.length)];
        const ack = q.acks?.[Math.floor(Math.random() * q.acks.length)] || "";
        setAckText(ack);
        setFollowupAsked(true);
        // Brief ack speech, then ask follow-up
        cancelSpeakRef.current = speak(ack, {
          voiceOn,
          onEnd: () => {
            setAckText("");
            askQuestion(fu, true);
          }
        });
        setPhase("ack");
      } else {
        // Move to next question
        if (qIdx + 1 < total) {
          setTimeout(() => setQIdx((i) => i + 1), 700);
        } else {
          // Done
          setPhase("done");
          setTimeout(() => onComplete && onComplete(), 900);
        }
      }
    }, 850);
  };

  // Cleanup
  React.useEffect(() => () => {
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {}
    const r = recognizerRef.current;
    if (r) { try { r.stop(); } catch (e) {} }
  }, []);

  const phaseLabel = {
    asking: "Asking",
    listening: "Listening",
    thinking: "Synthesizing…",
    ack: "Acknowledging",
    done: "Wrapping up"
  }[phase];

  const orbState = phase === "asking" || phase === "ack" ? "speaking" : phase === "listening" ? "listening" : "idle";

  return (
    <div className="app fade-in">
      <Topbar
        crumb={`Session #2147 · ${fmtTime(elapsed)}`}
        right={
          <React.Fragment>
            <button
              className={`icon-btn ${voiceOn ? "on" : ""}`}
              title={voiceOn ? "Mute moderator" : "Unmute moderator"}
              onClick={() => {
                if (voiceOn) {
                  try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {}
                }
                setVoiceOn(!voiceOn);
              }}
            >
              {voiceOn
                ? <Icon.Speaker style={{ width: 16, height: 16 }} />
                : <Icon.SpeakerOff style={{ width: 16, height: 16 }} />}
            </button>
            <button
              className="btn ghost sm"
              onClick={() => onComplete && onComplete()}
              title="End session and view synthesis"
            >
              End & synthesize
            </button>
          </React.Fragment>
        }
      />

      <div className="interview">
        <section className="stage">
          <div className="stage-head">
            <div className="pill moss">
              <span className="dot" />
              {phaseLabel}
            </div>
            <div className="progress">
              {QUESTIONS.map((_, i) => (
                <div
                  key={i}
                  className={`seg ${i < qIdx ? "done" : i === qIdx ? "active" : ""}`}
                  style={i === qIdx ? { "--p": `${Math.max(askProgress * 60, phase === "listening" ? 65 : phase === "thinking" || phase === "ack" ? 85 : 0)}%` } : {}}
                />
              ))}
            </div>
            <div className="t-mono">{qIdx + 1} / {total}</div>
          </div>

          <div className="moderator">
            <Orb state={orbState} />
            <div className="label">Quill</div>
            <p className="question">
              {phase === "ack" && ackText
                ? <em className="em">"{ackText}"</em>
                : q?.text}
            </p>

            {phase === "listening" && (
              <div className="hint">
                <Icon.Mic style={{ width: 14, height: 14 }} />
                Tap the mic to answer, or just start typing
                <span className="key">↵</span>
              </div>
            )}
            {phase === "thinking" && (
              <div className="hint">
                <span style={{ display: "inline-flex", gap: 4 }}>
                  <Dot delay={0} /><Dot delay={120} /><Dot delay={240} />
                </span>
                Tagging signals & checking for follow-up
              </div>
            )}
          </div>

          <div className="dock">
            <div className="left">
              <button
                className="icon-btn"
                onClick={() => {
                  // Skip current question
                  stopListening();
                  if (qIdx + 1 < total) setQIdx((i) => i + 1);
                  else { setPhase("done"); onComplete && onComplete(); }
                }}
                title="Skip question"
              >
                <Icon.Skip style={{ width: 14, height: 14 }} />
              </button>
              <div className="t-mono">Q{qIdx + 1}: {q?.id}</div>
            </div>

            <div className="center">
              <button
                className={`mic-btn ${micOn ? "recording" : ""}`}
                onClick={() => { micOn ? stopListening() : startListening(); }}
                disabled={phase !== "listening" && phase !== "asking"}
                title={micOn ? "Stop recording" : "Start recording"}
              >
                {micOn ? <Icon.Stop /> : <Icon.Mic />}
              </button>
            </div>

            <div className="right">
              <form
                className="text-fallback"
                onSubmit={(e) => { e.preventDefault(); submitResponse(textInput); }}
                style={{ maxWidth: 320 }}
              >
                <input
                  type="text"
                  placeholder={micOn ? (partial || "Listening…") : "Or type your answer…"}
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  disabled={phase === "thinking" || phase === "ack" || phase === "done"}
                />
                <button
                  type="submit"
                  className="icon-btn"
                  title="Send"
                  disabled={!textInput.trim()}
                >
                  <Icon.Send style={{ width: 14, height: 14 }} />
                </button>
              </form>
            </div>
          </div>
        </section>

        <aside className="sidebar">
          <div className="section">
            <div className="head">
              <div className="h-section">Live transcript</div>
              <div className="count">{transcript.length}</div>
            </div>
            <div className="transcript">
              {transcript.map((row, i) => (
                <div key={i} className={`row ${row.who}`}>
                  <div className="who">{row.who === "ai" ? "Quill" : "You"} · {row.ts}</div>
                  <div className="text">{row.text}</div>
                </div>
              ))}
              {micOn && partial && (
                <div className="row user partial">
                  <div className="who">You</div>
                  <div className="text">{partial}…</div>
                </div>
              )}
              {transcript.length === 0 && (
                <div className="t-small">Transcript appears here as the conversation unfolds.</div>
              )}
            </div>
          </div>

          <div className="section">
            <div className="head">
              <div className="h-section">Signals captured</div>
              <div className="count">{signals.length}</div>
            </div>
            <div className="signal-list">
              {signals.length === 0 && (
                <div className="t-small">Themes and tags appear here as the moderator detects them.</div>
              )}
              {signals.map((s) => (
                <div className="signal" key={s.key}>
                  <span className={`swatch ${s.color}`} />
                  <div>
                    <div className="label">{s.label}</div>
                    <div className="meta">{s.meta}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="section">
            <div className="head"><div className="h-section">Session</div></div>
            <div className="col" style={{ gap: 6 }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="t-small">Duration</span>
                <span className="t-mono" style={{ color: "var(--ink)" }}>{fmtTime(elapsed)}</span>
              </div>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="t-small">Question</span>
                <span className="t-mono" style={{ color: "var(--ink)" }}>{qIdx + 1} / {total}</span>
              </div>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="t-small">Mic</span>
                <span className="t-mono" style={{ color: micOn ? "var(--live)" : "var(--ink-muted)" }}>
                  {micOn ? "● live" : "○ idle"}
                </span>
              </div>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="t-small">Voice</span>
                <span className="t-mono" style={{ color: voiceOn ? "var(--moss-ink)" : "var(--ink-muted)" }}>
                  {voiceOn ? "on" : "off"}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Dot({ delay = 0 }) {
  return (
    <span style={{
      width: 5, height: 5, borderRadius: 999, background: "var(--ink-muted)", display: "inline-block",
      animation: `pulse-dot 1s ease-in-out ${delay}ms infinite`
    }} />
  );
}

function fmtTime(secs) {
  const m = Math.floor(secs / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

window.Interview = Interview;
