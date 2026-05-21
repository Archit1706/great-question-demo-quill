/* eslint-disable */
// Personal sign-off card by Archit Rathod
const SigIcon = window.UI.Icon;

function Signature() {
  return (
    <section className="signature">
      <div>
        <div className="h-section" style={{ color: "#948D7F", marginBottom: 14 }}>About this demo</div>
        <h2 className="h-display">
          Built as an application to <span className="em">Great Question</span>.
        </h2>
        <p className="lede" style={{ marginTop: 14 }}>
          Quill is a prototype of the agentic moderator described in the AI Engineer Intern role —
          real-time TTS / STT, follow-up generation from a moderator persona, signal extraction during
          the session, and a source-linked synthesis at the end. The interactions you just touched are
          real (Web Speech API); the data is intentionally mocked so the artifact is something I can
          deploy and share, not a service to operate.
        </p>
        <div className="stat-row">
          <div className="stat">
            <div className="k">Stack</div>
            <div className="v">React · Web Speech API</div>
          </div>
          <div className="stat">
            <div className="k">Time to build</div>
            <div className="v">One afternoon</div>
          </div>
          <div className="stat">
            <div className="k">Built with</div>
            <div className="v">Claude, end-to-end</div>
          </div>
        </div>
      </div>

      <div className="by">
        <div>
          <div className="h-section" style={{ color: "#948D7F", marginBottom: 10 }}>Sent by</div>
          <div className="name">Archit Rathod</div>
          <div className="role">AI engineer · MS CS @ UIC · applying for the AI Engineer Intern role</div>
        </div>

        <p style={{ color: "#C9C3B4", margin: 0, fontSize: 14, lineHeight: 1.55 }}>
          I build with AI on weekends and I want to do it full-time for a summer at a place where
          it <em style={{ color: "#DCEFE5", fontStyle: "normal" }}>is</em> the product.
          Happy to walk through the architecture, the prompts, or what I'd build next.
        </p>

        <div className="links">
          <a href="mailto:arath21@uic.edu">
            <SigIcon.Mail style={{ width: 14, height: 14 }} />
            archit@example.com
          </a>
          <a href="https://architr.vercel.app" target="_blank" rel="noopener noreferrer">
            <SigIcon.Link style={{ width: 14, height: 14 }} />
            architr.vercel.app
          </a>
          <a href="https://github.com/Archit1706" target="_blank" rel="noopener noreferrer">
            <SigIcon.Github style={{ width: 14, height: 14 }} />
            GitHub
          </a>
        </div>

        <div style={{
          marginTop: 18, paddingTop: 16,
          borderTop: "1px solid rgba(255,255,255,0.10)",
          fontFamily: "var(--mono)", fontSize: 11, color: "#948D7F",
          letterSpacing: "0.06em"
        }}>
          v0.4 · For the Great Question hiring team · May 2026
        </div>
      </div>
    </section>
  );
}

window.Signature = Signature;
