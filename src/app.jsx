/* eslint-disable */
// Main app shell + state router

function App() {
  // screen: "setup" | "interview" | "synthesizing" | "report"
  const [screen, setScreen] = React.useState("setup");
  const [voiceOn, setVoiceOn] = React.useState(true);

  return (
    <React.Fragment>
      {screen === "setup" && (
        <window.Setup
          onStart={({ voiceOn: vOn }) => {
            setVoiceOn(vOn !== false);
            setScreen("interview");
          }}
        />
      )}
      {screen === "interview" && (
        <window.Interview
          voiceOn={voiceOn}
          onComplete={() => setScreen("synthesizing")}
        />
      )}
      {screen === "synthesizing" && (
        <window.Synthesizing onDone={() => setScreen("report")} />
      )}
      {screen === "report" && (
        <window.Report onRestart={() => setScreen("setup")} />
      )}
    </React.Fragment>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
