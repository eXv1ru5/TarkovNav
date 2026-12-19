function fixWikiUrl(url) {
  if (!url || typeof url !== "string") return "";
  const dom = "fan" + "dom.com";
  if (url.includes(dom) && !url.includes("/wiki/")) {
    return "https" + ":" + "//escapefromtarkov." + dom + "/wiki/" + url.split(dom).pop().replace(/^\/+/, "");
  }
  return url.startsWith("http") ? url : "";
}

function formatGuideStructured(rawGuide) {
  if (!rawGuide) return "";
  const lines = rawGuide.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  let html = "";
  let listItems = [];

  const flushList = () => {
    if (!listItems.length) return;
    html += `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;margin:10px 0;">` +
      listItems.map(it => `<div style="background:#0b0e14;border:1px solid #1e293b;border-left:3px solid #38bdf8;padding:8px 12px;border-radius:6px;font-size:0.84rem;color:#e2e8f0;">🔧 ${it}</div>`).join("") +
      `</div>`;
    listItems = [];
  };

  for (const line of lines) {
    if (line.endsWith(":") && line.length < 60) {
      flushList();
      html += `<div style="margin-top:12px;margin-bottom:4px;font-weight:700;color:#38bdf8;font-size:0.9rem;">${line}</div>`;
    } else if (line.length < 75 && !line.endsWith(".")) {
      listItems.push(line);
    } else {
      flushList();
      html += `<p style="margin:6px 0;color:#cbd5e1;font-size:0.86rem;line-height:1.55;">${line}</p>`;
    }
  }
  flushList();
  return html;
}

function openQuestDossierModal(q) {
  if (!q) return;
  const isDe = state.lang === "de";
  let modal = document.getElementById("questDossierModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "questDossierModal";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(4,7,13,0.88);backdrop-filter:blur(4px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;";
    modal.onclick = (ev) => { if (ev.target === modal) modal.remove(); };
    document.body.appendChild(modal);
  }

  const first = q.objectives.at(0) || {};
  const imgs = [...new Set(q.objectives.flatMap(o => o.wikiImages || []))];
  const keys = [...new Map(q.objectives.flatMap(o => o.neededKeys || []).map(k => [k.id, k])).values()];
  const itemTotals = new Map();
  for (const o of q.objectives) {
    for (const it of o.requiredItems || []) {
      if (!it?.id) continue;
      const prev = itemTotals.get(it.id);
      itemTotals.set(it.id, { ...it, count: (prev?.count || 0) + (it.count || 1) });
    }
  }
  const items = [...itemTotals.values()];
  const buildParts = [...new Map(q.objectives.flatMap(o => o.buildParts || []).map(p => [p.name, p])).values()];
  const allUids = q.objectives.map(o => o._uid);

  const formatDossierObjText = (o) => {
    let rawDesc = tField(o, "description");
    const allReqs = [...(o.requiredItems || []), ...(o.handoverItems || [])];
    const names = allReqs.map(it => tField(it, "name")).filter(Boolean);
    if (allReqs.length && names.length) {
      const maxCnt = Math.max(...allReqs.map(it => Number(it.count) || 1));
      const low = rawDesc.toLowerCase();
      const hasSpecificItem = rawDesc.includes(":") || names.some(n => low.includes(n.toLowerCase()));
      if (/^(übergeb\w*|abgeb\w*|hand over|turn in|deliver|find\w*|besorg\w*|obtain|samml\w*|collect|hol\w*|retrieve)(?=\s|$)/i.test(rawDesc.trim()) && !hasSpecificItem) {
        const listTxt = allReqs.length > 1
          ? ((maxCnt > 1 ? maxCnt + "x " : "") + (isDe ? "(Auswahl: " : "(any of: ") + names.join(", ") + ")")
          : ((maxCnt > 1 ? maxCnt + "x " : "") + names[0]);
        rawDesc = rawDesc.replace(/[:.\s]+$/, "") + ": " + listTxt;
      } else if (maxCnt > 1 && !new RegExp("\\b" + maxCnt + "\\b").test(rawDesc)) {
        rawDesc = `<strong>${maxCnt}x</strong> ${rawDesc}`;
      }
    }
    const mOpt = rawDesc.match(/^(.+?)\s*(\(optional\)\.?)\s+(.+)$/i);
    if (mOpt) {
      return `${mOpt[1]}<div style="margin-top:3px;padding-left:14px;font-size:0.82rem;color:#94a3b8;">↳ <span style="color:#fbbf24;font-weight:600;">(Optional)</span> ${mOpt[3]}</div>`;
    }
    return rawDesc;
  };

  const isStoryDossier = String(q.taskId || "").startsWith("wiki_");
  const dedupedObjs = [];
  const seenDossierKeys = new Map();
  q.objectives.forEach((o, rawIdx) => {
    const itemSig = [...(o.requiredItems || []), ...(o.handoverItems || []), ...(o.neededKeys || [])].map(it => it?.id || "").filter(Boolean).sort().join(",");
    const dKey = (o._origMapKey || "") + "::" + (o.objectiveId || (o.description_en || o.description_de || "").trim().toLowerCase()) + "::" + itemSig + "::" + (o.floor || "") + (isStoryDossier ? "::" + rawIdx : "");
    if (!isStoryDossier && seenDossierKeys.has(dKey)) {
      const prev = seenDossierKeys.get(dKey);
      prev._allUids = [...new Set([...(prev._allUids || [prev._uid]), ...(o._allUids || [o._uid])])];
    } else {
      const copy = { ...o, _allUids: [...(o._allUids || [o._uid])] };
      seenDossierKeys.set(dKey, copy);
      dedupedObjs.push(copy);
    }
  });

  const hasBuildParts = dedupedObjs.some(o => (o.buildParts || []).length > 0);
  const objRows = dedupedObjs.map((o, idx) => {
    const done = typeof isObjDone === "function" ? isObjDone(state.currentMapKey, o, idx) : state.completedObjectives.has(o._uid);
    const fl = o.floor ? ` <span style="color:#94a3b8;font-size:0.78rem;">[${formatFloorName(o.floor)}]</span>` : "";
    const objIcons = hasBuildParts ? [] : [...new Map([...(o.requiredItems || []), ...(o.handoverItems || [])].filter(it => it && it.iconLink).map(it => [it.id || it.iconLink, it])).values()];
    const iconsHtml = objIcons.length
      ? `<div style="display:flex;align-items:center;gap:4px;flex-shrink:0;margin-left:auto;">` + objIcons.slice(0, 6).map(it => {
          const gridSrc = it.iconLink.replace("-icon.webp", "-grid-image.webp");
          const st = typeof getItemIconStyle === "function" ? getItemIconStyle(true) : "max-height:140px;max-width:220px;width:auto;height:auto;object-fit:contain;background:#090c11;border:1px solid #334155;border-radius:6px;padding:3px;";
          return `<img src="${gridSrc}" onerror="this.onerror=null;this.src='${it.iconLink}'" title="${tField(it, "name") || ""}" style="${st}" />`;
        }).join("") + `</div>`
      : "";
    return `<label style="display:flex;align-items:center;gap:10px;padding:9px 12px;background:#0b0e14;border:1px solid #1e293b;border-radius:8px;cursor:pointer;">
      <input type="checkbox" data-dossier-idx="${idx}" data-dossier-uid="${o._uid}" ${done ? "" : "checked"} style="accent-color:#38bdf8;width:16px;height:16px;" />
      <span style="flex:1;font-size:0.88rem;line-height:1.45;color:${done ? "#64748b;text-decoration:line-through" : "#f1f5f9"};"><strong>#${idx + 1}</strong> ${formatDossierObjText(o)}${fl}</span>
      ${iconsHtml}
    </label>`;
  }).join("");

  const buildHtml = buildParts.length ? `<div style="margin-top:16px;">
    <div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:#38bdf8;font-weight:700;margin-bottom:8px;">${isDe ? `🛠️ Einkaufsliste / Benötigte Waffenteile (${buildParts.length})` : `🛠️ Shopping List / Required Weapon Parts (${buildParts.length})`}</div>
    <div style="overflow-x:auto;border:1px solid #263042;border-radius:10px;background:#0b0e14;">
      <table style="width:100%;border-collapse:collapse;font-size:0.86rem;text-align:left;">
        <thead>
          <tr style="background:#151c28;color:#cbd5e1;border-bottom:1px solid #263042;">
            <th style="padding:10px 14px;width:130px;text-align:center;">Icon</th>
            <th style="padding:10px 14px;">${isDe ? "Attachment / Bauteil" : "Attachment / Part"}</th>
            <th style="padding:10px 14px;width:170px;">${isDe ? "Händler" : "Sold By"}</th>
            <th style="padding:10px 14px;width:170px;">${isDe ? "Händlerstufe" : "Loyalty Level"}</th>
          </tr>
        </thead>
        <tbody>` +
    buildParts.map(pt => `<tr style="border-bottom:1px solid #1e293b;">
      <td style="padding:8px 12px;text-align:center;background:#090c11;">
        ${pt.icon ? `<img src="${encodeURI(pt.icon)}" style="max-width:116px;max-height:76px;object-fit:contain;border-radius:4px;" />` : "🔧"}
      </td>
      <td style="padding:10px 14px;font-weight:600;color:#f1f5f9;">${pt.name}</td>
      <td style="padding:10px 14px;color:#cbd5e1;white-space:pre-line;line-height:1.55;">${pt.soldBy || "—"}</td>
      <td style="padding:10px 14px;color:#38bdf8;font-weight:600;white-space:pre-line;line-height:1.55;">${pt.loyalty || (isDe ? "In-Raid / Flohmarkt" : "In-Raid / Flea Market")}</td>
    </tr>`).join("") + `</tbody></table></div></div>` : "";
  const keyHtml = keys.length ? `<div style="margin-top:16px;"><div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:#facc15;font-weight:700;margin-bottom:6px;">${isDe ? "🔑 Benötigte Schlüssel" : "🔑 Required Keys"}</div><div style="display:flex;flex-wrap:wrap;gap:8px;">` +
    keys.map(k => `<div style="display:flex;align-items:center;gap:6px;background:#0b0e14;border:1px solid #334155;padding:6px 12px;border-radius:8px;font-size:0.84rem;">${k.iconLink ? `<img src="${k.iconLink}" style="width:24px;height:24px;">` : "🔑"}<span>${tField(k, "name") || k.id}</span></div>`).join("") + `</div></div>` : "";

  const itemHtml = items.length ? `<div style="margin-top:16px;"><div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:#38bdf8;font-weight:700;margin-bottom:6px;">${isDe ? "📦 Benötigte Items / Marker" : "📦 Required Items / Markers"}</div><div style="display:flex;flex-wrap:wrap;gap:8px;">` +
    items.map(it => `<div style="display:flex;align-items:center;gap:6px;background:#0b0e14;border:1px solid #334155;padding:6px 12px;border-radius:8px;font-size:0.84rem;">${it.iconLink ? `<img src="${it.iconLink}" style="width:24px;height:24px;">` : "📦"}<span>${it.count > 1 ? it.count + "x " : ""}${tField(it, "name") || it.id}</span></div>`).join("") + `</div></div>` : "";

  const reqs = first.requirements || [];
  const reqHtml = reqs.length ? `<div style="margin-top:16px;background:#0b0e14;border:1px solid #1e293b;border-radius:8px;padding:12px 14px;"><div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:#fbbf24;font-weight:700;margin-bottom:6px;">${isDe ? "⚠️ Voraussetzungen" : "⚠️ Requirements"}</div><div style="font-size:0.84rem;color:#cbd5e1;line-height:1.5;">${reqs.map(r => "• " + r).join("<br>")}</div></div>` : "";

  const rewards = first.rewards || [];
  const rwHtml = rewards.length ? `<div style="margin-top:16px;background:#0b0e14;border:1px solid #1e293b;border-radius:8px;padding:12px 14px;"><div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:#4ade80;font-weight:700;margin-bottom:6px;">${isDe ? "🎁 Belohnungen" : "🎁 Rewards"}</div><div style="font-size:0.84rem;color:#bbf7d0;line-height:1.5;">${rewards.map(r => "• " + r).join("<br>")}</div></div>` : "";

  const guideTxt = tField(first, "wikiGuide");
  const guideHtml = guideTxt ? `<div style="margin-top:16px;background:#0f172a;border:1px solid #1e293b;border-radius:8px;padding:14px 16px;"><div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:#38bdf8;font-weight:700;margin-bottom:6px;">${isDe ? "📖 Guide & Spezifikationen" : "📖 Guide & Specifications"}</div>${formatGuideStructured(guideTxt)}</div>` : "";

  const wikiSections = first.wikiSections || [];
  let flatSlides = [];
  let galleryHtml = "";

  if (wikiSections.length) {
    galleryHtml = `<div style="margin-top:18px;"><div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:#f472b6;font-weight:700;margin-bottom:10px;">${isDe ? "📸 Spot-Bilder nach Ort & Abschnitt" : "📸 Spot Images by Location & Section"}</div>` +
      wikiSections.map(sec => {
        const cards = sec.images.map(item => {
          const capTxt = tField(item, "caption") || item.caption || "";
          const slideIdx = flatSlides.length;
          flatSlides.push({ src: item.src, caption: capTxt ? `${sec.section}: ${capTxt}` : sec.section });
          return `<div style="background:#0b0e14;border:1px solid #1e293b;border-radius:8px;overflow:hidden;display:flex;flex-direction:column;">
            <img data-dossier-img="${slideIdx}" src="${encodeURI(item.src)}" style="width:100%;height:145px;object-fit:cover;cursor:pointer;" />
            ${capTxt ? `<div style="padding:7px 10px;font-size:0.78rem;color:#cbd5e1;line-height:1.35;">${capTxt}</div>` : ""}
          </div>`;
        }).join("");
        return `<div style="margin-bottom:14px;background:#0f172a;border:1px solid #1e293b;border-radius:10px;padding:12px 14px;">
          <div style="font-size:0.9rem;font-weight:700;color:#38bdf8;margin-bottom:8px;">📍 ${sec.section}</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;">${cards}</div>
        </div>`;
      }).join("") + `</div>`;
  } else if (imgs.length) {
    flatSlides = imgs.map(s => ({ src: s, caption: q.name }));
    galleryHtml = `<div style="margin-top:16px;"><div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:#f472b6;font-weight:700;margin-bottom:8px;">${isDe ? `📸 Spot- & Wiki-Bilder (${imgs.length})` : `📸 Spot & Wiki Images (${imgs.length})`}</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;">` +
      imgs.map((src, i) => `<img data-dossier-img="${i}" src="${encodeURI(src)}" style="width:100%;height:130px;object-fit:cover;border-radius:8px;border:1px solid #334155;cursor:pointer;" />`).join("") + `</div></div>`;
  }

  const wikiUrl = fixWikiUrl(first.wikiLink);
  const wikiBtn = wikiUrl ? `<a href="${wikiUrl}" target="_blank" rel="noopener" style="background:#1e293b;border:1px solid #334155;color:#38bdf8;text-decoration:none;padding:6px 12px;border-radius:8px;font-size:0.82rem;font-weight:600;">${isDe ? "🔗 Fandom Wiki öffnen" : "🔗 Open Fandom Wiki"}</a>` : "";

  modal.innerHTML = `<div style="background:#111827;border:1px solid #334155;border-radius:14px;width:94vw;max-width:1440px;height:90vh;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,0.8);">
    <div style="padding:16px 22px;border-bottom:1px solid #1e293b;display:flex;justify-content:space-between;align-items:center;gap:12px;">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
          <span style="background:#0f172a;color:#38bdf8;border:1px solid #1e293b;padding:2px 10px;border-radius:99px;font-size:0.78rem;font-weight:700;">${q.traderName}</span>
          ${q.kappa ? `<span style="background:#422006;color:#facc15;padding:2px 10px;border-radius:99px;font-size:0.75rem;font-weight:700;">KAPPA</span>` : ""}
        </div>
        <h2 style="margin:0;color:#f8fafc;font-size:1.3rem;">${q.name}</h2>
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        ${wikiBtn}
        <button id="closeDossierBtn" style="background:#1e293b;border:1px solid #334155;color:#e2e8f0;width:36px;height:36px;border-radius:8px;font-size:1.15rem;cursor:pointer;">✕</button>
      </div>
    </div>
    <div style="padding:20px 24px;overflow-y:auto;flex:1;">
      <div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:#94a3b8;font-weight:700;margin-bottom:8px;">${isDe ? "🎯 Teilziele (klicken zum Abhaken)" : "🎯 Objectives (click to toggle)"}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:8px;">${objRows}</div>
      ${keyHtml}${buildHtml}${itemHtml}${guideHtml}<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:14px;">${reqHtml}${rwHtml}</div>${galleryHtml}
    </div>
  </div>`;

  modal.querySelector("#closeDossierBtn").onclick = () => modal.remove();
  modal.querySelectorAll("input[data-dossier-uid]").forEach(chk => {
    chk.onchange = () => {
      const targetO = dedupedObjs[Number(chk.dataset.dossierIdx)];
      toggleSingleObjective(q.taskId, chk.dataset.dossierUid, allUids, targetO?._allUids, targetO, state.currentMapKey);
      openQuestDossierModal(q);
    };
  });
  modal.querySelectorAll("img[data-dossier-img]").forEach(im => {
    im.onclick = (ev) => {
      ev.stopPropagation();
      const lb = document.getElementById("imageLightbox");
      if (lb) lb.style.setProperty("z-index", "99999", "important");
      openImageLightbox(q.name, flatSlides, Number(im.dataset.dossierImg || 0));
    };
  });
}