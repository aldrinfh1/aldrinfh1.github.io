window.SceneRenderer = (function () {
  const PRESETS = {
    balai_rw: `
      <g stroke="#1E293B" stroke-width="2.5">
        <rect x="90" y="102" width="190" height="72" fill="var(--wall-fill)" />
        <polygon points="72,104 185,42 298,104" fill="var(--roof-fill)" />
        <rect x="164" y="130" width="42" height="44" fill="#F59E0B" />
        <rect x="112" y="79" width="146" height="19" rx="4" fill="var(--bg-card)" />
        <text id="sceneLocationText" x="185" y="92" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--ink)" stroke="none">BALAI WARGA</text>
      </g>
    `,
    irigasi: `
      <rect x="0" y="136" width="960" height="84" fill="#4ADE80" opacity="0.26" />
      <g stroke="#1E293B" stroke-width="2.5">
        <rect x="70" y="104" width="200" height="72" rx="6" fill="var(--bg-card)" />
        <rect x="95" y="78" width="150" height="20" rx="4" fill="var(--bg-card)" />
        <text id="sceneLocationText" x="170" y="92" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--ink)" stroke="none">PINTU AIR</text>
      </g>
      <rect x="290" y="168" width="580" height="22" rx="4" fill="#0284C7" opacity="0.72" />
    `,
    sekolah: `
      <g stroke="#1E293B" stroke-width="2.5">
        <rect x="70" y="74" width="230" height="100" rx="6" fill="var(--wall-fill)" />
        <rect x="60" y="64" width="250" height="14" rx="4" fill="#0284C7" />
        <text id="sceneLocationText" x="185" y="155" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--ink)" stroke="none">KOMITE SEKOLAH</text>
      </g>
    `,
    digital_forum: `
      <g stroke="#1E293B" stroke-width="2.5">
        <rect x="70" y="68" width="230" height="108" rx="10" fill="#0F172A" />
        <rect x="84" y="82" width="202" height="80" rx="6" fill="#1E293B" />
        <text id="sceneLocationText" x="185" y="156" text-anchor="middle" font-size="8.5" font-weight="800" fill="#94A3B8" stroke="none">RUANG DIGITAL</text>
      </g>
    `,
    taman_kota: `
      <g stroke="#1E293B" stroke-width="2.5">
        <circle cx="127" cy="108" r="36" fill="#22C55E" />
        <rect x="186" y="148" width="88" height="12" rx="4" fill="#D97706" />
        <text id="sceneLocationText" x="160" y="73" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--ink)" stroke="none">ALUN-ALUN</text>
      </g>
    `,
    tps_pasar: `
      <g stroke="#1E293B" stroke-width="2.5">
        <rect x="75" y="96" width="205" height="78" fill="var(--wall-fill)" />
        <polygon points="65,96 177,52 290,96" fill="#0F766E" />
        <text id="sceneLocationText" x="177" y="87" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--ink)" stroke="none">TPS 3R</text>
      </g>
    `
  };

  function getAssetPath(ch) {
    if (ch.asset) return ch.asset;
    if (ch.kind === "document" || ch.kind === "object") {
      const slug = String(ch.shortName).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
      return `assets/items/${slug}.png`;
    }
    const hat = ch.hat || "none";
    return `assets/chars/${hat}.png`;
  }

  function getSpritePath(ch) {
    if (ch.sprite) return ch.sprite;
    if (ch.kind === "document" || ch.kind === "object") return getAssetPath(ch);
    return `assets/chars/${ch.hat || "none"}_body.png`;
  }

  let pendingWave = null;
  function wave(id) { pendingWave = id; }

  // Lengan dipisah dari sprite (klip), lalu diangkat dan digoyangkan dari bahu
  function wavingFigure(ch, x, href) {
    const W = ch.hat === "hijab" ? 112 : 109;
    const arm = `81,101 ${W},101 ${W},224 75,224 75,170 81,166`;
    return `<svg x="${x - W * 0.21}" y="60" width="${W * 0.42}" height="126" viewBox="0 0 ${W} 300" overflow="visible">
      <clipPath id="clipArm"><polygon points="${arm}" /></clipPath>
      <clipPath id="clipBody"><path clip-rule="evenodd" d="M0 0H${W}V300H0Z M${arm.replace(/ /g, " L")}Z" /></clipPath>
      <image href="${href}" width="${W}" height="300" clip-path="url(#clipBody)" />
      <g class="wave-arm"><image href="${href}" width="${W}" height="300" clip-path="url(#clipArm)" /></g>
    </svg>`;
  }

  function drawEntitySVG(ch, x, isDone, isActive) {
    const badgeFill = isDone ? "#4ADE80" : "#F59E0B";
    const badgeTxt = isDone ? "✓" : "!";
    const bobCls = isDone ? "" : "alert-bob";
    const activeCls = isActive ? "active-entity" : "";
    const assetHref = getAssetPath(ch);

    const isPerson = ch.kind !== "document" && ch.kind !== "object";
    const spriteHref = getSpritePath(ch);
    const waving = isPerson && pendingWave === ch.id;
    const figure = waving ? wavingFigure(ch, x, spriteHref) : isPerson
      ? `<image href="${spriteHref}" x="${x - 42}" y="60" width="84" height="126" preserveAspectRatio="xMidYMax meet" />`
      : `<image href="${spriteHref}" x="${x - 28}" y="130" width="56" height="56" preserveAspectRatio="xMidYMid meet" />`;
    const badgeY = isPerson ? 72 : 132;

    return `
      <g class="hotspot ${activeCls}" data-char="${ch.id}" tabindex="0" role="button" aria-label="${ch.shortName}">
        <rect x="${x - 40}" y="58" width="80" height="150" fill="transparent" />
        <ellipse cx="${x}" cy="187" rx="26" ry="5" fill="#1E293B" opacity="0.22" />
        ${figure}
        <text x="${x + (x > 600 ? -1 : 1) * (isPerson ? 24 : 30)}" y="${isPerson ? 130 : 162}" text-anchor="${x > 600 ? "end" : "start"}" font-size="10" font-weight="800" fill="#1E293B" stroke="#FFFFFF" stroke-width="3" paint-order="stroke">${ch.shortName}</text>
        <g class="${bobCls}" id="badge-${ch.id}">
          <circle cx="${x + 30}" cy="${badgeY}" r="10" fill="${badgeFill}" stroke="#1E293B" stroke-width="2" />
          <text x="${x + 30}" y="${badgeY + 4}" text-anchor="middle" font-size="11" font-weight="900" fill="#1E293B">${badgeTxt}</text>
        </g>
      </g>
    `;
  }

  function renderBackdrop(layerEl, sceneType, locationText) {
    if (!layerEl) return;
    const type = sceneType || "balai_rw";
    const fallback = PRESETS[type] || PRESETS.balai_rw;
    const bgHref = `assets/bg/${type}.png`;
    layerEl.innerHTML = `
      <g id="bgFallback">${fallback}</g>
      <image href="${bgHref}" x="0" y="0" width="960" height="220" preserveAspectRatio="xMidYMid slice"
        onerror="this.style.display='none'" />
    `;
  }

  function renderCharacters(layerEl, characters, verifiedIds, activeId) {
    if (!layerEl) return;
    const count = characters.length || 1;
    const startX = 350;
    const endX = 870;
    const step = count === 1 ? 0 : (endX - startX) / (count - 1);

    layerEl.innerHTML = characters.map((ch, idx) => {
      const x = ch.x || Math.round(startX + step * idx);
      const isDone = verifiedIds.includes(ch.id);
      const isActive = activeId === ch.id;
      return drawEntitySVG(ch, x, isDone, isActive);
    }).join("");
    pendingWave = null;
  }

  function renderOutcome(layerEl, policy) {
    if (!layerEl) return;
    if (!policy) { layerEl.innerHTML = ""; return; }
    const isGood = (policy.deltas.trust + policy.deltas.rule + policy.deltas.econ) >= 20;
    const bg = isGood ? "#DCFCE7" : "#FEE2E2";
    const fg = isGood ? "#166534" : "#991B1B";
    layerEl.innerHTML = `
      <g stroke="#1E293B" stroke-width="2">
        <rect x="405" y="42" width="210" height="30" rx="8" fill="${bg}" />
        <text x="510" y="61" text-anchor="middle" font-size="10.5" font-weight="800" fill="${fg}" stroke="none">${policy.icon} ${policy.title.toUpperCase()}</text>
      </g>
    `;
  }

  return { wave, renderBackdrop, renderCharacters, renderOutcome, getAssetPath, getSpritePath };
})();
