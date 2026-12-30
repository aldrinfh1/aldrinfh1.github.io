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
    if (ch.kind === "document") return "assets/items/document.png";
    if (ch.kind === "object") return "assets/items/object.png";
    const hat = ch.hat || "none";
    return `assets/chars/${hat}.png`;
  }

  function drawEntitySVG(ch, x, isDone, isActive) {
    const badgeFill = isDone ? "#4ADE80" : "#F59E0B";
    const badgeTxt = isDone ? "✓" : "!";
    const bobCls = isDone ? "" : "alert-bob";
    const activeCls = isActive ? "active-entity" : "";
    const assetHref = getAssetPath(ch);

    return `
      <g class="hotspot ${activeCls}" data-char="${ch.id}" tabindex="0" role="button" aria-label="${ch.shortName}">
        <rect x="${x - 34}" y="114" width="68" height="68" rx="12" fill="var(--bg-card)" stroke="#1E293B" stroke-width="2.5" />
        <image href="${assetHref}" x="${x - 30}" y="118" width="60" height="60" preserveAspectRatio="xMidYMid slice" />
        <text x="${x}" y="194" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--ink)" stroke="none">${ch.shortName}</text>
        <g class="${bobCls}" id="badge-${ch.id}">
          <circle cx="${x + 24}" cy="118" r="10" fill="${badgeFill}" stroke="#1E293B" stroke-width="2" />
          <text x="${x + 24}" y="122" text-anchor="middle" font-size="11" font-weight="900" fill="#1E293B">${badgeTxt}</text>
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

  return { renderBackdrop, renderCharacters, renderOutcome, getAssetPath };
})();
