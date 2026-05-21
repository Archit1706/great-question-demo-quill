/* eslint-disable */
// Setup / welcome screen

function Setup({ onStart }) {
  const { Icon, AudioMeter, Topbar } = window.UI;
  const [voiceOn, setVoiceOn] = React.useState(true);
  const [micGranted, setMicGranted] = React.useState(null); // null | true | false
  const [checking, setChecking] = React.useState(false);

  const requestMic = async () => {
    setChecking(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicGranted(true);
    } catch (err) {
      setMicGranted(false);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="app fade-in">
      <Topbar
        crumb="New session"
        right={
          <button className="btn ghost sm" onClick={() => onStart({ skipMic: true, voiceOn: false })}>
            Skip to demo
          </button>
        }
      />
      <div className="setup">
        <div className="left">
          <div className="eyebrow">
            <span style={{ width: 6, height: 6, borderRadius: 999, background: "currentColor" }} />
            Live AI moderator · v0.4 demo
          </div>
          <h1 className="h-display">
            A research interview, <span className="em">moderated by AI</span>, ready in the time it takes to read this.
          </h1>
          <p className="lede">
            Quill is a real-time agentic moderator for user research. It listens, asks the right follow-ups, and turns the
            session into source-linked insights before the call ends. This is a 3-minute interactive demo — you'll be the
            participant.
          </p>

          <div className="cta-row">
            <button
              className="btn primary lg"
              onClick={() => onStart({ skipMic: micGranted !== true, voiceOn })}
            >
              Start session
              <span className="arrow"><Icon.Arrow style={{ width: 16, height: 16 }} /></span>
            </button>
            <button
              className="btn ghost lg"
              onClick={requestMic}
              disabled={checking}
            >
              {micGranted === true ? "Microphone ready" : checking ? "Checking…" : "Enable microphone"}
            </button>
          </div>

          {micGranted === false && (
            <div className="t-small" style={{ color: "var(--amber)" }}>
              Mic permission denied — that's fine. You can still type answers in the demo.
            </div>
          )}

          <div className="meta-list">
            <div className="meta">
              <div className="label">Topic</div>
              <div className="value">Onboarding for a UX research tool</div>
            </div>
            <div className="meta">
              <div className="label">Method</div>
              <div className="value">Semi-structured · 6 questions</div>
            </div>
            <div className="meta">
              <div className="label">Length</div>
              <div className="value">~3 min · self-paced</div>
            </div>
            <div className="meta">
              <div className="label">Output</div>
              <div className="value">Themes, quotes, sentiment, next steps</div>
            </div>
          </div>
        </div>

        <div className="right">
          <div className="preview">
            <div className="session-card">
              <div className="head">
                <div style={{
                  width: 36, height: 36, borderRadius: 999,
                  background: "radial-gradient(circle at 30% 30%, #fff, var(--moss) 60%, var(--moss-ink))",
                  boxShadow: "inset 0 -3px 8px rgba(0,0,0,0.2)"
                }} />
                <div>
                  <div className="title">Quill</div>
                  <div className="sub">Real-time moderator</div>
                </div>
                <div className="live">
                  <span className="pulse" />
                  Ready
                </div>
              </div>

              <div style={{
                background: "var(--surface-muted)",
                borderRadius: "var(--r)",
                padding: "14px 16px",
                fontFamily: "var(--serif)",
                fontSize: 17,
                lineHeight: 1.35,
                color: "var(--ink)"
              }}>
                "Thanks for joining. To start — what's your role, and how often does user research show up in your week?"
              </div>

              <div className="row" style={{ justifyContent: "space-between" }}>
                <div className="t-mono">00:00 · Question 1 of 6</div>
                <button className="icon-btn" title="Audio">
                  {voiceOn
                    ? <Icon.Speaker style={{ width: 16, height: 16 }} onClick={() => setVoiceOn(false)} />
                    : <Icon.SpeakerOff style={{ width: 16, height: 16 }} onClick={() => setVoiceOn(true)} />}
                </button>
              </div>

              <div className="divider" />

              <div className="row">
                <div className="t-mono" style={{ color: "var(--moss-ink)" }}>YOU</div>
                <AudioMeter active={false} />
                <div className="t-mono" style={{ marginLeft: "auto" }}>Tap mic to reply</div>
              </div>
            </div>

            <div className="row" style={{ justifyContent: "space-between", padding: "0 4px" }}>
              <div className="t-mono">Powered by Web Speech API · OpenAI Realtime · MCP</div>
              <div className="t-mono" style={{ color: "var(--moss-ink)" }}>● MOCK</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

window.Setup = Setup;
