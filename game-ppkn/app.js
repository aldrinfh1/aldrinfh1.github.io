(function () {
  "use strict";

  const STORAGE_KEY = "pancasila_v7_campaign_state";
  const LEVELS = window.LEVELS || [];
  const IMPACT_TAGS = ["Warga Sekitar", "Pelaku Usaha / Terdampak", "Pengurus / Panitia"];
  const VALUE_TAGS = ["Sila ke-4 (Musyawarah)", "Sila ke-5 (Keadilan Sosial)", "Hak & Kewajiban"];

  const DEFAULT_STATE = {
    levelId: 1,
    stage: 1,
    activeChar: null,
    verified: [],
    quizFeedback: {},
    policyId: null,
    confirmedInLevel: false,
    scores: { trust: 50, rule: 50, econ: 50 },
    history: [], // [{ levelId, title, policyId, policyTitle, deltas, headline }]
    muted: true,
    theme: "dark",
    reflection: { impacts: [], values: [], name: "", kelas: "", note: "" }
  };

  let state = loadState();
  let audioCtx = null;

  const el = {
    headerTitle: document.getElementById("headerTitle"),
    levelSelect: document.getElementById("levelSelect"),
    sceneBackdropLayer: document.getElementById("sceneBackdropLayer"),
    sceneCharactersLayer: document.getElementById("sceneCharactersLayer"),
    sceneOutcomeLayer: document.getElementById("sceneOutcomeLayer"),
    scenePromptPill: document.getElementById("scenePromptPill"),
    sceneStageBadge: document.getElementById("sceneStageBadge"),
    progSeg1: document.getElementById("progSeg1"),
    progSeg2: document.getElementById("progSeg2"),
    progSeg3: document.getElementById("progSeg3"),
    valTrust: document.getElementById("valTrust"),
    valRule: document.getElementById("valRule"),
    valEcon: document.getElementById("valEcon"),
    fillTrust: document.getElementById("fillTrust"),
    fillRule: document.getElementById("fillRule"),
    fillEcon: document.getElementById("fillEcon"),
    deltaTrust: document.getElementById("deltaTrust"),
    deltaRule: document.getElementById("deltaRule"),
    deltaEcon: document.getElementById("deltaEcon"),
    stage1: document.getElementById("stage1"),
    stage2: document.getElementById("stage2"),
    stage3: document.getElementById("stage3"),
    charPills: document.getElementById("charPills"),
    dialogueArea: document.getElementById("dialogueArea"),
    stage1Hint: document.getElementById("stage1Hint"),
    btnToStage2: document.getElementById("btnToStage2"),
    reactionLine: document.getElementById("reactionLine"),
    optionsGrid: document.getElementById("optionsGrid"),
    stage2ResultCard: document.getElementById("stage2ResultCard"),
    btnBackTo1: document.getElementById("btnBackTo1"),
    btnConfirmDecision: document.getElementById("btnConfirmDecision"),
    btnAdvanceLevel: document.getElementById("btnAdvanceLevel"),
    newsSummary: document.getElementById("newsSummary"),
    campaignEndingBox: document.getElementById("campaignEndingBox"),
    decisionLogBox: document.getElementById("decisionLogBox"),
    impactChips: document.getElementById("impactChips"),
    valueChips: document.getElementById("valueChips"),
    studentName: document.getElementById("studentName"),
    studentClass: document.getElementById("studentClass"),
    refNote: document.getElementById("refNote"),
    btnCopySummary: document.getElementById("btnCopySummary"),
    btnDownloadSummary: document.getElementById("btnDownloadSummary"),
    btnNextLevel: document.getElementById("btnNextLevel"),
    btnTheme: document.getElementById("btnTheme"),
    themeIcon: document.getElementById("themeIcon"),
    themeLabel: document.getElementById("themeLabel"),
    btnReset: document.getElementById("btnReset"),
    btnMute: document.getElementById("btnMute"),
    muteIcon: document.getElementById("muteIcon"),
    muteLabel: document.getElementById("muteLabel"),
    btnInfo: document.getElementById("btnInfo"),
    infoModal: document.getElementById("infoModal"),
    modalThemeFocus: document.getElementById("modalThemeFocus"),
    btnCloseModal: document.getElementById("btnCloseModal"),
    toast: document.getElementById("toast")
  };

  function getLevel() {
    return LEVELS.find((l) => l.id === Number(state.levelId)) || LEVELS[0];
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        scores: { ...DEFAULT_STATE.scores, ...(parsed.scores || {}) },
        history: Array.isArray(parsed.history) ? parsed.history : [],
        reflection: { ...DEFAULT_STATE.reflection, ...(parsed.reflection || {}) }
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  function populateLevelSelect() {
    el.levelSelect.innerHTML = "";
    LEVELS.forEach((lvl) => {
      const opt = document.createElement("option");
      opt.value = String(lvl.id);
      const doneMark = state.history.some((h) => h.levelId === lvl.id) ? " ✓" : "";
      opt.textContent = `Lv ${lvl.id}: ${lvl.title}${doneMark}`;
      el.levelSelect.appendChild(opt);
    });
    el.levelSelect.value = String(state.levelId);
  }

  function applyTheme() {
    const isDark = state.theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    el.themeIcon.innerHTML = isDark ? "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 14.5A8.5 8.5 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.5Z\"/></svg>" : "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M5 19l1.500-1.500M17.500 6.500 19 5\"/></svg>";
    el.themeLabel.textContent = isDark ? "Gelap" : "Terang";
    el.btnTheme.setAttribute("aria-pressed", String(isDark));
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.toast.classList.remove("show"), 2300);
  }

  function playKentongan(freq = 320, dur = 0.09) {
    if (state.muted) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, audioCtx.currentTime + dur);
      gain.gain.setValueAtTime(0.09, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch {}
  }

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  // key: "Trust" | "Rule" | "Econ"; delta = 0 berarti tidak ada pratinjau
  function setMeter(key, score, delta) {
    const card = document.getElementById("meter" + key);
    const chip = el["delta" + key];
    const preview = document.getElementById("preview" + key);
    const status = document.getElementById("status" + key);
    const next = clamp(score + delta, 0, 100);
    const level = score < 45 ? "Rawan" : score >= 70 ? "Kuat" : "Cukup";

    el["val" + key].textContent = score;
    el["fill" + key].style.width = score + "%";
    preview.style.left = Math.min(score, next) + "%";
    preview.style.width = Math.abs(next - score) + "%";
    preview.className = "meter-preview" + (delta > 0 ? " pos" : delta < 0 ? " neg" : "");
    chip.className = "meter-delta" + (delta > 0 ? " pos" : delta < 0 ? " neg" : "");
    chip.textContent = delta ? (delta > 0 ? "+" : "") + delta : "";
    status.textContent = delta ? `Jadi ${next}` : level;
    card.classList.toggle("is-low", score < 45);
    card.classList.toggle("is-high", score >= 70);
    card.setAttribute("aria-valuenow", score);
    card.setAttribute("aria-valuetext", `${score}, ${level}${delta ? `, akan menjadi ${next}` : ""}`);
  }

  // Tokoh melambaikan tangan saat dipilih, dan panggung bergeser agar ia terlihat
  function greet(id) {
    window.SceneRenderer.wave(id);
    updateSceneAndMeters();
    const node = el.sceneCharactersLayer.querySelector(`.hotspot[data-char="${id}"]`);
    if (!node) return;
    const wrap = document.getElementById("sceneWrap");
    const n = node.getBoundingClientRect(), w = wrap.getBoundingClientRect();
    wrap.scrollBy({ left: n.left + n.width / 2 - w.left - w.width / 2, behavior: "smooth" });
  }

  function bindHotspots() {
    el.sceneCharactersLayer.querySelectorAll(".hotspot[data-char]").forEach((node) => {
      const selectChar = () => {
        if (state.stage !== 1) return;
        state.activeChar = node.getAttribute("data-char");
        playKentongan(420, 0.07);
        saveState();
        renderStage1();
        greet(state.activeChar);
      };
      node.addEventListener("click", selectChar);
      node.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectChar(); }
      });
    });
  }

  function computeCampaignScores() {
    let trust = 50, rule = 50, econ = 50;
    state.history.forEach((h) => {
      trust = clamp(trust + (h.deltas.trust || 0), 0, 100);
      rule = clamp(rule + (h.deltas.rule || 0), 0, 100);
      econ = clamp(econ + (h.deltas.econ || 0), 0, 100);
    });
    return { trust, rule, econ };
  }

  function getEndingInfo(scores) {
    const avg = Math.round((scores.trust + scores.rule + scores.econ) / 3);
    if (scores.trust >= 70 && scores.rule >= 70 && scores.econ >= 50) {
      return {
        badge: "🏆 DESA HARMONIS & TANGGUH",
        desc: "Keputusan dari Level 1 hingga 10 menjaga kepercayaan warga, supremasi aturan, dan daya hidup ekonomi secara seimbang."
      };
    }
    if (scores.rule >= 70 && scores.econ < 45) {
      return {
        badge: "⚖️ TERTIB, NAMUN EKONOMI LESU",
        desc: "Aturan ditegakkan dengan sangat ketat, tetapi pelaku usaha kecil dan kas warga menanggung tekanan berat."
      };
    }
    if (scores.trust >= 70 && scores.rule < 45) {
      return {
        badge: "🤝 POPULER, NAMUN RAWAN KONFLIK",
        desc: "Warga puas dalam jangka pendek, tetapi melemahnya aturan tertulis berisiko memicu masalah berulang di masa depan."
      };
    }
    if (avg < 45) {
      return {
        badge: "⚠️ KRISIS KEPERCAYAAN DESA",
        desc: "Akumulasi keputusan yang timpang membuat kepercayaan warga, ketertiban, atau ekonomi desa merosot tajam."
      };
    }
    return {
      badge: "🌱 DESA BERPROSES MENUJU KESEIMBANGAN",
      desc: "Sebagian konflik berhasil diredam dengan baik, meski masih ada sektor yang perlu diperkuat melalui musyawarah lanjutan."
    };
  }

  function updateSceneAndMeters() {
    const lvl = getLevel();
    if (!state.activeChar || !lvl.characters.some((c) => c.id === state.activeChar)) {
      state.activeChar = lvl.characters[0].id;
    }

    el.headerTitle.textContent = `Pancasila: Lv ${lvl.id} — ${lvl.title}`;
    el.modalThemeFocus.innerHTML = `<strong>Level ${lvl.id}:</strong> ${lvl.themeFocus}`;

    const policy = lvl.policies.find((p) => p.id === state.policyId);
    const liveScores = computeCampaignScores();
    state.scores = liveScores;

    if (window.SceneRenderer) {
      window.SceneRenderer.renderBackdrop(el.sceneBackdropLayer, lvl.sceneType || "balai_rw", lvl.location);
      window.SceneRenderer.renderCharacters(el.sceneCharactersLayer, lvl.characters, state.verified, state.stage === 1 ? state.activeChar : null);
      window.SceneRenderer.renderOutcome(el.sceneOutcomeLayer, (state.stage === 2 || state.stage === 3) ? policy : null);
      bindHotspots();
    }

    const showDelta = state.stage === 2 && policy && !state.confirmedInLevel;
    setMeter("Trust", liveScores.trust, showDelta ? policy.deltas.trust || 0 : 0);
    setMeter("Rule", liveScores.rule, showDelta ? policy.deltas.rule || 0 : 0);
    setMeter("Econ", liveScores.econ, showDelta ? policy.deltas.econ || 0 : 0);

    const isFinal = lvl.id === LEVELS.length;
    const stageNames = isFinal
      ? { 1: "1/3 Memahami", 2: "2/3 Mengaplikasi", 3: "3/3 Laporan & Refleksi" }
      : { 1: `Lv ${lvl.id} • Memahami`, 2: `Lv ${lvl.id} • Keputusan` };
    const prompts = {
      1: `Geser / ketuk ${lvl.characters.length} entitas (!)`,
      2: state.confirmedInLevel ? "Keputusan tercatat ke skor kampanye" : "Pilih opsi (efek langsung terakumulasi)",
      3: "Laporan Dampak Akhir Desa Sumberjati"
    };
    el.sceneStageBadge.textContent = stageNames[state.stage] || "Memahami";
    el.scenePromptPill.textContent = prompts[state.stage] || "";

    [el.progSeg1, el.progSeg2, el.progSeg3].forEach((seg, i) => {
      seg.className = "prog-seg" + (i + 1 < state.stage ? " done" : (i + 1 === state.stage ? " active" : ""));
    });
  }

  function renderStage1() {
    const lvl = getLevel();
    if (!state.activeChar || !lvl.characters.some((c) => c.id === state.activeChar)) {
      state.activeChar = lvl.characters[0].id;
    }

    el.charPills.innerHTML = "";
    lvl.characters.forEach((c) => {
      const isActive = state.activeChar === c.id;
      const isDone = state.verified.includes(c.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "char-pill" + (isActive ? " active" : "") + (isDone ? " verified" : "");
      btn.textContent = `${c.shortName}${isDone ? " ✓" : ""}`;
      btn.addEventListener("click", () => {
        state.activeChar = c.id;
        playKentongan(420, 0.06);
        saveState();
        renderStage1();
        greet(c.id);
      });
      el.charPills.appendChild(btn);
    });

    const ch = lvl.characters.find((c) => c.id === state.activeChar) || lvl.characters[0];
    const isDone = state.verified.includes(ch.id);
    const fb = state.quizFeedback[ch.id];

    el.dialogueArea.innerHTML = `
      <div style="display:flex; align-items:flex-start; gap:12px; margin-bottom:14px;">
        <div style="position:relative; align-self:stretch; flex:0 0 clamp(64px, 18%, 104px); min-height:96px;">
          <img src="${window.SceneRenderer ? window.SceneRenderer.getSpritePath(ch) : ''}" alt="${ch.shortName}"
            style="position:absolute; inset:0; width:100%; height:100%; object-fit:contain; object-position:center;"
            onerror="this.style.display='none'" />
        </div>
        <div style="min-width:0;">
          <span class="speaker-tag">${ch.shortName} • ${ch.role}</span>
          <p class="speaker-quote" style="margin:0;">${ch.quote}</p>
        </div>
      </div>
      <span class="quiz-prompt">${ch.question}</span>
      <div class="quiz-chips">
        ${ch.choices.map((opt, idx) => {
          let cls = "quiz-chip";
          if (isDone && opt.correct) cls += " correct";
          else if (fb === "wrong" && !opt.correct) cls += " wrong";
          return `<button type="button" class="${cls}" data-choice="${idx}">${opt.text}</button>`;
        }).join("")}
      </div>
      <div class="quiz-feedback ${isDone ? "show" : (fb === "wrong" ? "show hint" : "")}">
        ${isDone ? "✓ " + ch.okMsg : (fb === "wrong" ? "💡 " + ch.hint : "")}
      </div>
    `;

    el.dialogueArea.querySelectorAll("[data-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = ch.choices[Number(btn.getAttribute("data-choice"))];
        if (picked.correct) {
          if (!state.verified.includes(ch.id)) state.verified.push(ch.id);
          state.quizFeedback[ch.id] = "ok";
          playKentongan(580, 0.1);
        } else {
          state.quizFeedback[ch.id] = "wrong";
          playKentongan(210, 0.12);
        }
        saveState();
        renderStage1();
        updateSceneAndMeters();
      });
    });

    const count = state.verified.length;
    el.stage1Hint.textContent = count === lvl.characters.length
      ? "Semua bukti sudah diverifikasi!"
      : `Bukti terverifikasi: ${count} / ${lvl.characters.length}`;
    el.btnToStage2.disabled = count < lvl.characters.length;
  }

  function renderStage2() {
    const lvl = getLevel();
    const isFinal = lvl.id === LEVELS.length;
    const policy = lvl.policies.find((p) => p.id === state.policyId);

    el.reactionLine.textContent = policy
      ? `Reaksi: ${policy.reaction}`
      : "Pilih Keputusan Musyawarah:";

    el.optionsGrid.innerHTML = "";
    lvl.policies.forEach((pol) => {
      const sel = state.policyId === pol.id;
      const card = document.createElement("article");
      card.className = "option-card" + (sel ? " selected" : "");
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.innerHTML = `
        <div>
          <div class="option-head">${pol.icon} ${pol.id}. ${pol.title}</div>
          <p class="option-short">${pol.short}</p>
        </div>
        <div class="impact-pills">
          ${pol.pills.map((p) => `<span class="imp-pill ${p.up ? "imp-up" : "imp-down"}">${p.text}</span>`).join("")}
        </div>
      `;
      const pick = () => {
        if (state.confirmedInLevel) return;
        state.policyId = pol.id;
        playKentongan(480, 0.08);
        saveState();
        renderStage2();
        updateSceneAndMeters();
      };
      card.addEventListener("click", pick);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); }
      });
      el.optionsGrid.appendChild(card);
    });

    if (state.confirmedInLevel && policy) {
      el.stage2ResultCard.style.display = "block";
      el.stage2ResultCard.innerHTML = `
        <div class="news-kicker">📰 DAMPAK LEVEL ${lvl.id} • OPSI ${policy.id}</div>
        <h2 class="news-headline">${policy.headline}</h2>
        <p class="news-body">${policy.summary} <strong>${policy.feedback}</strong></p>
      `;
      el.btnConfirmDecision.style.display = "none";
      el.btnAdvanceLevel.style.display = "inline-flex";
      el.btnAdvanceLevel.textContent = isFinal ? "Lihat Laporan Akhir & Refleksi →" : `Lanjut Level ${lvl.id + 1} →`;
    } else {
      el.stage2ResultCard.style.display = "none";
      el.btnConfirmDecision.style.display = "inline-flex";
      el.btnConfirmDecision.textContent = isFinal ? "Ketok Palu Akhir →" : "Ketok Palu Kesepakatan →";
      el.btnConfirmDecision.disabled = !state.policyId;
      el.btnAdvanceLevel.style.display = "none";
    }
  }

  function renderChipGroup(container, list, selectedArr, key) {
    container.innerHTML = "";
    list.forEach((label) => {
      const sel = selectedArr.includes(label);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tap-chip" + (sel ? " selected" : "");
      btn.textContent = (sel ? "✓ " : "") + label;
      btn.addEventListener("click", () => {
        state.reflection[key] = sel
          ? state.reflection[key].filter((x) => x !== label)
          : [...state.reflection[key], label];
        playKentongan(520, 0.06);
        saveState();
        renderStage3();
      });
      container.appendChild(btn);
    });
  }

  function renderStage3() {
    const scores = computeCampaignScores();
    const ending = getEndingInfo(scores);

    el.newsSummary.innerHTML = `
      <div class="news-kicker">🏁 AKHIR KAMPANYE LEVEL 1–10 • DESA SUMBERJATI</div>
      <h2 class="news-headline">${ending.badge}</h2>
      <p class="news-body">${ending.desc}</p>
    `;

    el.campaignEndingBox.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px; text-align:center;">
        <div style="background:var(--bg-surface); border:var(--border-ctrl); border-radius:10px; padding:10px;">
          <div style="font-size:0.75rem; color:var(--ink-muted); font-weight:700;"><svg class="ic ic-inline" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5c2.2.8 3.5 2.800 3.500 5.500"/></svg> Warga</div>
          <div style="font-size:1.35rem; font-weight:900; color:var(--sky);">${scores.trust}</div>
        </div>
        <div style="background:var(--bg-surface); border:var(--border-ctrl); border-radius:10px; padding:10px;">
          <div style="font-size:0.75rem; color:var(--ink-muted); font-weight:700;"><svg class="ic ic-inline" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7c1 2.500 5 2.500 6 0L5 7Zm14 0-3 7c1 2.500 5 2.500 6 0l-3-7Z"/></svg> Aturan</div>
          <div style="font-size:1.35rem; font-weight:900; color:var(--amber);">${scores.rule}</div>
        </div>
        <div style="background:var(--bg-surface); border:var(--border-ctrl); border-radius:10px; padding:10px;">
          <div style="font-size:0.75rem; color:var(--ink-muted); font-weight:700;"><svg class="ic ic-inline" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.500l2.500 11h10l2.500-8H6.500"/><circle cx="9" cy="19.500" r="1.300"/><circle cx="17" cy="19.500" r="1.300"/></svg> Ekonomi</div>
          <div style="font-size:1.35rem; font-weight:900; color:var(--green);">${scores.econ}</div>
        </div>
      </div>
    `;

    const logItems = state.history.slice().sort((a, b) => a.levelId - b.levelId);
    el.decisionLogBox.innerHTML = `
      <span class="section-label">Jejak Keputusan Kampanye (${logItems.length} / ${LEVELS.length} Level):</span>
      <div style="background:var(--bg-surface); border:var(--border-ctrl); border-radius:10px; padding:10px 12px; max-height:170px; overflow-y:auto; font-size:0.8rem;">
        ${logItems.length === 0 ? "<em>Belum ada keputusan tercatat.</em>" : logItems.map((h) => `
          <div style="padding:4px 0; border-bottom:1px solid var(--bg-track); display:flex; justify-content:space-between; gap:8px;">
            <span><strong>Lv ${h.levelId}:</strong> ${h.policyTitle} (Opsi ${h.policyId})</span>
            <span style="white-space:nowrap; color:var(--ink-muted);">W${h.deltas.trust >= 0 ? "+" : ""}${h.deltas.trust} A${h.deltas.rule >= 0 ? "+" : ""}${h.deltas.rule} E${h.deltas.econ >= 0 ? "+" : ""}${h.deltas.econ}</span>
          </div>
        `).join("")}
      </div>
    `;

    renderChipGroup(el.impactChips, IMPACT_TAGS, state.reflection.impacts || [], "impacts");
    renderChipGroup(el.valueChips, VALUE_TAGS, state.reflection.values || [], "values");

    el.studentName.value = state.reflection.name || "";
    el.studentClass.value = state.reflection.kelas || "";
    el.refNote.value = state.reflection.note || "";

    if (el.btnNextLevel) el.btnNextLevel.style.display = "none";
  }

  function updateView() {
    applyTheme();
    populateLevelSelect();
    el.stage1.style.display = state.stage === 1 ? "block" : "none";
    el.stage2.style.display = state.stage === 2 ? "block" : "none";
    el.stage3.style.display = state.stage === 3 ? "block" : "none";

    el.muteIcon.innerHTML = state.muted ? "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11 5 6 9H3v6h3l5 4V5Zm5 4.500 5 5m0-5-5 5\"/></svg>" : "<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11 5 6 9H3v6h3l5 4V5Zm4.500 4a4 4 0 0 1 0 6M18.500 6a8.500 8.500 0 0 1 0 12\"/></svg>";
    el.muteLabel.textContent = state.muted ? "Hening" : "Aktif";
    el.btnMute.setAttribute("aria-pressed", String(state.muted));

    if (state.stage === 1) renderStage1();
    if (state.stage === 2) renderStage2();
    if (state.stage === 3) renderStage3();
    updateSceneAndMeters();
  }

  function buildSummaryText() {
    const scores = computeCampaignScores();
    const ending = getEndingInfo(scores);
    const lines = state.history.slice().sort((a, b) => a.levelId - b.levelId)
      .map((h) => `  - Lv ${h.levelId} (${h.title}): Opsi ${h.policyId} (${h.policyTitle}) [W${h.deltas.trust >= 0 ? "+" : ""}${h.deltas.trust} | A${h.deltas.rule >= 0 ? "+" : ""}${h.deltas.rule} | E${h.deltas.econ >= 0 ? "+" : ""}${h.deltas.econ}]`);

    return [
      "==============================================",
      "PANCASILA: THE CONSEQUENCE (v7) — LAPORAN AKHIR KAMPANYE",
      "==============================================",
      `Nama / Kelompok : ${state.reflection.name || "-"}`,
      `Kelas           : ${state.reflection.kelas || "-"}`,
      `Status Akhir    : ${ending.badge}`,
      `Skor Akhir      : Warga ${scores.trust}/100 | Aturan ${scores.rule}/100 | Ekonomi ${scores.econ}/100`,
      `Pihak Terdampak : ${(state.reflection.impacts || []).join(", ") || "-"}`,
      `Nilai Pancasila : ${(state.reflection.values || []).join(", ") || "-"}`,
      "",
      "Jejak Keputusan (Level 1–10):",
      ...(lines.length ? lines : ["  - Belum ada keputusan tercatat"]),
      "",
      "Catatan Refleksi Akhir:",
      state.reflection.note || "-",
      "=============================================="
    ].join("\n");
  }

  function switchLevel(nextId) {
    state.levelId = nextId;
    state.stage = 1;
    state.activeChar = null;
    state.verified = [];
    state.quizFeedback = {};
    state.policyId = null;
    state.confirmedInLevel = false;
    saveState();
    updateView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  el.levelSelect.addEventListener("change", () => {
    const nextId = Number(el.levelSelect.value);
    switchLevel(nextId);
    showToast(`Beralih ke Level ${nextId}`);
  });

  el.btnTheme.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
    playKentongan(state.theme === "dark" ? 300 : 520, 0.06);
  });

  el.btnToStage2.addEventListener("click", () => {
    const lvl = getLevel();
    if (state.verified.length < lvl.characters.length) return;
    state.stage = 2;
    playKentongan(580, 0.1);
    saveState();
    updateView();
  });

  el.btnBackTo1.addEventListener("click", () => {
    state.stage = 1;
    saveState();
    updateView();
  });

  el.btnConfirmDecision.addEventListener("click", () => {
    if (!state.policyId) return;
    const lvl = getLevel();
    const policy = lvl.policies.find((p) => p.id === state.policyId);
    if (!policy) return;

    // Replace existing decision for this level in campaign history
    state.history = state.history.filter((h) => h.levelId !== lvl.id);
    state.history.push({
      levelId: lvl.id,
      title: lvl.title,
      policyId: policy.id,
      policyTitle: policy.title,
      deltas: { ...policy.deltas },
      headline: policy.headline
    });
    state.confirmedInLevel = true;
    state.scores = computeCampaignScores();
    playKentongan(660, 0.12);
    saveState();
    updateView();
    showToast(`Keputusan Level ${lvl.id} disimpan ke skor kampanye!`);
  });

  el.btnAdvanceLevel.addEventListener("click", () => {
    const lvl = getLevel();
    if (lvl.id >= LEVELS.length) {
      state.stage = 3;
      saveState();
      updateView();
      playKentongan(720, 0.14);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      switchLevel(lvl.id + 1);
      playKentongan(640, 0.12);
      showToast(`Masuk ke Level ${lvl.id + 1}!`);
    }
  });

  [["studentName", "name"], ["studentClass", "kelas"], ["refNote", "note"]].forEach(([id, key]) => {
    el[id].addEventListener("input", () => {
      state.reflection[key] = el[id].value;
      saveState();
    });
  });

  el.btnCopySummary.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(buildSummaryText());
      showToast("Laporan akhir disalin!");
      playKentongan(600, 0.08);
    } catch {
      showToast("Gunakan tombol Unduh (.txt).");
    }
  });

  el.btnDownloadSummary.addEventListener("click", () => {
    const blob = new Blob([buildSummaryText()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "laporan-akhir-pancasila-kampanye.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Laporan akhir diunduh.");
  });

  el.btnReset.addEventListener("click", () => {
    const keepTheme = state.theme;
    state = { ...structuredClone(DEFAULT_STATE), theme: keepTheme };
    saveState();
    updateView();
    showToast("Kampanye direset dari Level 1.");
  });

  el.btnMute.addEventListener("click", () => {
    state.muted = !state.muted;
    saveState();
    updateView();
    if (!state.muted) playKentongan(480, 0.08);
  });

  el.btnInfo.addEventListener("click", () => el.infoModal.classList.add("open"));
  el.btnCloseModal.addEventListener("click", () => el.infoModal.classList.remove("open"));
  el.infoModal.addEventListener("click", (e) => {
    if (e.target === el.infoModal) el.infoModal.classList.remove("open");
  });

  const sceneWrap = document.getElementById("sceneWrap");
  if (sceneWrap) {
    let isDown = false, startX = 0, scrollLeft = 0, moved = false;
    sceneWrap.addEventListener("pointerdown", (e) => {
      isDown = true; moved = false; startX = e.clientX; scrollLeft = sceneWrap.scrollLeft;
      sceneWrap.classList.add("dragging");
    });
    window.addEventListener("pointermove", (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      sceneWrap.scrollLeft = scrollLeft - dx;
    });
    window.addEventListener("pointerup", () => {
      isDown = false; sceneWrap.classList.remove("dragging");
    });
    sceneWrap.addEventListener("click", (e) => {
      if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; }
    }, true);
  }

  updateView();
})();
