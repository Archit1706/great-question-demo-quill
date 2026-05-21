/* eslint-disable */
// Synthesizing (loading) + Synthesis (report) screens

const { SYNTHESIS } = window.DEMO_DATA;
const SynthIcon = window.UI.Icon;
const SynthTopbar = window.UI.Topbar;
const Signature = window.Signature;

function Synthesizing({ onDone }) {
  const steps = [
    "Transcribing audio segments",
    "Tagging utterances by intent",
    "Clustering themes across the session",
    "Linking quotes back to source",
    "Scoring sentiment & confidence",
    "Drafting recommended next steps"
  ];
  const [idx, setIdx] = React.useState(0);

  React.useEffect(() => {
    if (idx >= steps.length) {
      const t = setTimeout(() => onDone && onDone(), 500);
      return () => clearTimeout(t);
    }
    const dur = 380 + Math.random() * 420;
    const t = setTimeout(() => setIdx((i) => i + 1), dur);
    return () => clearTimeout(t);
  }, [idx]);

  return (
    <div className="app fade-in">
      <SynthTopbar crumb="Synthesizing session #2147" />
      <div className="synthesizing">
        <div className="inner">
          <window.UI.Orb state="speaking" />
          <div style={{ textAlign: "center" }}>
            <div className="h-section" style={{ marginBottom: 10 }}>Synthesizing</div>
            <h2 className="h-display" style={{ fontSize: 36 }}>
              Turning the conversation into <span className="em">insights</span>.
            </h2>
          </div>
          <div className="steps">
            {steps.map((s, i) => (
              <div
                key={i}
                className={`step ${i < idx ? "done" : i === idx ? "active" : ""}`}
              >
                <span className="glyph">
                  {i < idx ? <CheckGlyph /> : null}
                </span>
                <span>{s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

// -----------------------------------------------------------------------------
// Report
// -----------------------------------------------------------------------------
function Report({ onRestart }) {
  const S = SYNTHESIS;
  return (
    <div className="app fade-in">
      <SynthTopbar
        crumb={S.sessionLabel}
        right={
          <React.Fragment>
            <button className="btn ghost sm">
              <SynthIcon.Share style={{ width: 14, height: 14 }} />
              Share
            </button>
            <button className="btn primary sm" onClick={onRestart}>
              Run another session
            </button>
          </React.Fragment>
        }
      />

      <div className="report">
        <div className="header">
          <div className="titles">
            <div className="row wrap" style={{ gap: 8 }}>
              <span className="pill moss"><span className="dot" /> Synthesized</span>
              <span className="pill">Duration {S.duration}</span>
              <span className="pill">{S.themes.length} themes</span>
              <span className="pill">Confidence {(S.confidence * 100).toFixed(0)}%</span>
            </div>
            <h1 className="h-display">
              Recruitment is the <span className="em">choke point</span> —
              and AI is welcome, until the stakes get high.
            </h1>
            <div className="meta-row">
              <span>Auto-synthesized in 11s</span>
              <span className="dot">·</span>
              <span>2,254 words analyzed</span>
              <span className="dot">·</span>
              <span>Every claim source-linked</span>
            </div>
          </div>
          <div className="actions">
            <button className="btn ghost"><SynthIcon.Download style={{ width: 14, height: 14 }} /> Export</button>
            <button className="btn accent"><SynthIcon.Sparkle style={{ width: 14, height: 14 }} /> Ask follow-up</button>
          </div>
        </div>

        <div className="summary-grid">
          <div className="card summary-card">
            <div className="h-section">Executive summary</div>
            <p dangerouslySetInnerHTML={{ __html: S.summary }} />
          </div>

          <div className="metric-stack">
            <div className="metric">
              <span className="label">Sentiment mix</span>
              <div className="sentiment-bar">
                <span className="pos" style={{ width: `${S.sentiment.pos}%` }} />
                <span className="neu" style={{ width: `${S.sentiment.neu}%` }} />
                <span className="neg" style={{ width: `${S.sentiment.neg}%` }} />
              </div>
              <div className="sentiment-legend">
                <span><span className="swatch" style={{ background: "var(--moss)" }} /> Pos {S.sentiment.pos}%</span>
                <span><span className="swatch" style={{ background: "var(--ink-faint)" }} /> Neu {S.sentiment.neu}%</span>
                <span><span className="swatch" style={{ background: "var(--amber)" }} /> Neg {S.sentiment.neg}%</span>
              </div>
            </div>
            <div className="metric">
              <span className="label">Participant share of voice</span>
              <div className="value">{((S.wordsUser / (S.wordsUser + S.wordsAi)) * 100).toFixed(0)}%<span className="unit">talk ratio</span></div>
              <span className="delta">Healthy · target 75–85%</span>
            </div>
            <div className="metric">
              <span className="label">Open-question rate</span>
              <div className="value">92%<span className="unit">moderator quality</span></div>
              <span className="delta">+8 pts vs. team baseline</span>
            </div>
          </div>
        </div>

        <div>
          <div className="h-section" style={{ marginBottom: 12 }}>Themes</div>
          <div className="themes">
            {S.themes.map((t) => (
              <ThemeCard key={t.id} t={t} />
            ))}
          </div>
        </div>

        <div className="card actions-card">
          <h3>Suggested next steps</h3>
          <div className="actions-list">
            {S.nextActions.map((a, i) => (
              <div className="action-row" key={i}>
                <div className="num">{String(i + 1).padStart(2, "0")}</div>
                <div className="text">
                  <span className="tag">{a.tag}</span>
                  {a.text}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Signature />
      </div>
    </div>
  );
}

function ThemeCard({ t }) {
  return (
    <div className="theme">
      <div className="body">
        <div className="row">
          <span className="index">{t.index}</span>
          <span className={`pill ${t.tag}`}><span className="dot" /> {t.frequency} mentions</span>
          <span className="pill">{t.sentiment}</span>
        </div>
        <h3>{t.title}</h3>
        <p>{t.description}</p>
        <div className="quotes">
          {t.quotes.map((q, i) => (
            <div key={i} className={`quote ${t.tag === "amber" ? "amber" : ""}`}>
              "{q.text}"
              <div className="src">
                <span>Source clip</span>
                <span className="ts">{q.ts}</span>
                <span>· P1</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="theme-meta">
        <div className="row">
          <div>
            <div className="row">
              <span className="k">Confidence</span>
              <span className="v">{(t.confidence * 100).toFixed(0)}%</span>
            </div>
            <div className="confidence-bar"><span style={{ width: `${t.confidence * 100}%` }} /></div>
          </div>
        </div>
        <div className="row">
          <span className="k">Frequency</span>
          <span className="v">{t.frequency} mentions across session</span>
        </div>
        <div className="row">
          <span className="k">Sentiment</span>
          <span className="v" style={{ textTransform: "capitalize" }}>{t.sentiment}</span>
        </div>
        <div className="row">
          <span className="k">Source clips</span>
          <span className="v">{t.quotes.length}</span>
        </div>
        <button className="btn ghost sm" style={{ alignSelf: "flex-start", marginTop: 4 }}>
          <SynthIcon.Sparkle style={{ width: 12, height: 12 }} />
          Ask about this theme
        </button>
      </div>
    </div>
  );
}

window.Synthesizing = Synthesizing;
window.Report = Report;
