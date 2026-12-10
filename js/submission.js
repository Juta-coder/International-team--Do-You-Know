/* =====================================================================
   Submission adapter — the ONLY place that talks to a backend.

   Phase 1 (now): no backend. Answers are kept in this browser tab's
   session storage only, and the UI says so honestly.

   To connect a backend later, set `endpoint` to your API URL (it will
   receive a JSON POST of the payload below) — or replace `send()`
   with a call to Google Apps Script, Microsoft Forms/Power Automate,
   Supabase, etc. Nothing else in the app needs to change.

   Payload (anonymous — no name, email or employee ID):
   {
     gameId, version, sessionToken, submittedAt,
     answers: [ { questionId, choice: "A" | "B", choiceText } ]
   }
   ===================================================================== */
window.TWSubmission = (function () {
  'use strict';

  const config = {
    endpoint: null,          // e.g. 'https://example.com/api/this-or-that'
    simulatedDelayMs: 900
  };

  let inFlight = null;       // guards against double-clicks

  async function send(payload) {
    if (config.endpoint) {
      const res = await fetch(config.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Server responded ' + res.status);
      return { mode: 'remote' };
    }
    // Local simulation — nothing leaves the device.
    await new Promise(r => setTimeout(r, config.simulatedDelayMs));
    try {
      sessionStorage.setItem('twg-this-or-that:last-local-submission', JSON.stringify(payload));
    } catch (e) { /* storage unavailable — fine for a demo */ }
    return { mode: 'local' };
  }

  function submitAnswers(payload) {
    if (!inFlight) inFlight = send(payload).finally(() => { inFlight = null; });
    return inFlight;
  }

  return { config, submitAnswers };
})();
