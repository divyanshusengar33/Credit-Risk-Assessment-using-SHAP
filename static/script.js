/* CrediSense AI – frontend logic. Talks to the FastAPI POST /predict endpoint. */
(() => {
  "use strict";

  const API_URL = "/predict"; // same origin as the FastAPI StaticFiles mount

  // Field definitions: exactly the 11 backend fields, in backend order.
  const FIELDS = [
    { name: "person_age", type: "int", min: 18, label: "Age" },
    { name: "person_income", type: "float", gt: 0, label: "Annual income" },
    { name: "person_home_ownership", type: "cat", options: ["RENT", "OWN", "MORTGAGE", "OTHER"], label: "Home ownership" },
    { name: "person_emp_length", type: "float", min: 0, label: "Employment length" },
    { name: "loan_intent", type: "cat", options: ["PERSONAL", "EDUCATION", "MEDICAL", "VENTURE", "HOMEIMPROVEMENT", "DEBTCONSOLIDATION"], label: "Loan intent" },
    { name: "loan_grade", type: "cat", options: ["A", "B", "C", "D", "E", "F", "G"], label: "Loan grade" },
    { name: "loan_amnt", type: "float", gt: 0, label: "Loan amount" },
    { name: "loan_int_rate", type: "float", min: 0, label: "Interest rate" },
    { name: "loan_percent_income", type: "float", min: 0, label: "Loan share of income" },
    { name: "cb_person_default_on_file", type: "cat", options: ["Y", "N"], label: "Default history" },
    { name: "cb_person_cred_hist_length", type: "int", min: 0, label: "Credit history length" },
  ];

  const $ = (id) => document.getElementById(id);
  const form = $("form"), submitBtn = $("submit"), submitLabel = $("submit-label");
  const resultsEl = $("results"), apiErr = $("apierr");
  let busy = false;

  /* ---------- Navigation ---------- */
  const burger = $("burger"), menu = $("menu");
  burger.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
  });
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  });
  $("year").textContent = new Date().getFullYear();

  // Diagnostic: if style.css did not load, say so on the page instead of showing a silently unstyled site.
  if (!getComputedStyle(document.documentElement).getPropertyValue("--css-ok").trim()) {
    const b = $("cssbanner");
    b.textContent = "style.css did not load. Open the site through FastAPI at http://127.0.0.1:8000/ and make sure style.css sits next to index.html in the static/ folder.";
    b.hidden = false;
  }

  /* ---------- Validation ---------- */
  function setError(name, msg) {
    const input = $(name), err = $("err-" + name), box = input.closest(".field");
    box.classList.toggle("bad", !!msg);
    err.textContent = msg || "";
    if (msg) { input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", "err-" + name); }
    else { input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby"); }
  }

  // Returns {value} or {error} for one field.
  function readField(f) {
    const raw = $(f.name).value.trim();
    if (raw === "") return { error: f.type === "cat" ? "Select an option." : "This field is required." };
    if (f.type === "cat") {
      return f.options.includes(raw) ? { value: raw } : { error: "Choose a valid option." };
    }
    const n = Number(raw);
    if (!Number.isFinite(n)) return { error: "Enter a valid number." };
    if (f.type === "int" && !Number.isInteger(n)) return { error: "Enter a whole number." };
    if (f.gt !== undefined && !(n > f.gt)) return { error: "Must be greater than " + f.gt + "." };
    if (f.min !== undefined && n < f.min) return { error: "Must be " + f.min + " or more." };
    return { value: n };
  }

  function collect() {
    const data = {}; let firstBad = null;
    FIELDS.forEach((f) => {
      const r = readField(f);
      setError(f.name, r.error);
      if (r.error) { firstBad = firstBad || $(f.name); } else { data[f.name] = r.value; }
    });
    return { data, firstBad };
  }

  // Clear a field's error as soon as the user fixes it.
  FIELDS.forEach((f) => {
    const el = $(f.name);
    el.addEventListener("input", () => { if (el.closest(".field").classList.contains("bad")) setError(f.name, readField(f).error); });
    el.addEventListener("change", () => { if (el.closest(".field").classList.contains("bad")) setError(f.name, readField(f).error); });
  });

  // Live percentage hint for loan_percent_income (display only; the sent value stays a decimal).
  const pct = $("loan_percent_income"), pctHint = $("pct-hint");
  pct.addEventListener("input", () => {
    const n = Number(pct.value);
    pctHint.textContent = pct.value !== "" && Number.isFinite(n)
      ? n + " = " + (n * 100).toFixed(1).replace(/\.0$/, "") + "% of annual income"
      : "Enter a decimal: 0.17 means 17%.";
  });

  /* ---------- UI state ---------- */
  function setBusy(on) {
    busy = on;
    submitBtn.disabled = on;
    submitBtn.classList.toggle("loading", on);
    submitBtn.setAttribute("aria-busy", String(on));
    submitLabel.textContent = on ? "Analyzing…" : "Analyze Credit Risk";
  }
  function showError(msg) { apiErr.textContent = msg; apiErr.hidden = false; }
  function clearError() { apiErr.hidden = true; apiErr.textContent = ""; }

  /* ---------- API ---------- */
  async function predict(payload) {
    let res;
    try {
      res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch (e) {
      throw new Error("Could not reach the prediction service. Check that the FastAPI server is running and try again.");
    }
    let body = null;
    try { body = await res.json(); } catch (e) { /* non-JSON body */ }
    if (!res.ok) {
      let detail = "";
      if (body && typeof body.detail === "string") detail = body.detail;
      else if (body && Array.isArray(body.detail)) {
        detail = body.detail.map((d) => ((d.loc || []).slice(1).join(".") || "input") + ": " + d.msg).join("; ");
      }
      throw new Error("The server returned an error (HTTP " + res.status + ")." + (detail ? " " + detail : ""));
    }
    const ok = body && typeof body.default_probability === "number" && typeof body.threshold === "number" &&
      (body.default_prediction === 0 || body.default_prediction === 1) &&
      (body.Result === "High Risk" || body.Result === "Low Risk");
    if (!ok) throw new Error("The server sent a response in an unexpected format, so no prediction is shown.");
    return body;
  }

  /* ---------- Results ---------- */
  const pc = (v) => (v * 100).toFixed(2) + "%";

  function render(r) {
    const high = r.Result === "High Risk"; // category comes from the backend only
    const pill = $("v-text");
    pill.textContent = high ? "HIGH RISK" : "LOW RISK";
    pill.className = "pill " + (high ? "high" : "low");
    $("r-prob").textContent = pc(r.default_probability);
    $("r-thr").textContent = pc(r.threshold);
    $("r-thr-leg").textContent = "Threshold " + pc(r.threshold);
    $("r-pred").textContent = r.default_prediction + (r.default_prediction === 1 ? " (High Risk)" : " (Low Risk)");
    $("r-interp").textContent = high
      ? "The model estimates a higher probability of loan default relative to the configured classification threshold."
      : "The model estimates a relatively lower probability of loan default compared with the configured classification threshold.";
    const clamp = (x) => Math.min(100, Math.max(0, x * 100));
    const fill = $("meter-fill");
    fill.style.background = high ? "var(--danger)" : "var(--success)";
    fill.style.width = "0";
    $("meter-mark").style.left = clamp(r.threshold) + "%";
    $("meter").setAttribute("aria-label", "Default probability " + pc(r.default_probability) + ", threshold " + pc(r.threshold));
    resultsEl.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = clamp(r.default_probability) + "%"; }));
    resultsEl.scrollIntoView({ behavior: "smooth", block: "start" });
    resultsEl.focus({ preventScroll: true });
  }

  /* ---------- Events ---------- */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    clearError();
    const { data, firstBad } = collect();
    if (firstBad) { firstBad.focus(); showError("Please correct the highlighted fields."); return; }
    // Build payload with exactly the 11 backend keys.
    const payload = {};
    FIELDS.forEach((f) => { payload[f.name] = data[f.name]; });
    setBusy(true);
    try {
      const result = await predict(payload);
      render(result);
    } catch (err) {
      resultsEl.hidden = true;
      showError(err.message);
    } finally {
      setBusy(false);
    }
  });

  function resetAll() {
    form.reset();
    FIELDS.forEach((f) => setError(f.name, ""));
    pctHint.textContent = "Enter a decimal: 0.17 means 17%.";
    clearError();
  }
  $("reset").addEventListener("click", () => { resetAll(); resultsEl.hidden = true; });
  $("another").addEventListener("click", () => {
    resetAll(); resultsEl.hidden = true;
    $("assessment").scrollIntoView({ behavior: "smooth" });
    $("person_age").focus({ preventScroll: true });
  });
})();
