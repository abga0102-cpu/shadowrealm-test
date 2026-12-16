let runeQuotePendingGO130=null;
function showRuneFinishGO130(id){
 const target=rubyFinishTargetGO151(id),now=Date.now(),ruby=rubyFinishQuoteGO151(S,target,now);
 if(!ruby){toast("Aucune action active");return;}
 const view=runeViewGO130(S),api=window.ShadowreachRuneEconomyGO129,q=view&&api.quote(view,target,now);
 runeQuotePendingGO130={target,end:ruby.end,ruby,plans:{}};
 let rows="";
 function row(key,label,payment,excess,affordable){
  runeQuotePendingGO130.plans[key]=payment;
  return '<div class="mt6">'+btn(label+" · surplus "+excess,{small:true,cls:"purple",act:"runePayGO130",arg:key,dis:!affordable})+'</div>';
 }
 if(q){
  if(q.best)rows+=row("best","Mélange conseillé : "+api.RUNES.filter(r=>q.best.payment[r.id]).map(r=>r.label+" × "+q.best.payment[r.id]).join(" + "),q.best.payment,q.best.excess,true);
  for(const c of q.choices)rows+=row(c.id,api.RUNES.find(r=>r.id===c.id).label+" × "+c.quantity,{[c.id]:c.quantity},c.excess,c.affordable);
 }
 openModal('<div class="modalT">TERMINER IMMÉDIATEMENT</div><p>Solde : '+fmt(S.gems)+' rubis · coût : '+ruby.cost+' rubis. 1 rubis par heure restante entamée (barème provisoire).</p>'+btn(ic("gem",14)+" Confirmer · "+ruby.cost+" rubis",{cls:"purple",act:"rubyFinishPayGO151",dis:!ruby.affordable})+(ruby.affordable?'':'<p class="mute tiny">Rubis insuffisants.</p>')+(q?'<details class="mt8"><summary>Utiliser mes runes existantes</summary><div>'+runeStockHTMLGO130()+'</div>'+rows+'</details>':'')+'<p class="mute tiny">Attendre reste gratuit. Récupère ensuite le résultat sans autre coût.</p>',"Fin immédiate");
}

// GLOBAL_BUGFIX_V41
/* ---------------------------- tree node types -----------------------------
   The reference sheet groups nodes by PURPOSE rather than by section, and
   colours both the node ring and the connecting path by that type. Every
   effect in the tree maps onto one of these.
   -------------------------------------------------------------------------- */
const TREE_TYPES = {
  COMBAT:      { label: "Combat",      c: "#E5484D", icon: "sword",   desc: "Augmente ta puissance offensive." },
  SURVIE:      { label: "Survie",      c: "#3FB950", icon: "heart",   desc: "Prolonge ton autonomie de récolte." },
  VITESSE:     { label: "Vitesse",     c: "#4A90D9", icon: "haste",   desc: "Réduit les temps d'attente." },
  RESSOURCES:  { label: "Ressources",  c: "#B15CF6", icon: "gold", desc: "Améliore tes gains et ton économie." },
  FAMILIERS:   { label: "Familiers",   c: "#F5C542", icon: "crown",   desc: "Renforce tes familiers et l'éclosion." },
  COMPETENCES: { label: "Compétences", c: "#3FE0C0", icon: "sparkle", desc: "Renforce tes compétences." },
  SPECIAL:     { label: "Nœuds spéciaux", c: "#FFD65E", icon: "key",  desc: "Gros bonus uniques et structurants." },
};
const TREE_TYPE_ORDER = ["COMBAT", "SURVIE", "VITESSE", "RESSOURCES", "FAMILIERS", "COMPETENCES", "SPECIAL"];
/* One entry per family in the official list, so a node never falls back to a
   default category and the colours on the graph mean something. */
const EFFECT_TYPE = {
  // the eight equipment bonuses split the way section 14 splits them
  eq_arme: "COMBAT", eq_gants: "COMBAT", eq_collier: "COMBAT", eq_anneau: "COMBAT",
  eq_casque: "SURVIE", eq_armure: "SURVIE", eq_bottes: "SURVIE", eq_ceinture: "SURVIE",
  passDmg: "COMBAT", skillDmg: "COMPETENCES", skillFree: "COMPETENCES",
  skillCost: "COMPETENCES", passHp: "SURVIE",
  petDmg: "FAMILIERS", petHp: "FAMILIERS", eggFree: "FAMILIERS", eggSlot: "FAMILIERS",
  hatch_COMMUN: "FAMILIERS", hatch_PEU_COMMUN: "FAMILIERS", hatch_RARE: "FAMILIERS", hatch_EPIQUE: "FAMILIERS",
  hatch_MYTHIQUE: "FAMILIERS", hatch_ANCESTRAL: "FAMILIERS", hatch_LEGENDAIRE: "FAMILIERS", hatch_DIVIN: "FAMILIERS",
  forgeTime: "VITESSE", research: "VITESSE", afkTime: "VITESSE",
  forgeCost: "RESSOURCES", forgeFree: "RESSOURCES", techCost: "RESSOURCES",
  goldAll: "RESSOURCES", afkGold: "RESSOURCES", afkMinerai: "RESSOURCES",
  afkEssence: "RESSOURCES", afkEclat: "RESSOURCES", afkGain: "RESSOURCES", peRaid: "RESSOURCES",
  forgeMult: "SPECIAL", raidKey: "SPECIAL",
};
function nodeType(node) { return TREE_TYPES[EFFECT_TYPE[node.effect] || "RESSOURCES"]; }
function isSpecialNode(node) { return !!node.special; }

function hexPath(cx, cy, r) {
  const k = r * 0.866;
  return "M" + cx + " " + (cy - r) + "L" + (cx + k) + " " + (cy - r / 2) + "L" + (cx + k) + " " + (cy + r / 2) +
    "L" + cx + " " + (cy + r) + "L" + (cx - k) + " " + (cy + r / 2) + "L" + (cx - k) + " " + (cy - r / 2) + "Z";
}
/* node state: maxed | busy | part(Open) | open | wait | lock */
function treeState(s, n, active) {
  const lv = treeLv(s, n.id);
  if (active === n.id) return "busy";
  if (lv >= n.max) return "maxed";
  if (!treeReqOk(s, n)) return "lock";
  const affordable = !active && treeAfford(s, n);
  if (lv > 0) return affordable ? "partOpen" : "part";
  return affordable ? "open" : "wait";
}
/* The node art is greyscale with binary alpha: the metal's relief lives in the
   GREY, not the alpha, so masking it would flatten it. Instead each piece is
   multiplied by its colour -- feColorMatrix pulls luminance out of the red
   channel and scales it into RGB, which keeps the shading and the highlights.
   Filters are shared by colour, so the whole tree needs about a dozen. */
const TREE_TINT_GAIN = 1.85;          // mean luminance is ~0.43; this lands it near 0.8
function treeTint(col, reg) {
  const id = "tt" + col.replace("#", "");
  if (!reg[id]) {
    const c = (i) => (parseInt(col.slice(1 + i * 2, 3 + i * 2), 16) / 255 * TREE_TINT_GAIN).toFixed(4);
    reg[id] = '<filter id="' + id + '" x="-30%" y="-30%" width="160%" height="160%" ' +
      'color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' +
      c(0) + ' 0 0 0 0  ' + c(1) + ' 0 0 0 0  ' + c(2) + ' 0 0 0 0  0 0 0 1 0"/></filter>';
  }
  return id;
}
function treePiece(key, cx, cy, size, col, reg, extra) {
  return '<image href="' + ASSETS["tree_" + key] + '" x="' + (cx - size / 2).toFixed(1) +
    '" y="' + (cy - size / 2).toFixed(1) + '" width="' + size.toFixed(1) + '" height="' + size.toFixed(1) +
    '" filter="url(#' + treeTint(col, reg) + ')" preserveAspectRatio="xMidYMid meet"' +
    (extra || "") + "/>";
}

/* The four paliers, drawn as bands behind the nodes so the depth is readable
   at a glance, and the links that cross between them drawn differently so the
   routes from one palier to the next are the thing you notice first. */
const PALIER_BAND = [
  { label: "PROFONDEUR I",   c: "#3FA7FF" },
  { label: "PROFONDEUR II",  c: "#57E07A" },
  { label: "PROFONDEUR III", c: "#B15CF6" },
  { label: "PROFONDEUR IV",  c: "#E8B44A" },
];
function treeGraph(active, remain) {
  const R = 19, W = 400;
  const maxRow = TREE_NODES.reduce((m, n) => Math.max(m, n.row), 0);
  const H = TREE_ROW_Y(maxRow) + R + 46;

  let links = "", nodes = "", defs = "", beads = "", bands = "";
  const filters = {};

  // ---- one band per palier, with its name down the side ----
  for (let p = 1; p <= 4; p++) {
    const rows = TREE_NODES.filter((n) => n.tier === p).map((n) => n.row);
    if (!rows.length) continue;
    const y0 = TREE_ROW_Y(Math.min.apply(null, rows)) - R - 16;
    const y1 = TREE_ROW_Y(Math.max.apply(null, rows)) + R + 16;
    const b = PALIER_BAND[p - 1];
    bands += '<rect x="6" y="' + y0 + '" width="' + (W - 12) + '" height="' + (y1 - y0) +
      '" rx="16" fill="' + b.c + '" opacity="0.055"/>' +
      '<rect x="6" y="' + y0 + '" width="' + (W - 12) + '" height="' + (y1 - y0) +
      '" rx="16" fill="none" stroke="' + b.c + '" stroke-width="1" opacity="0.30"/>' +
      '<text x="16" y="' + (y0 + 15) + '" fill="' + b.c + '" opacity="0.85" font-size="10"' +
      ' font-weight="800" letter-spacing="1.4">' + b.label + " · 30 NŒUDS</text>";
  }

  // ---- paths take the colour of the node they lead to (reference sheet) ----
  TREE_NODES.forEach((n) => {
    const ty = nodeType(n);
    n.req.forEach((rq) => {
      const q = TREE_BY_ID[rq];
      if (!q) return;
      const lit = treeLv(S, rq) >= 1;          // prerequisite satisfied
      const done = treeLv(S, n.id) >= 1;       // this branch already taken
      const rq2 = isSpecialNode(n) ? R + 6 : R;
      const bow = Math.min(46, 26 + Math.abs(n.x - q.x) * 0.28);
      // a link that changes palier IS the passage: draw it as a road, not a twig
      const cross = q.tier !== n.tier;
      const pc = cross ? PALIER_BAND[n.tier - 1].c : ty.c;
      const d = "M" + q.x + " " + (q.y + R) + "C" + q.x + " " + (q.y + R + bow) +
        " " + n.x + " " + (n.y - rq2 - bow) + " " + n.x + " " + (n.y - rq2);
      if (cross) {
        links += '<path d="' + d + '" fill="none" stroke="' + pc +
          '" stroke-width="9" stroke-linecap="round" opacity="' + (done || lit ? 0.22 : 0.10) + '"/>';
      }
      links += '<path d="' + d + '" fill="none" stroke="' +
        (done || lit ? pc : cross ? "#3A4E74" : "#26344F") + '" stroke-width="' +
        (cross ? (done ? 4.2 : lit ? 3.4 : 2.6) : (done ? 3 : lit ? 2.2 : 1.6)) +
        '" stroke-linecap="round"' + (cross && !done && !lit ? ' stroke-dasharray="7 6"' : "") +
        ' opacity="' + (done ? 0.95 : lit ? 0.7 : cross ? 0.5 : 0.35) + '"/>';
      if (done || lit) {
        beads += treePiece("bead", (q.x + n.x) / 2, ((q.y + R) + (n.y - rq2)) / 2,
          done ? 11 : 8, done ? ty.c : "#54709E", filters);
      }
      if (done) {  // travelled paths get a soft glow
        links += '<path d="M' + q.x + " " + (q.y + R) + "C" + q.x + " " + (q.y + R + bow) +
          " " + n.x + " " + (n.y - rq2 - bow) + " " + n.x + " " + (n.y - rq2) +
          '" fill="none" stroke="' + ty.c + '" stroke-width="7" stroke-linecap="round" opacity="0.13"/>';
      }
    });
  });

  TREE_NODES.forEach((n) => {
    const st = treeState(S, n, active);
    const lv = treeLv(S, n.id);
    const ty = nodeType(n);
    const special = isSpecialNode(n);
    const r = special ? R + 6 : R;
    const locked = st === "lock";
    const clickable = st === "open" || st === "partOpen";

    // ring colour reports STATE, fill reports TYPE
    const ring = locked ? "#2E4269"
      : st === "maxed" ? "#3FB950"
      : st === "busy" ? "#E8B44A"
      : (st === "part" || st === "partOpen") ? "#7FD4FF"
      : clickable ? ty.c : "#4A6494";
    const op = locked ? 0.5 : st === "wait" ? 0.82 : 1;
    const glow = !locked && (st === "maxed" || st === "busy" || clickable);

    /* The reference sheet puts the bonus on the node itself, not its price, so
       you can read the tree without opening anything. The PE cost lives in the
       detail panel, which section 27 requires it to show regardless. */
    let sub;
    if (st === "busy") sub = fmtTime(remain);
    else if (st === "maxed") sub = "MAX";
    else if (special) sub = "0/1";
    else sub = treeEffectValue(n, n.max);
    const subCol = st === "maxed" ? "#84E891" : st === "busy" ? "#FBDD8C"
      : locked ? "#6A7B9C" : "#FBDD8C";

    // plate carries the CATEGORY colour, ring carries the STATE colour
    const plateCol = locked ? "#33415E" : shade(ty.c, st === "maxed" ? -26 : -20);
    const shape =
      treePiece(special ? "plate_oct" : "plate", n.x, n.y, r * 2, plateCol, filters) +
      treePiece(special ? "ring_oct" : (st === "maxed" ? "ring_max" : "ring"),
        n.x, n.y, r * 2 * (st === "maxed" && !special ? 1.34 : 1.06), ring, filters);
    const halo = treePiece("glow", n.x, n.y, (r + 13) * 2, ring, filters, ' opacity="0.5"');

    // every node opens its detail popup, locked ones included
    nodes += '<g data-act="treeNode" data-arg="' + n.id + '" style="cursor:pointer" opacity="' + op + '">' +
      (glow ? halo : "") + shape +
      // locked nodes show a padlock instead of their own glyph
      '<g transform="translate(' + (n.x - 9.5) + " " + (n.y - 10.5) + ') scale(0.79)">' +
        (locked ? "" : (ICO[n.icon] || "")) + "</g>" +
      (locked ? treePiece("lock", n.x, n.y, r * 1.15, "#8FA4CC", filters) : "") +
      // level pill
      '<rect x="' + (n.x + 1) + '" y="' + (n.y + r - 9) + '" width="27" height="13" rx="6.5" ' +
        'fill="#050A12" stroke="' + ring + '" stroke-width="1" opacity="0.96"/>' +
      '<text x="' + (n.x + 14.5) + '" y="' + (n.y + r + 0.6) + '" text-anchor="middle" font-size="8.5" ' +
        'font-weight="900" font-family="Segoe UI,Roboto,sans-serif" fill="' +
        (lv >= n.max ? "#84E891" : lv > 0 ? "#BFE6FF" : "#8496B8") + '">' + lv + "/" + n.max + "</text>" +
      '<text x="' + n.x + '" y="' + (n.y + r + 18) + '" text-anchor="middle" font-size="8.5" font-weight="800" ' +
        'font-family="Segoe UI,Roboto,sans-serif" fill="#EDF1FA">' + esc(n.short) + "</text>" +
      '<text x="' + n.x + '" y="' + (n.y + r + 28) + '" text-anchor="middle" font-size="7.5" font-weight="700" ' +
        'font-family="Segoe UI,Roboto,sans-serif" fill="' + subCol + '">' + esc(sub) + "</text>" +
      "</g>";
  });

  /* The old layout gave each lane a theme -- FORGE, ECLOSION, COMPET.,
     UTILITAIRE -- and printed it as a banner at the top. Sections 16 and 17 ask
     for the opposite: families deliberately scattered across the width, so a
     lane means nothing now and a heading claiming otherwise would be a lie. The
     palier bands carry the structure instead. */
  const caps = "";

  return '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" style="display:block">' +
    bands +
    "<defs>" + defs + Object.keys(filters).map((k) => filters[k]).join("") + "</defs>" +
    caps + links + beads + nodes + "</svg>";
}
/* ---------------- RETIRED REBIRTH COMPAT ----------------
   Old routes resolve to Ascension; no Rebirth UI/economy is kept in core. */
function scrRebirth() { return scrAscension(); }

/* ---------------- ASCENSION ---------------- */
function scrAscension() {
  const running = combat && combat.trial;
  if (running) {
    return topbar("Épreuve d'Ascension") + '<div id="arenaSlot"></div>' + combatBarHTML() +
      '<div class="pad mt6"><div class="card frame center">' +
      '<div class="row gap8" style="justify-content:center">' + ic("crown", 22) +
      '<span class="bb gt" style="font-size:14px;letter-spacing:1.2px">LE GARDIEN DE L\'ASCENSION</span></div>' +
      '<div class="mute small mt6">Bats-le pour ascensionner.</div></div></div>';
  }
  const done = S.ascension >= 3;
  const plan = heroAscensionPlanGO121(S);
  const gems = done ? 0 : ASCENSION_GEMS[S.ascension];
  return topbar("Ascension", '<span class="pill" style="color:#FF9BC1;border-color:#FF4D8D">' + ic("star", 11) + "Palier " + S.ascension + "/3</span>") +
    '<div class="pad mt6">' +
      '<div class="card frame center">' + ic("star", 42) +
        '<div class="bb gt mt6" style="font-size:17px;letter-spacing:1.4px">' +
        (done ? "ASCENSION MAXIMALE" : ASCENSION_NAMES[S.ascension].toUpperCase()) + "</div>" +
        (done ? '<div class="dim small mt6">Tu as atteint le palier maximum d\'Ascension.</div>'
        : !heroAscensionReadyGO121(S) ? '<div class="dim small mt6">Vaincs le boss de campagne de l’étage '+fmtInt(plan.floor)+' pour débloquer cette épreuve.</div><div class="mt8">'+meter(100*Math.min(plan.floor,heroCampaignFloorGO120(S))/plan.floor,C.gold,fmtInt(Math.min(plan.floor,heroCampaignFloorGO120(S)))+' / '+fmtInt(plan.floor))+'</div>'
        : '<div class="dim small mt6" style="line-height:1.55">Bats le Gardien, puis ascensionne :<br>' +
            "· aucun reset de niveau ni d’équipement<br>· +<b>" + gems + "</b> rubis et +2 runes mythiques<br>" +
            "· +2 clés par raid · taux <b>Divin</b> débloqués</div>" +
          '<div class="mt10">' + btn(ic("swords", 15) + "Tenter l'Épreuve", { cls: "purple", act: "startTrial" }) + "</div>") +
      "</div>" +
      '<div class="sect" style="margin:16px 0 9px">Paliers</div>' +
      ASCENSION_NAMES.map((n, i) => {
        const got = S.ascension > i, col = got ? C.green : "#FF4D8D";
        return '<div class="itemRow" style="border-left-color:' + col + '">' +
        '<div class="imini" style="width:30px;height:30px;border-color:' + col + '80;box-shadow:0 0 9px ' + col + '33">' +
        ic(got ? "check" : "star", 17) + "</div>" +
        '<div class="flex1"><div class="b small">' + n + "</div>" +
        '<div class="mute tiny b row gap4">' + ic("gem", 10) + "+" + ASCENSION_GEMS[i] + " · boss étage "+HERO_ASCENSION_FLOORS_GO121[i]+" · taux Divin</div></div>" +
        '<span class="pill"' + (got ? ' style="color:var(--greenLit);border-color:#3FB950"' : "") + ">" +
        (got ? "Acquis" : "—") + "</span></div>"; }).join("") +
      '<div class="notice tiny mt6">Les taux Divin n\'apparaissent qu\'après une Ascension (jusqu\'à 6% à maîtrise maximale).</div>' +
    '<div style="height:2px"></div></div>';
}

/* ---------------- BOUTIQUE ---------------- */
const GEM_DEALS = [
  { id: "key",     label: "+1 Clé Universelle",      cost: 100, icon: "key",     color: C.gold },
  { id: "acc15",   label: "5 runes épiques",  cost: 200, icon: "bolt",    color: C.cyan },
  { id: "acc60",   label: "2 runes légendaires",     cost: 500, icon: "clock",   color: C.purple },
  { id: "minerai", label: "Sac de 5000 Minerai",     cost: 300, icon: "minerai", color: C.blue },
];
/* GO149: validate the purchase before spending any rubies. No price changes. */
function rubyDealStatusGO149(s,id){
 const d=GEM_DEALS.find(x=>x.id===id);
 if(!d)return {ok:false,reason:"Offre inconnue"};
 if(id==="key"&&s.universalKeys>=RULES.UNIVERSAL_KEY_CAP)return {ok:false,reason:"Stock de clés universelles plein"};
 if(!Number.isFinite(s.gems)||s.gems<d.cost)return {ok:false,reason:"Rubis insuffisants"};
 return {ok:true,cost:d.cost};
}
function applyRubyDealGO149(s,id){
 const status=rubyDealStatusGO149(s,id);if(!status.ok)return status;
 if(id==="key")s.universalKeys=Math.min(RULES.UNIVERSAL_KEY_CAP,(Number(s.universalKeys)||0)+1);
 else if(id==="acc15")grantRunesGO130(s,'a15',5);
 else if(id==="acc60")grantRunesGO130(s,'a60',2);
 else if(id==="minerai")s.minerai+=5000;
 else return {ok:false,reason:"Offre inconnue"};
 s.gems-=status.cost;
 return status;
}

function scrBoutique() {
  const medal = (icon, color) => '<div class="imini" style="width:27px;height:27px;background:linear-gradient(180deg,' +
    color + '33,' + color + '0f);border-color:' + color + '80;box-shadow:0 0 11px ' + color + '3d">' + ic(icon, 16) + "</div>";
  return topbar("Boutique", '<span class="pill" data-act="resInfo" data-arg="gems" style="cursor:pointer;color:#FF9BC1;border-color:#FF4D8D">' + ic("gem", 11) + fmt(S.gems) + "</span>") +
    '<div class="pad mt6">' +
      '<div class="sect" style="margin:0 0 9px">Rubis</div>' +
      '<div class="row gap8">' + GEM_PACKS.map((p, i) =>
        '<div class="card frame flex1 center" style="padding:6px 5px">' + ic("gem", 19) +
        '<div class="bb" style="font-size:15px;margin:3px 0 5px;color:#FF9BC1">' + fmt(p.gems) + "</div>" +
        btn(p.price, { small: true, cls: "dark", act: "buyPack", dis: true }) + "</div>").join("") + "</div>" +
      '<div class="mute tiny mt6">1 rubis par nouvel accomplissement gratuit réclamé. Ascensions : '+ASCENSION_GEMS.join(' / ')+' rubis. Les achats en argent réel ne sont pas encore disponibles.</div>' +
      '<div class="sect" style="margin:16px 0 9px">Dépenser tes Rubis</div>' +
      GEM_DEALS.map((d) =>
        '<div class="card mt6" style="padding:5px 8px"><div class="between"><div class="row gap10">' + medal(d.icon, d.color) +
        '<div><div class="b small">' + d.label + '</div><div class="mute tiny">' + (rubyDealStatusGO149(S,d.id).ok ? 'Solde après achat : '+fmt(S.gems-d.cost)+' rubis' : rubyDealStatusGO149(S,d.id).reason) + "</div></div></div>" +
        btn(ic("gem", 12) + d.cost, { small: true, cls: "purple", act: "buyDeal", arg: d.id, dis: !rubyDealStatusGO149(S,d.id).ok, style: "width:auto;padding:5px 10px" }) +
        "</div></div>").join("") +
      '<div class="card mt6" style="padding:5px 8px"><div class="between"><div class="row gap10">' + medal("egg", C.gold) +
        '<div><div class="b small">+1 Slot d\'Œuf</div><div class="mute tiny">' +
        (S.eggSlotGemBought ? "Achat unique effectué · " + S.eggSlots + "/" + RULES.EGG_SLOT_MAX
          : !heroFeatureUnlockedGO120(S,"eggSlot") ? "Étage 10 requis" : S.eggSlots + "/" + RULES.EGG_SLOT_MAX) + "</div></div></div>" +
        (S.eggSlotGemBought
          ? '<span class="pill" style="color:var(--greenLit);border-color:#3FB950">Acheté</span>'
          : btn(ic("gem", 12) + "300", { small: true, cls: "purple", act: "buyEggSlot",
              dis: !heroFeatureUnlockedGO120(S,"eggSlot") || S.eggSlots >= RULES.EGG_SLOT_MAX || S.gems < 300,
              style: "width:auto;padding:5px 10px" })) +
      "</div></div>" +
      '<div class="mute tiny center mt8" style="font-style:italic">F2P : tout reste accessible avec le temps ; les achats ne font qu\'accélérer.</div>' +
    '<div style="height:2px"></div></div>';
}

/* ---------------- ÉVÉNEMENT ---------------- */
function scrEvenement() {
  const progText = (id) => {
    const p = S.eventProgress;
    if (id === "floors") return Math.min(5, p.floors || 0) + "/5";
    if (id === "forge") return Math.min(3, p.forge || 0) + "/3";
    if (id === "hatch") return Math.min(2, p.hatch || 0) + "/2";
    if (id === "hard") return Math.min(1, p.hard || 0) + "/1";
    if (id === "mission") return ["login", "floors", "forge", "hatch"].filter((k) => S.eventClaims[k]).length + "/4";
    return "Prêt";
  };
  const doneCount = EVENT_MISSIONS.filter((m) => S.eventClaims[m.id]).length;
  return topbar("Événement") +
    '<div class="pad mt6">' +
      '<div class="card frame center">' + ic("bolt", 27) +
        '<div class="bb gt mt4" style="font-size:14px;letter-spacing:1.2px">LUNDI D\'ACCÉLÉRATION</div>' +
        '<div class="dim tiny center mt4" style="line-height:1.4">24h de récompenses en runes — ' +
        "Arbre, Forge et éclosion des Œufs.</div>" +
        '<div class="mt6">' + meter((doneCount / EVENT_MISSIONS.length) * 100, C.cyan,
          doneCount + " / " + EVENT_MISSIONS.length + " missions") + "</div></div>" +
      raidContractPanelGO119(true) + '<div class="sect" style="margin:16px 0 9px">Missions</div>' +
      EVENT_MISSIONS.map((m) => {
        const claimed = S.eventClaims[m.id];
        const ready = eventDone(m.id);
        return '<div class="itemRow" style="border-left-color:' + (claimed ? C.green : ready ? C.gold : C.cyan) + '">' +
          '<div class="imini" style="width:26px;height:26px;border-color:' + (claimed ? "#3FB950" : C.cyan) +
          '80">' + ic(claimed ? "check" : "gift", 15) + "</div>" +
          '<div class="flex1"><div class="b small">' + m.label + "</div>" +
          '<div class="tiny b row gap4" style="color:#8FEFF4;margin-top:1px">' + ic("bolt", 10) + m.reward + "</div></div>" +
          (claimed ? '<span class="pill" style="color:var(--greenLit);border-color:#3FB950">Réclamé</span>'
            : btn(ready ? "Réclamer" : progText(m.id), { small: true, cls: ready ? "green" : "dark",
                act: "claimEvent", arg: m.id, dis: !ready, style: "width:auto;padding:5px 10px" })) +
          "</div>";
      }).join("") +
      '<div class="mute tiny center mt8">Objectif global : ≈ 1h à 1h30 d\'accélération selon ton activité.</div>' +
    '<div style="height:2px"></div></div>';
}

/* ---------------- CLASSEMENT ---------------- */
function scrClassement() {
  return topbar("Classement") +
    '<div class="pad mt6">' +
      '<div class="card frame"><div class="row gap10">' +
        '<div class="avatar" style="width:46px;height:46px"><img src="' + ASSETS.hero + '"></div>' +
        '<div class="flex1"><div class="mute tiny b" style="letter-spacing:.6px">TA POSITION</div>' +
        '<div class="between"><b style="font-size:15px">' + esc(S.playerName) + "</b>" +
        '<b class="gt row gap4" style="font-size:15px">' + ic("castle", 14) + "Étage " + S.recordFloor + "</b></div>" +
        '<div class="between mt6"><span class="mute small">Forge ' + S.forge.level + " · Puissance " + fmt(S.power) + "</span>" +
        '<span class="mute small">Ascension · Palier ' + S.ascension + "</span></div></div></div></div>" +
      '<div class="sect" style="margin:16px 0 9px">Meilleurs joueurs</div>' +
      '<div class="notice">Le classement mondial vient du serveur FastAPI (<b>GET /api/leaderboard</b>), ' +
      "qui n'est pas disponible dans cette version fichier-unique. Tes records restent suivis localement.</div>" +
      '<div class="sect" style="margin:16px 0 9px">Tes records</div>' +
      '<div class="card"><div class="row" style="flex-wrap:wrap">' +
        '<div class="kv"><span class="dim row gap6">' + ic("castle", 13) + 'Étage record</span><b style="color:var(--goldLit)">' + S.recordFloor + "</b></div>" +
        '<div class="kv"><span class="dim row gap6">' + ic("target", 13) + "Dernier checkpoint</span><b>" + S.checkpoint + "</b></div>" +
        '<div class="kv"><span class="dim row gap6">' + ic("skull", 13) + "Boss vaincus</span><b>" + Object.keys(S.bossClears).length + "</b></div>" +
        RAID_IDS.map((id) => '<div class="kv"><span class="dim row gap6">' + ic(RAIDS[id].icon, 13) + RAIDS[id].name +
          '</span><b>niv. ' + (S.raids[id].record > 0 ? raidLevelLabel(S.raids[id].record) : "—") + "</b></div>").join("") +
      "</div></div>" +
    '<div style="height:2px"></div></div>';
}

/* ---------------- CHAT / CLAN (server-only) ---------------- */
function scrServerOnly(title, endpoints, blurb) {
  return topbar(title) +
    '<div class="pad mt6"><div class="card frame center">' + ic("plug", 38) +
      '<div class="bb gt mt6" style="font-size:14px;letter-spacing:1.2px">FONCTION SERVEUR</div>' +
      '<div class="dim small mt6" style="line-height:1.6">' + blurb + "</div></div>" +
      '<div class="sect" style="margin:16px 0 9px">Routes concernées</div>' +
      '<div class="card">' + endpoints.map((e) =>
        '<div class="kv"><code class="small" style="color:#8FEFF4">' + e[0] + '</code><span class="mute tiny">' + e[1] + "</span></div>").join("") + "</div>" +
      '<div class="notice mt10">Pour activer ces écrans, lance le backend du projet (<b>backend/server.py</b>, FastAPI + MongoDB) ' +
      "et l'app Expo — cette version fichier-unique est purement locale.</div>" +
    "</div>";
}

/* ---------------- PARAMÈTRES ---------------- */
/* GO206: the experimental visual mode is reversible on the same origin; never reload without a verified save. */
function equipmentPreviewURLGO206(current,enabled){
 const u=new URL(current);
 u.searchParams.delete("__sr_probe");
 if(enabled)u.searchParams.set("equipV410","1");else u.searchParams.delete("equipV410");
 u.searchParams.set("v",Date.now().toString());
 return u.toString();
}
function switchEquipmentPreviewGO206(enabled){
 if(!persistBeforeReloadGO160()){toast("Sauvegarde non vérifiée : changement visuel annulé.",false);return false;}
 location.replace(equipmentPreviewURLGO206(location.href,enabled));return true;
}
function practiceVisualSettings351(){
 if(!PRACTICE_GO317||!encreDuel350)return '';
 const active=encreDuel350.enabled();
 return '<div class="card mt8" style="padding:12px"><b>Visuel de l’arène</b>'+
  '<p style="font-size:13px;margin:6px 0 8px">Actuel : '+(active?'Encre vive':'Classique')+'</p>'+
  btn(active?'Revenir au visuel classique':'Activer Encre vive',{cls:"ghost",act:"togglePracticeVisual351",style:"min-height:44px;width:100%"})+
  '<p style="font-size:12px;margin:8px 0 0">Nouveau décor, orcs et gobelins de mêlée, héros au marteau et félin électrique. Certaines armes et certains familiers gardent leur visuel habituel.</p></div>';
}
function scrParametres() {
  if(SMOKE)return topbar("Laboratoire Forge")+'<div class="pad mt8"><div class="notice">'+(LAB_CUTOVER_GO222?"Copie convertie, indépendante de la partie originale. Les progressions ne sont pas synchronisées.":forgeLabOwnerGO215?"Profil de test persistant, séparé du jeu original.":"Profil temporaire. La progression disparaît au rechargement.")+'</div>'+practiceVisualSettings351()+'<div class="card mt8"><b>Version '+esc(APP_BUILD)+'</b><div class="mt8">'+btn("Exporter la copie de test",{act:"exportSave",cls:"ghost"})+'</div>'+(forgeLabOwnerGO215?'<div class="mt8">'+btn("Sauvegarder et vérifier",{act:"saveNow",cls:"green"})+btn("Forcer la mise à jour",{act:"freshReload",cls:"blue"})+'</div>':'')+(PRACTICE_GO317?'<div class="mt8">'+btn("Recommencer la Partie test",{cls:"ghost",act:"askPracticeRestart337",style:"min-height:44px;width:100%"})+'</div>':'')+(LAB_CUTOVER_GO222?'<div class="mt8">'+btn("Exporter le fichier original intact",{act:"exportOriginalGO224",cls:"ghost"})+'</div><div class="mt8">'+btn(ShadowreachForgeRouteGO225.preferred(ShadowreachForgeScopeGO223.routeStorage)?"Nouvelle forge au démarrage : activée":"Reprendre cette forge au démarrage",{act:"preferForgeCopyGO225",cls:"green"})+btn("Retour à la partie originale",{act:"leaveForgeCopyGO224",cls:"blue"})+'</div><p class="tiny mute">Le retour ne transfère pas les progrès effectués dans la copie.</p>':'')+'</div></div>';
  return topbar("Réglages") +
    '<div class="pad mt6">' +
      '<div class="card frame"><div class="between"><div class="row gap10">' +
        '<div class="avatar" style="width:44px;height:44px"><img src="' + ASSETS.hero + '"></div>' +
        '<div><div class="mute tiny b" style="letter-spacing:.6px">JOUEUR</div>' +
        '<b style="font-size:15px">' + esc(S.playerName) + "</b></div></div>" +
        btn("Renommer", { small: true, cls: "ghost", act: "rename", style: "width:auto;padding:5px 10px" }) + "</div>" +
        '<div class="divider"></div>' +
        '<div class="row" style="flex-wrap:wrap">' + [
          ["Forge", String(S.forge.level), ""],
          ["Étage · record", S.floor + " · " + S.recordFloor, ""],
          ["Puissance", fmt(S.power), "color:var(--goldLit)"],
          ["Ascension", "Palier " + S.ascension, ""],
          ["Environnement", ENV_NAMES[combat && combat.bg] || "—", ""],
          ["Jour", String(simulatedDayCount(S)), "color:var(--goldLit)"],
          ["Temps simulé", fmtTime(Math.max(0, Number(S.simulatedMs) || 0) / 1000), ""],
        ].map((r) => '<div style="width:50%"><div class="kv" style="border:none;padding:2px 0">' +
          '<span class="dim">' + r[0] + '</span><b style="' + r[2] + '">' + r[1] + "</b></div></div>").join("") + "</div>" +
      "</div>" +
      '<div class="card frame mt8"><b>Apparence du héros · aperçu</b><div class="tiny mute mt4">Armures et accessoires superposés au personnage. Mode expérimental : des problèmes d’alignement peuvent subsister. Aucun effet sur les statistiques.</div><div class="mt8">'+btn(window.__srEquipV410Enabled?"Revenir au héros classique":"Tester les équipements sur le héros",{cls:"blue",act:"equipmentPreviewGO206",arg:window.__srEquipV410Enabled?"0":"1"})+'</div><div class="tiny mt4">Mode actuel : '+(window.__srEquipV410Enabled?"Équipements (expérimental)":"Classique")+'</div></div>' +
      fold("save", "Sauvegarde", '<div class="card"><div class="dim small" style="line-height:1.5">Progression enregistrée dans le ' +
        "<b>localStorage</b> du navigateur (clé <code>" + SAVE_KEY + "</code>), toutes les 8 s et à la fermeture. " +
        "Pas de sauvegarde cloud sans le serveur.</div>" +
        '<div class="card mt8" style="padding:8px"><b class="small">Continuer sur la même adresse</b><div class="tiny mute mt4">Cette sauvegarde appartient à cette adresse et à ce navigateur. Pour les prochaines versions, conserve la même icône sur ton écran d’accueil. Ne réimporte pas une ancienne sauvegarde si tu as déjà avancé.</div><div class="tiny mt4" style="overflow-wrap:anywhere">'+esc(location.origin)+'</div><div class="tiny mute mt4">Si tu changes d’adresse : exporte d’abord ta partie, importe-la une seule fois dans la nouvelle application, puis vérifie ton nom, ta Forge, ton étage et tes ressources.</div></div>' +
        '<div class="row gap6 mt10">' +
          btn(ic("save", 14) + "Sauver", { small: true, cls: "green", act: "saveNow" }) +
          btn(ic("upload", 14) + "Exporter", { small: true, cls: "ghost", act: "exportSave" }) +
          btn(ic("download", 14) + "Importer", { small: true, cls: "ghost", act: "importSave" }) +
        '</div><div class="mt10">' + btn("Récupérer une ancienne partie", { small: true, cls: "ghost", act: "recoverSave" }) + '<a href="./recovery.html" style="display:block;text-align:center;padding:12px;margin-top:8px;border:1px solid #769cc1;border-radius:10px;color:#fff;background:#254b73;font-weight:800">Restauration depuis un fichier (secours)</a>' +
        '</div><div class="divider"></div><div class="between"><span class="dim tiny">Version web · ' + APP_BUILD + '<br>Récompenses : ' + (window.__srFusionRewardsBuild||'ancien affichage') + ' / ' + (window.__srFusionClaimBuild||'ancien paiement') + '</span>' +
          btn("Forcer la mise à jour", { small: true, cls: "blue", act: "freshReload", style: "width:auto;padding:5px 10px" }) +
        "</div></div>") +
      (timerTestEnabledGO157()?fold("testTime", "Outils de test · simulation", '<div class="card"><div class="dim small" style="line-height:1.5">' +
        'Avance le temps de la partie sans attendre réellement. La Forge, les recherches, les œufs déjà en incubation, ' +
        'l\'Autonomie, les resets quotidiens et le compteur <b>Jour</b> suivent tous le même temps simulé.</div>' +
        '<div class="row gap6 mt10" style="flex-wrap:wrap">' +
          btn(ic("forward", 14) + "Simuler 9 h", { cls: "blue", small: true, act: "simulateTime", arg: "9", style: "width:auto;min-width:130px" }) +
          btn(ic("forward", 14) + "Simuler 1 jour", { cls: "blue", small: true, act: "simulateTime", arg: "24", style: "width:auto;min-width:130px" }) +
        '</div><div class="mt10"><label for="srTestHoursGO157" class="small b">Durée personnalisée (1–24 h)</label><input id="srTestHoursGO157" type="range" min="1" max="24" value="3" step="1" style="width:100%" oninput="this.nextElementSibling.textContent=this.value+\' h\'"><output>3 h</output></div>'+btn("Simuler la durée choisie",{small:true,cls:"blue",act:"simulateCustomGO157"})+'<div class="mt8">'+btn(researchTimeRemainingGO157(S,Date.now())>0?"Terminer la recherche en cours · "+fmtTime(Math.ceil(researchTimeRemainingGO157(S,Date.now())/1000)):"Aucune recherche en cours",{small:true,cls:"green",act:"simulateResearchGO157",dis:!researchTimeRemainingGO157(S,Date.now())})+'</div><div class="mute tiny mt8">9 h s\'additionnent exactement au temps simulé. Le numéro de Jour ne change que lorsqu\'un vrai bloc de 24 h cumulé est franchi.</div></div>'):'') +
      fold("account", "Compte", '<div class="card"><div class="dim small" style="line-height:1.5">L\'app d\'origine gère un mode invité et ' +
        "« Continuer avec Google » via le backend Emergent, avec migration de progression. " +
        "Cette version est locale et anonyme.</div>" +
        '<div class="mt10">' + btn(ic("trash", 14) + "Réinitialiser la progression", { cls: "red", small: true, act: "askReset" }) + "</div></div>") +
      fold("about", "À propos", '<div class="card"><div class="dim small" style="line-height:1.6">' +
        "<b>Shadowreach</b> — portage fichier-unique du projet Expo/React&nbsp;Native + FastAPI. " +
        "Moteur de combat, forge, compétences, familiers, raids, arbre et ascension repris " +
        "des mêmes formules (<code>src/game/config.ts</code>).<br><br>" +
        "Non inclus, car nécessitant le serveur : chat monde/clan, clans, classement mondial, " +
        "connexion Google, sauvegarde cloud, achats intégrés." +
      "</div></div>") +
    '<div style="height:2px"></div></div>';
}


const ARENA_PROGRESSION = {
  /* Ces profils restent des hypothèses de rythme tant qu'aucune télémétrie réelle
     n'existe. Ils suivent uniquement les systèmes actuellement actifs. */
  j1:  { label:"J1",  forge:6,  crafts:5,  petRarity:"COMMUN",   petLevel:4,  petStars:0,
         skillRarity:0, skillLevel:2, skillStars:0, statPts:12, spread:.14,
tree:{passDmg:0,passHp:0,skillDmg:0,petDmg:0,petHp:0}, globalAscension:0, forgeStars:0 },
  j7:  { label:"J7",  forge:18, crafts:12, petRarity:"RARE",     petLevel:7,  petStars:0,
         skillRarity:1, skillLevel:6, skillStars:0, statPts:35, spread:.11,
tree:{passDmg:4,passHp:4,skillDmg:4,petDmg:4,petHp:4}, globalAscension:0, forgeStars:0 },
  j30: { label:"J30", forge:35, crafts:28, petRarity:"EPIQUE",   petLevel:10, petStars:0,
         skillRarity:2, skillLevel:16, skillStars:0, statPts:85, spread:.09,
tree:{passDmg:12,passHp:12,skillDmg:12,petDmg:10,petHp:10}, globalAscension:0, forgeStars:0 },
  j90: { label:"J90", forge:50, crafts:60, petRarity:"MYTHIQUE", petLevel:14, petStars:1,
         skillRarity:3, skillLevel:30, skillStars:0, statPts:170,spread:.07,
tree:{passDmg:24,passHp:24,skillDmg:24,petDmg:20,petHp:20}, globalAscension:1, forgeStars:0 },
};
const ARENA_BUILDS = {
  random:{label:"Aléatoire"}, equilibre:{label:"Équilibré"}, dps:{label:"DPS"},
  tank:{label:"Tank"}, crit:{label:"Critique"}, sustain:{label:"Vol de vie"}, skills:{label:"Compétences"}
};
const ARENA_SKILL_RANK={COMMUN:0,RARE:1,EPIQUE:2,MYTHIQUE:3,LEGENDAIRE:4,DIVIN:5};
function arenaPlayerProfile() {
  const wt=WEAPON_TYPES[D.weapon]||WEAPON_TYPES.epee;
  const active=S.skillSlots.slice(0,skillSlotCount(S)).map(id=>SKILL_BY_ID[id]&&S.skills[id]?{def:SKILL_BY_ID[id],level:S.skills[id].level||1,stars:starsOf(S,"skill")}:null)
    .filter(Boolean);
  return {name:S.playerName||"Héros",maxHP:Math.max(1,D.maxHP),damage:Math.max(1,D.damage),
    defense:Math.max(0,D.defense||0),defenseReduction:Math.min(DEFENSE_REDUCTION_CAP,Math.max(0,D.defenseReduction||0)),
    attackSpeed:Math.max(.1,D.attackSpeed*(wt.speed||1)),hit:wt.hit||1,critChance:Math.max(0,D.critChance||0),
    critMult:Math.max(1,D.critMult||1.5),critRed:Math.max(0,D.critRed||0),dmgRed:Math.min(85,Math.max(0,D.dmgRed||0)),
    blockChance:Math.min(75,Math.max(0,D.blockChance||0)),doubleAtk:Math.min(100,Math.max(0,D.doubleAtk||0)),
    lifesteal:Math.max(0,D.lifesteal||0),regen:Math.max(0,D.regen||0),
    styleBonus:wt.attackType==="MELEE"?(D.meleeDmg||0):(D.rangedDmg||0),skillDmg:D.skillDmgBonus||0,skillCd:D.skillCdCut||0,
    skills:active,petElem:D.petElem||null,source:"joueur"};
}
function arenaProfilePower(p) {
  const crit=1+(p.critChance/100)*Math.max(0,p.critMult-1), dbl=1+Math.min(100,p.doubleAtk)/100;
  const style=1+Math.max(0,p.styleBonus)/100, skill=1+(Math.max(0,p.skillDmg)/100)*.25+(Math.max(0,p.skillCd)/100)*.25;
  const offense=p.damage*p.attackSpeed*(p.hit||1)*crit*dbl*style*skill;
  const defenseMitigation=1/Math.max(.30,1-Math.min(DEFENSE_REDUCTION_CAP,Math.max(0,p.defenseReduction||0))/100);
  const mitigation=defenseMitigation/Math.max(.15,1-Math.min(85,p.dmgRed)/100), block=1+Math.min(75,p.blockChance)/200;
  const sustain=1+Math.min(50,p.lifesteal)/200+Math.min(50,p.regen)/250;
  return Math.max(1,Math.floor(Math.sqrt(Math.max(1,offense)*Math.max(1,p.maxHP*mitigation*block*sustain))*1.5));
}
function arenaRollRarity(forge,ascension){
  const rates=gateForgeRates(getRates("forge",forge,ascension||0,0),forge); return rollRarity(rates,EQUIP_RARITY_ORDER);
}
function arenaItem(slot,rar,forge,forgeStars){
  const mul=RARITY_MUL[rar]||1,base=(6+forge*2)*ascendPowerMul(forgeStars||0,"forge"),roll=SINGLE_STAT_MUL*(.9+Math.random()*.4);
  return {slot,rarity:rar,weaponType:slot==="arme"?WEAPON_LIST[Math.floor(Math.random()*WEAPON_LIST.length)]:null,
    damage:MASTERY_STAT[slot]==="dmg"?Math.floor(base*mul*roll):0,hp:MASTERY_STAT[slot]==="hp"?Math.floor(base*mul*4*roll):0,affixes:rollAffixes(rar)};
}
/* Sélectionne l'équipement selon sa contribution de build complète, et non plus
   uniquement Dégâts*12 + PV*.15. Les affixes et le type d'arme peuvent donc
   réellement faire gagner une pièce pourtant un peu plus faible en stat brute. */
function arenaItemScore(it){
  const af={};(it.affixes||[]).forEach(a=>af[a.key]=(af[a.key]||0)+a.value);const A=k=>af[k]||0;
  const wt=WEAPON_TYPES[it.weaponType]||WEAPON_TYPES.epee;
  const p={maxHP:Math.max(1,BASE.hp+it.hp),damage:Math.max(1,BASE.damage+it.damage),
    attackSpeed:BASE.attackSpeed*(1+Math.min(20,A("atkspeed"))/100)*(wt.speed||1),hit:wt.hit||1,
    critChance:Math.min(CRIT_CHANCE_CAP,BASE.critChance+A("crit")),critMult:BASE.critMult+A("critdmg")/100,critRed:0,
    defense:equipmentDefenseRating(it),defenseReduction:defenseReductionPct(equipmentDefenseRating(it)),
    dmgRed:0,blockChance:Math.min(75,A("block")),doubleAtk:Math.min(100,A("double")),lifesteal:Math.max(0,A("lifesteal")),regen:0,
    styleBonus:wt.attackType==="MELEE"?A("melee"):A("ranged"),skillDmg:A("skilldmg"),skillCd:Math.min(80,A("skillcd"))};
  p.maxHP=Math.floor(p.maxHP*(1+A("hp")/100));p.damage=Math.floor(p.damage*(1+A("dmg")/100));return arenaProfilePower(p);
}
function arenaSyntheticGear(prog){
  const out={};
  SLOTS.forEach(slot=>{let best=null,bp=-1;for(let i=0;i<prog.crafts;i++){
    const it=arenaItem(slot,arenaRollRarity(prog.forge,prog.globalAscension),prog.forge,prog.forgeStars),p=arenaItemScore(it);
    if(p>bp){best=it;bp=p;}
  }out[slot]=best;});
  return out;
}
function arenaSyntheticSkills(prog,kind){
  let pool=SKILL_DEFS.filter(d=>(ARENA_SKILL_RANK[d.rarity]||0)<=prog.skillRarity && (d.rarity!=="DIVIN"||prog.globalAscension>0));
  if(kind==="skills") pool=pool.filter(d=>d.cat==="ATTAQUE"||d.cat==="AOE"||d.cat==="BUFF"||d.cat==="SOIN"||d.cat==="DEBUFF");
  const score=d=>kind==="tank"?(d.cat==="SOIN"||d.id==="rempart"||d.id==="lenteur"?5:1):kind==="skills"?(d.mult||0)*2+1/Math.max(1,d.cd):kind==="dps"||kind==="crit"?(d.mult||0)*2:1;
  return pool.slice().sort((a,b)=>score(b)-score(a)+(.4-Math.random()*.8)).slice(0,RULES.SKILL_SLOTS_BASE)
    .map(def=>({def,level:Math.max(1,Math.round(prog.skillLevel*(.85+Math.random()*.3))),stars:prog.skillStars||0}));
}
function arenaSyntheticBase(prog,kind){
  const gear=arenaSyntheticGear(prog);let hp=BASE.hp,dmg=BASE.damage,defense=0,af={};let weapon="epee";
  Object.values(gear).forEach(it=>{hp+=it.hp;dmg+=it.damage;defense+=equipmentDefenseRating(it);if(it.slot==="arme")weapon=it.weaponType||weapon;(it.affixes||[]).forEach(a=>af[a.key]=(af[a.key]||0)+a.value);});
  const A=k=>af[k]||0, pts=prog.statPts;
  let hpPts=.50,dmgPts=.40,critRedPts=.10;
  if(kind==="tank"){hpPts=.70;dmgPts=.20;critRedPts=.10}
  else if(kind==="dps"||kind==="crit"||kind==="skills"){hpPts=.30;dmgPts=.60;critRedPts=.10}
  const hpStatPoints=pts*hpPts,dmgStatPoints=pts*dmgPts;
  hp=hp*(1+hpStatPoints*STATS.SANTE.perPointPct/100)+hpStatPoints*STATS.SANTE.perPointFlat;
  dmg=dmg*(1+dmgStatPoints*STATS.DEGATS.perPointPct/100)+dmgStatPoints*STATS.DEGATS.perPointFlat;
  const tree=prog.tree||{};
  const petBase=petBonusAt(prog.petRarity,Math.min(prog.petLevel,petMaxLevel(prog.petRarity)),prog.petStars||0);
  const petHpPct=petBase*(1+(tree.petHp||0)/100), elem=PET_ELEMENTS[Math.floor(Math.random()*PET_ELEMENTS.length)].id;
  const petDmgPct=petHpPct*(1+(tree.petDmg||0)/100)*(elem==="normal"?1.10:1);
  const forgePct=prog.forge*2;
  hp*=(1+petHpPct/100+forgePct/200+(tree.passHp||0)/100);
  dmg*=(1+petDmgPct/100+forgePct/100+(tree.passDmg||0)/100);
  const wt=WEAPON_TYPES[weapon]||WEAPON_TYPES.epee;
  let p={name:"Bot",maxHP:Math.max(1,Math.floor(hp*(1+A("hp")/100))),damage:Math.max(1,Math.floor(dmg*(1+A("dmg")/100))),
    defense:Math.max(0,Math.round(defense)),defenseReduction:defenseReductionPct(Math.max(0,Math.round(defense))),
    attackSpeed:BASE.attackSpeed*(1+Math.min(20,A("atkspeed"))/100)*(elem==="electrique"?1.08:1)*(wt.speed||1),hit:wt.hit||1,
    critChance:Math.min(CRIT_CHANCE_CAP,BASE.critChance+A("crit")),critMult:BASE.critMult+A("critdmg")/100,
    critRed:Math.min(CRIT_RED_CAP,pts*critRedPts*STATS.CRITRED.perPoint),
    dmgRed:0,blockChance:Math.min(75,A("block")),doubleAtk:Math.min(100,A("double")),
    lifesteal:Math.max(0,A("lifesteal")),regen:0,
    styleBonus:wt.attackType==="MELEE"?A("melee"):A("ranged"),skillDmg:(tree.skillDmg||0)+A("skilldmg"),skillCd:Math.min(80,A("skillcd")),
    skills:arenaSyntheticSkills(prog,kind),petElem:elem,gear,source:prog.label};
  if(kind==="dps"){p.damage*=1.12;p.maxHP*=.92} if(kind==="tank"){p.maxHP*=1.18;p.damage*=.92;p.dmgRed=Math.min(85,p.dmgRed+8);p.blockChance=Math.min(75,p.blockChance+6)}
  if(kind==="crit"){p.critChance=Math.min(CRIT_CHANCE_CAP,p.critChance+10);p.critMult+=.25;p.maxHP*=.94}
  if(kind==="sustain"){p.lifesteal+=10;p.regen+=2;p.maxHP*=1.04} if(kind==="skills"){p.skillDmg+=18;p.skillCd=Math.min(80,p.skillCd+6)}
  return p;
}
function arenaBotProfile(kind){
  const prog=ARENA_PROGRESSION[arenaSimCfg.progression]||ARENA_PROGRESSION.j7;
  if(kind==="random"){const pool=["equilibre","dps","tank","crit","sustain","skills"];kind=pool[Math.floor(Math.random()*pool.length)];}
  const p=arenaSyntheticBase(prog,kind),natural=arenaSimCfg.ratio==="natural";
  if(natural){const organic=1+(Math.random()*2-1)*prog.spread;p.maxHP=Math.max(1,Math.floor(p.maxHP*organic));p.damage=Math.max(1,Math.floor(p.damage*organic));}
  else {const target=Math.max(1,(S.power||arenaProfilePower(arenaPlayerProfile()))*(Number(arenaSimCfg.ratio)/100)*(1+(Math.random()*2-1)*prog.spread));
    const now=arenaProfilePower(p),k=Math.max(.2,Math.min(5,target/Math.max(1,now)));p.maxHP=Math.max(1,Math.floor(p.maxHP*k));p.damage=Math.max(1,Math.floor(p.damage*k));}
  p.power=arenaProfilePower(p);p.kind=kind;p.name="Bot "+ARENA_BUILDS[kind].label+" · "+prog.label;return p;
}
function arenaExpectedBasicDps(att, def){
  const critChance=Math.min(100,Math.max(0,att.critChance||0))/100;
  const critExtra=Math.max(0,(att.critMult||1)-1)*(1-Math.min(80,Math.max(0,def.critRed||0))/100);
  const critMul=1+critChance*critExtra;
  const doubleMul=1+Math.min(100,Math.max(0,att.doubleAtk||0))/100;
  const blockMul=1-Math.min(75,Math.max(0,def.blockChance||0))/100;
  const mitigation=1-Math.min(85,Math.max(0,def.dmgRed||0))/100;
  const defenseMul=1-Math.min(DEFENSE_REDUCTION_CAP,Math.max(0,def.defenseReduction||0))/100;
  const tox=att.petElem==="toxique"?1.10:1;
  return Math.max(0,(att.damage||1)*(att.hit||1)*Math.max(.1,att.attackSpeed||1)*
    (1+Math.max(0,att.styleBonus||0)/100)*critMul*doubleMul*blockMul*mitigation*defenseMul*tox);
}
function arenaSkillPressure(p){
  /* V3.2: les effets continus restent moyennés pour garder 1 000 simulations
     instantanées, mais les soins immédiats redeviennent de vrais événements.
     Poison reste dépendant des PV de la cible et Vulnérabilité est appliquée à
     toutes les sources offensives comme l’annonce Malédiction. */
  let skillDps=0,heal=0,red=0,haste=0,slow=0,force=0,vuln=0,poison=0;
  const instantHeals=[];
  (p.skills||[]).forEach(entry=>{const d=entry.def||entry,lv=entry.level||1,stars=entry.stars||0;
    const cd=Math.max(1,d.cd*(1-Math.min(80,p.skillCd)/100));
    if(d.mult){const mult=skillMult(d)*(1+(lv-1)*SKILL_LEVEL_GROWTH)*ascendPowerMul(stars,"skill");skillDps+=p.damage*mult*(1+p.skillDmg/100)/cd;}
    if(d.heal)instantHeals.push({amount:p.maxHP*(skillHeal(d,lv)/100),cd});
    if(d.eff){const e=skillEff(d,lv),uptime=Math.min(1,e.dur/cd);
      if(e.stat==="dmg")force+=e.value*uptime;
      if(e.stat==="dmgRed")red+=e.value*uptime;
      if(e.stat==="haste")haste+=e.value*uptime;
      if(e.stat==="regen")heal+=p.maxHP*(e.value/100)*uptime;
      if(e.stat==="poison")poison+=e.value*uptime;
      if(e.stat==="vuln")vuln+=e.value*uptime;
      if(e.stat==="slow")slow+=e.value*uptime;
    }}
  );
  return {skillDps,heal,instantHeals,red:Math.min(85,red),haste:Math.min(80,haste),slow:Math.min(80,slow),
    force:Math.max(0,force),vuln:Math.max(0,vuln),poison:Math.max(0,poison)};
}
function arenaStrike(att,def){
  if(Math.random()*100<def.blockChance)return{dmg:0,heal:0};
  let dmg=att.damage*(att.hit||1)*(1+Math.max(0,att.styleBonus)/100);
  if(Math.random()*100<att.critChance)dmg*=1+Math.max(0,att.critMult-1)*(1-Math.min(80,def.critRed)/100);
  dmg*=1-Math.min(85,def.dmgRed)/100;dmg*=1-Math.min(DEFENSE_REDUCTION_CAP,Math.max(0,def.defenseReduction||0))/100;dmg*=.90+Math.random()*.20;if(Math.random()*100<att.doubleAtk)dmg*=2;dmg=Math.max(1,dmg);
  return{dmg,heal:dmg*Math.max(0,att.lifesteal)/100};
}
function arenaDuel(player,bot){
  let ah=player.maxHP,bh=bot.maxHP,t=0,an=Math.random()*.25,bn=Math.random()*.25;const aps=arenaSkillPressure(player),bps=arenaSkillPressure(bot);
  const aHeals=(aps.instantHeals||[]).map(h=>({amount:h.amount,cd:h.cd,next:0}));
  const bHeals=(bps.instantHeals||[]).map(h=>({amount:h.amount,cd:h.cd,next:0}));
  const nextHeal=(arr)=>arr.length?Math.min(...arr.map(h=>h.next)):Infinity;
  const fireHeals=(arr,isPlayer)=>{arr.forEach(h=>{if(h.next<=t+1e-9){if(isPlayer)ah=Math.min(player.maxHP,ah+h.amount);else bh=Math.min(bot.maxHP,bh+h.amount);h.next+=h.cd;}});};
  /* Glace suit la règle du moteur principal : +12% sur l'intervalle d'attaque
     adverse. Lenteur et Hâte gardent leur uptime moyen pour cette simulation rapide. */
  const aSlow=(bot.petElem==="glace"?12:0)+bps.slow,bSlow=(player.petElem==="glace"?12:0)+aps.slow;
  const aInt=(1/Math.max(.1,player.attackSpeed*(1+aps.haste/100)))*(1+aSlow/100),bInt=(1/Math.max(.1,bot.attackSpeed*(1+bps.haste/100)))*(1+bSlow/100);
  const aDef={...bot,dmgRed:Math.min(85,bot.dmgRed+bps.red)},bDef={...player,dmgRed:Math.min(85,player.dmgRed+aps.red)};
  while(ah>0&&bh>0&&t<60){const nt=Math.min(an,bn,nextHeal(aHeals),nextHeal(bHeals),60),dt=Math.max(0,nt-t);t=nt;if(dt>0){
    /* Base regen + Régénération restent continus et plafonnés aux PV max. */
    ah=Math.min(player.maxHP,ah+player.maxHP*(Math.max(0,player.regen)/100)*dt+aps.heal*dt);
    bh=Math.min(bot.maxHP,bh+bot.maxHP*(Math.max(0,bot.regen)/100)*dt+bps.heal*dt);

    const aMit=(1-Math.min(85,aDef.dmgRed)/100)*(1-Math.min(DEFENSE_REDUCTION_CAP,Math.max(0,aDef.defenseReduction||0))/100),bMit=(1-Math.min(85,bDef.dmgRed)/100)*(1-Math.min(DEFENSE_REDUCTION_CAP,Math.max(0,bDef.defenseReduction||0))/100);
    const aVuln=1+aps.vuln/100,bVuln=1+bps.vuln/100;
    const aTox=player.petElem==="toxique"?1.10:1,bTox=bot.petElem==="toxique"?1.10:1;
    /* V3.3 : Malédiction et Toxique amplifient toutes les sources offensives,
       y compris compétences, brûlure et poison. */
    const aSkill=aps.skillDps*aMit*aVuln*aTox,bSkill=bps.skillDps*bMit*bVuln*bTox;
    const aFire=(player.petElem==="feu"?player.damage*.06*aMit:0)*aVuln*aTox;
    const bFire=(bot.petElem==="feu"?bot.damage*.06*bMit:0)*bVuln*bTox;
    const aPoison=bot.maxHP*(aps.poison/100)/8*aVuln*aTox,bPoison=player.maxHP*(bps.poison/100)/8*bVuln*bTox;
    bh-=(aSkill+aFire+aPoison)*dt;ah-=(bSkill+bFire+bPoison)*dt;
  }
  if(ah<=0||bh<=0)break;
  /* Soin/Bénédiction : cast immédiat, même s'il est gaspillé à PV pleins, puis
     nouvelle disponibilité après leur vrai cooldown. */
  if(nextHeal(aHeals)<=t+1e-9)fireHeals(aHeals,true);
  if(nextHeal(bHeals)<=t+1e-9)fireHeals(bHeals,false);
  if(an<=bn&&an<=t+1e-9&&an<=60){const r=arenaStrike({...player,damage:player.damage*(1+aps.force/100)},aDef);bh-=r.dmg*(1+aps.vuln/100)*(player.petElem==="toxique"?1.10:1);ah=Math.min(player.maxHP,ah+r.heal);an+=aInt*(.88+Math.random()*.24);}if(bh<=0)break;
  if(bn<=an&&bn<=t+1e-9&&bn<=60){const r=arenaStrike({...bot,damage:bot.damage*(1+bps.force/100)},bDef);ah-=r.dmg*(1+bps.vuln/100)*(bot.petElem==="toxique"?1.10:1);bh=Math.min(bot.maxHP,bh+r.heal);bn+=bInt*(.88+Math.random()*.24);}
  }
  const won=ah>0&&bh<=0,lost=bh>0&&ah<=0;return{won,lost,draw:!won&&!lost,time:t,hpPct:Math.max(0,ah)/player.maxHP*100};
}
function arenaBatch(player, progression, ratio, build, n){
  const prev={progression:arenaSimCfg.progression,ratio:arenaSimCfg.ratio,build:arenaSimCfg.build};
  arenaSimCfg.progression=progression;arenaSimCfg.ratio=ratio;arenaSimCfg.build=build;
  let wins=0,losses=0,draws=0,totalT=0,totalHp=0,totalPower=0;
  for(let i=0;i<n;i++){const bot=arenaBotProfile(build);totalPower+=bot.power;const r=arenaDuel(player,bot);totalT+=r.time;totalHp+=r.hpPct;if(r.won)wins++;else if(r.lost)losses++;else draws++;}
  arenaSimCfg.progression=prev.progression;arenaSimCfg.ratio=prev.ratio;arenaSimCfg.build=prev.build;
  return {n,wins,losses,draws,winRate:wins/n*100,avgTime:totalT/n,avgHp:totalHp/n,avgBotPower:Math.round(totalPower/n)};
}
let arenaLiveResult = null;
let arenaLiveBot = null;
function arenaLiveBuildKey(){
  if(arenaSimCfg.build!=="random") return arenaSimCfg.build;
  const ks=["equilibre","dps","tank","crit","sustain","skills"];return ks[Math.floor(Math.random()*ks.length)];
}
function startArenaLiveFight(){
  if(arenaMatrixRun)return false;
  refreshDerived();
  const kind=arenaLiveBuildKey(),bot=arenaBotProfile(kind),wt=WEAPON_TYPES[bot.weapon]||WEAPON_TYPES.epee;
  const type={id:"arena_rival",name:"Rival",img:"hero",ranged:wt.attackType==="RANGED",proj:wt.projectile||"arrow"};
  const e=makeEnemy("campaign",{type,name:"Rival · "+(ARENA_BUILDS[kind]?.label||kind),tier:"COMMUN",floor:Math.max(1,S.floor),x:AW-52});
  e.hp=e.maxHP=Math.max(1,Math.floor(bot.maxHP));e.dmg=Math.max(1,Math.floor(bot.damage));e.boss=false;e.elite=false;e.ranged=type.ranged;e.arenaProfile=bot;e.arenaBotWeapon=bot.weapon;e.tint="#8FEFF4";
  arenaLiveBot=bot;arenaLiveResult=null;
  combat={ctx:"arenaLive",floor:S.floor,step:1,startAt:Date.now(),elite:false,boss:false,enemies:[e],pending:0,heroX:HERO_START,heroHP:D.maxHP,heroMaxHP:D.maxHP,heroAtkCd:.6,heroAttacking:0,heroHit:0,skillCds:{},skillCdMax:{},botSkillCds:{},buffs:{},debuffs:{},skillFxs:[],floats:[],projs:[],bg:"env_celestial",status:"fight",onEnd:(won)=>{
    arenaLiveResult={won,bot:arenaLiveBot,heroHp:combat?combat.heroHP:0};arenaLiveBot=null;startCampaign();scheduleRender();
  }};
  render();return true;
}
function abortArenaLive(){
  if(combat&&combat.ctx==="arenaLive")combat=null;arenaLiveBot=null;startCampaign();render();
}
function runArenaSimulation(){refreshDerived();const player=arenaPlayerProfile(),n=Math.max(1,Math.min(1000,parseInt(arenaSimCfg.count,10)||100));let wins=0,losses=0,draws=0,totalT=0,totalHp=0,totalPower=0;const kinds={};for(let i=0;i<n;i++){const bot=arenaBotProfile(arenaSimCfg.build);kinds[bot.kind]=(kinds[bot.kind]||0)+1;totalPower+=bot.power;const r=arenaDuel(player,bot);totalT+=r.time;totalHp+=r.hpPct;if(r.won)wins++;else if(r.lost)losses++;else draws++;}arenaSimResult={n,wins,losses,draws,winRate:wins/n*100,avgTime:totalT/n,avgHp:totalHp/n,avgBotPower:Math.round(totalPower/n),kinds,playerPower:arenaProfilePower(player)};render();}
function arenaMatrixAcc(){return{n:0,wins:0,losses:0,draws:0,totalT:0,totalHp:0,totalPower:0};}
function arenaMatrixAdd(acc,r,oppPower){acc.n++;acc.totalT+=r.time;acc.totalHp+=r.hpPct;acc.totalPower+=oppPower||0;if(r.won)acc.wins++;else if(r.lost)acc.losses++;else acc.draws++;}
function arenaMatrixFinish(acc){const n=Math.max(1,acc.n);return{n:acc.n,wins:acc.wins,losses:acc.losses,draws:acc.draws,winRate:acc.wins/n*100,avgTime:acc.totalT/n,avgHp:acc.totalHp/n,avgBotPower:Math.round(acc.totalPower/n)};}
function arenaNormalizeProfile(p,target){
  const now=Math.max(1,arenaProfilePower(p)),k=Math.max(.2,Math.min(5,target/now));
  p.maxHP=Math.max(1,Math.floor(p.maxHP*k));p.damage=Math.max(1,Math.floor(p.damage*k));p.power=arenaProfilePower(p);return p;
}
function arenaSyntheticMatchProfile(pg,kind,target){
  const prog=ARENA_PROGRESSION[pg]||ARENA_PROGRESSION.j7,p=arenaSyntheticBase(prog,kind);
  arenaNormalizeProfile(p,target);p.kind=kind;p.name=(ARENA_BUILDS[kind]?.label||kind)+' · '+prog.label;return p;
}
function arenaBotFor(pg,ratio,kind){
  const prev={progression:arenaSimCfg.progression,ratio:arenaSimCfg.ratio,build:arenaSimCfg.build};
  arenaSimCfg.progression=pg;arenaSimCfg.ratio=ratio;arenaSimCfg.build=kind;
  const bot=arenaBotProfile(kind);
  arenaSimCfg.progression=prev.progression;arenaSimCfg.ratio=prev.ratio;arenaSimCfg.build=prev.build;
  return bot;
}
function runArenaMatrix(){
  if(arenaMatrixRun)return;
  refreshDerived();
  const player=arenaPlayerProfile(),playerPower=arenaProfilePower(player),builds=["equilibre","dps","tank","crit","sustain","skills"],pg=arenaSimCfg.progression;
  const equal={},natural={},versus={};builds.forEach(k=>equal[k]=arenaMatrixAcc());
  Object.keys(ARENA_PROGRESSION).forEach(k=>{natural[k]={};builds.forEach(b=>natural[k][b]=arenaMatrixAcc());});
  builds.forEach(a=>{versus[a]={};builds.forEach(d=>versus[a][d]=arenaMatrixAcc());});
  const tasks=[];
  builds.forEach(k=>tasks.push({type:'equal',build:k,count:500,acc:equal[k]}));
  Object.keys(ARENA_PROGRESSION).forEach(pgx=>builds.forEach(k=>tasks.push({type:'natural',pg:pgx,build:k,count:375,acc:natural[pgx][k]})));
  builds.forEach(a=>builds.forEach(d=>tasks.push({type:'versus',att:a,def:d,count:500,acc:versus[a][d]})));
  arenaMatrixRun={player,playerPower,builds,progression:pg,equal,natural,versus,tasks,taskIndex:0,taskDone:0,done:0,total:30000,cancelled:false,lastPaint:0};
  arenaMatrixProgress={done:0,total:30000,pct:0,label:'Préparation de la matrice…'};arenaMatrixResult=null;render();
  setTimeout(arenaMatrixStep,0);
}
function arenaMatrixStep(){
  const run=arenaMatrixRun;if(!run)return;
  if(run.cancelled){arenaMatrixRun=null;arenaMatrixProgress=null;render();return;}
  const started=performance.now();let processed=0;
  while(run.taskIndex<run.tasks.length && processed<150 && performance.now()-started<14){
    const t=run.tasks[run.taskIndex];let r,oppPower=0;
    if(t.type==='equal'){
      const bot=arenaBotFor(run.progression,100,t.build);r=arenaDuel(run.player,bot);oppPower=bot.power;
    }else if(t.type==='natural'){
      const bot=arenaBotFor(t.pg,'natural',t.build);r=arenaDuel(run.player,bot);oppPower=bot.power;
    }else{
      const att=arenaSyntheticMatchProfile(run.progression,t.att,run.playerPower),def=arenaSyntheticMatchProfile(run.progression,t.def,run.playerPower);
      r=arenaDuel(att,def);oppPower=def.power;
    }
    arenaMatrixAdd(t.acc,r,oppPower);t.count--;run.done++;run.taskDone++;processed++;
    if(t.count<=0){run.taskIndex++;run.taskDone=0;}
  }
  const pct=Math.min(100,run.done/run.total*100),task=run.tasks[run.taskIndex];
  let label='Finalisation…';if(task){if(task.type==='versus')label=(ARENA_BUILDS[task.att]?.label||task.att)+' vs '+(ARENA_BUILDS[task.def]?.label||task.def);else if(task.type==='natural')label=(ARENA_PROGRESSION[task.pg]?.label||task.pg)+' · '+(ARENA_BUILDS[task.build]?.label||task.build);else label='100 % · '+(ARENA_BUILDS[task.build]?.label||task.build);}
  arenaMatrixProgress={done:run.done,total:run.total,pct,label};
  if(run.taskIndex>=run.tasks.length){
    const finEqual={},finNatural={},finVersus={};run.builds.forEach(k=>finEqual[k]=arenaMatrixFinish(run.equal[k]));
    Object.keys(ARENA_PROGRESSION).forEach(pgx=>{finNatural[pgx]={};run.builds.forEach(k=>finNatural[pgx][k]=arenaMatrixFinish(run.natural[pgx][k]));});
    run.builds.forEach(a=>{finVersus[a]={};run.builds.forEach(d=>finVersus[a][d]=arenaMatrixFinish(run.versus[a][d]));});
    arenaMatrixResult={equalN:500,naturalN:375,versusN:500,total:run.total,equal:finEqual,natural:finNatural,versus:finVersus,playerPower:run.playerPower,progression:run.progression};
    arenaMatrixRun=null;arenaMatrixProgress=null;render();return;
  }
  if(run.done-run.lastPaint>=750){run.lastPaint=run.done;render();}
  setTimeout(arenaMatrixStep,0);
}
function cancelArenaMatrix(){if(arenaMatrixRun){arenaMatrixRun.cancelled=true;arenaMatrixProgress={...arenaMatrixProgress,label:'Annulation…'};}}
function scrArenaSim(){
  if(combat&&combat.ctx==="arenaLive"){
    const ae=combat.enemies.find(e=>e.arenaProfile),ap=ae&&ae.arenaProfile;
    return topbar("Arène",'<span class="pill" style="color:#57E07A;border-color:#3FB950">COMBAT RÉEL</span>')+'<div id="arenaSlot"></div>'+combatBarHTML()+'<div class="pad mt6"><div class="card"><div class="between"><div><div class="b">'+esc(ae?ae.name:"Rival")+'</div><div class="dim tiny mt2">'+(ap?esc((ARENA_BUILDS[ap.kind]?.label||ap.kind)+' · '+ap.source+' · '+fmt(ap.power||arenaProfilePower(ap))+' puissance'):'Adversaire de test')+'</div></div><button class="btn dark" data-act="arenaLiveAbort">Abandonner</button></div></div></div>';
  }
  const prog=ARENA_PROGRESSION[arenaSimCfg.progression]||ARENA_PROGRESSION.j7;
  const builds=["equilibre","dps","tank","crit","sustain","skills"];
  const seg=(items,act,current)=>'<div class="seg" style="flex-wrap:wrap">'+items.map(x=>'<span class="'+(String(current)===String(x[0])?'on':'')+'" data-act="'+act+'" data-arg="'+x[0]+'">'+x[1]+'</span>').join('')+'</div>';
  let result='';if(arenaSimResult){const r=arenaSimResult,wr=r.winRate,col=wr>=55?'#57E07A':wr>=45?'#F5C542':'#FF6B6B',mix=Object.entries(r.kinds).map(([k,n])=>(ARENA_BUILDS[k]?.label||k)+' '+n).join(' · ');result='<div class="card mt8" style="border-color:'+col+'66"><div class="between"><div><div class="dim tiny">RÉSULTAT · '+r.n+' COMBATS</div><div class="big b" style="color:'+col+'">'+wr.toFixed(1)+'% victoires</div></div><div class="right"><div class="b">'+r.wins+' V</div><div class="dim tiny">'+r.losses+' D · '+r.draws+' N</div></div></div><div class="duo mt8"><div class="kv"><span>Combat moyen</span><b>'+r.avgTime.toFixed(1)+' s</b></div><div class="kv"><span>PV restants</span><b>'+r.avgHp.toFixed(1)+'%</b></div><div class="kv"><span>Puissance héros</span><b>'+fmt(r.playerPower)+'</b></div><div class="kv"><span>Puissance bots</span><b>'+fmt(r.avgBotPower)+'</b></div></div><div class="dim tiny mt8">Population : '+esc(mix)+'</div></div>';}
  let progress='';if(arenaMatrixProgress){const q=arenaMatrixProgress;progress='<div class="card mt8" style="border-color:#3F8FA077"><div class="between"><div><div class="b">Analyse en cours</div><div class="dim tiny mt2">'+esc(q.label)+'</div></div><b>'+q.pct.toFixed(0)+'%</b></div><div style="height:8px;background:#ffffff12;border-radius:999px;overflow:hidden;margin-top:10px"><div style="height:100%;width:'+q.pct.toFixed(2)+'%;background:#8FEFF4"></div></div><div class="between mt6"><span class="dim tiny">'+fmt(q.done)+' / '+fmt(q.total)+' combats</span><span class="dim tiny">Calcul par petits lots pour éviter de bloquer le mobile</span></div><button class="btn mt8" style="width:100%" data-act="arenaMatrixCancel">Annuler l’analyse</button></div>';}
  let matrix='';if(arenaMatrixResult){const m=arenaMatrixResult;const ccol=v=>v>=55?'#57E07A':v>=45?'#F5C542':'#FF6B6B';const cell=r=>'<td style="padding:6px;text-align:center;color:'+ccol(r.winRate)+'"><b>'+r.winRate.toFixed(0)+'%</b></td>';
    const equalRows=builds.map(k=>'<tr><td style="padding:6px"><b>'+ARENA_BUILDS[k].label+'</b></td>'+cell(m.equal[k])+'</tr>').join('');
    const naturalRows=Object.keys(ARENA_PROGRESSION).map(pgx=>'<tr><td style="padding:6px;white-space:nowrap"><b>'+ARENA_PROGRESSION[pgx].label+'</b></td>'+builds.map(k=>cell(m.natural[pgx][k])).join('')+'</tr>').join('');
    const versusRows=builds.map(a=>'<tr><td style="padding:6px;white-space:nowrap"><b>'+ARENA_BUILDS[a].label+'</b></td>'+builds.map(d=>cell(m.versus[a][d])).join('')+'</tr>').join('');
    matrix='<div class="card mt8"><div class="b">Analyse complète · '+fmt(m.total)+' combats</div><div class="dim tiny mt4">Calcul asynchrone par lots · aucun impact sur ta sauvegarde.</div><div class="sect mt12">Ton héros · 100 % Puissance</div><div style="overflow:auto"><table style="width:100%;border-collapse:collapse"><tr><th style="text-align:left;padding:6px">Build bot</th><th style="padding:6px">Tes victoires</th></tr>'+equalRows+'</table></div><div class="sect mt12">Progression naturelle détaillée</div><div style="overflow:auto"><table style="min-width:650px;width:100%;border-collapse:collapse"><tr><th style="text-align:left;padding:6px">Profil</th>'+builds.map(k=>'<th style="padding:6px">'+ARENA_BUILDS[k].label+'</th>').join('')+'</tr>'+naturalRows+'</table></div><div class="sect mt12">Matrice 6×6 · archétypes</div><div class="dim tiny mt2">Ligne = attaquant · colonne = défenseur · tous normalisés au même benchmark de Puissance ('+fmt(m.playerPower)+').</div><div style="overflow:auto" class="mt6"><table style="min-width:650px;width:100%;border-collapse:collapse"><tr><th style="text-align:left;padding:6px">Att. ↓ / Déf. →</th>'+builds.map(k=>'<th style="padding:6px">'+ARENA_BUILDS[k].label+'</th>').join('')+'</tr>'+versusRows+'</table></div><div class="dim tiny mt8">Lecture : ~50 % indique un matchup proche. Une ligne très souvent au-dessus de 55 % signale un archétype potentiellement dominant ; une colonne très souvent sous 45 % signale un défenseur particulièrement difficile à battre.</div></div>';}
  const natural=arenaSimCfg.ratio==="natural",busy=!!arenaMatrixRun;
  return topbar("Arène",'<span class="pill" style="color:#8FEFF4;border-color:#3F8FA0">ARÈNE V4</span>')+'<div class="pad"><div class="card" style="border-color:#3F8FA055"><div class="b">Laboratoire PvP</div><div class="dim small mt4" style="line-height:1.45">Les bots utilisent une progression synthétique indépendante : Forge, raretés, affixes, Arbre, familiers et niveaux de Compétences. J1/J7/J30/J90 restent des hypothèses tant que nous n’avons pas de télémétrie réelle.</div></div><div class="sect mt12">Progression simulée</div>'+seg(Object.entries(ARENA_PROGRESSION).map(([k,v])=>[k,v.label]),'arenaProg',arenaSimCfg.progression)+'<div class="dim tiny mt4">'+prog.label+' · Forge '+prog.forge+' · familier '+RARITY[prog.petRarity].label+' niv.'+prog.petLevel+' · compétences niv.~'+prog.skillLevel+' · '+prog.crafts+' tirages/slot.</div><div class="sect mt12">Matchmaking de test</div>'+seg([['natural','Naturel'],[50,'50%'],[75,'75%'],[100,'100%'],[125,'125%'],[150,'150%'],[200,'200%']],'arenaRatio',arenaSimCfg.ratio)+'<div class="dim tiny mt4">'+(natural?'Naturel : aucune normalisation sur ta Puissance. Le bot conserve la puissance produite par sa progression J1/J7/J30/J90.':'Pourcentage : la population est normalisée vers ta Puissance afin d’isoler l’efficacité des builds à puissance comparable.')+'</div><div class="sect mt12">Type de build</div>'+seg(Object.entries(ARENA_BUILDS).map(([k,v])=>[k,v.label]),'arenaBuild',arenaSimCfg.build)+'<div class="sect mt12">Nombre de combats</div>'+seg([[1,'1'],[100,'100'],[1000,'1 000']],'arenaCount',arenaSimCfg.count)+(arenaLiveResult?'<div class="card mt8" style="border-color:'+(arenaLiveResult.won?'#3FB950':'#E5484D')+'66"><div class="b" style="color:'+(arenaLiveResult.won?'#57E07A':'#FF6B72')+'">'+(arenaLiveResult.won?'Victoire en duel':'Défaite en duel')+'</div><div class="dim tiny mt2">Dernier combat réel contre '+esc(arenaLiveResult.bot?.name||'un bot')+'. Aucun gain ni perte.</div></div>':'')+'<button class="btn green mt12" style="width:100%" data-act="arenaLiveStart" '+(busy?'disabled':'')+'>'+ic('swords',14)+' Lancer un combat réel</button><button class="btn blue mt8" style="width:100%" data-act="arenaRun" '+(busy?'disabled':'')+'>Simuler '+fmt(arenaSimCfg.count)+' combat'+(arenaSimCfg.count>1?'s':'')+'</button><button class="btn mt8" style="width:100%" data-act="arenaMatrix" '+(busy?'disabled':'')+'>Analyser le méta · 30 000 combats</button>'+progress+result+matrix+'<div class="card mt8"><div class="dim tiny" style="line-height:1.5"><b style="color:var(--text)">V4 :</b> le duel temps réel utilise le moteur de combat visible ; la grande analyse s’exécute désormais par petits lots pour préserver la fluidité mobile. Elle inclut une vraie matrice 6×6 entre archétypes, plus le détail J1/J7/J30/J90.</div></div></div>';
}

function scrHub(title, entries) {
  const cards = entries.map((e) => '<div class="card mt8" data-act="go" data-arg="'+e.go+'" style="cursor:pointer">' +
    '<div class="row gap10"><div class="imini">'+ic(e.icon,18)+'</div><div class="flex1"><div class="b">'+e.label+'</div>' +
    '<div class="dim tiny mt2">'+e.desc+'</div></div>'+ic("chevron",12)+'</div></div>').join("");
  return topbar(title, "") + '<div class="pad">'+cards+'</div>';
}
function scrDeveloppement(){ return scrHub("Développement", [
  {label:"Compétences",icon:"book",go:"competences",desc:"Invocation, équipement et amélioration des compétences."},
  {label:"Familiers",icon:"paw",go:"familiers",desc:"Œufs, éclosion et progression des familiers."},
  {label:"Montures",icon:"paw",go:"montures",desc:"Collection et maîtrise en duels d’entraînement."},
  {label:"Arbre personnel",icon:"tree",go:"arbre",desc:"Bonus permanents et recherches."}
]); }
function scrDefis(){ return scrHub("Défis", [
  {label:"Arène",icon:"swords",go:"arena",desc:"Affronte des bots en temps réel ou analyse des milliers de combats sans récompense."},
  {label:"Raids",icon:"flame",go:"raid",desc:"Raids spécialisés et ressources ciblées."},
  {label:"Méga-Boss",icon:"skull",go:"mega",desc:"Combats majeurs et récompenses de progression."},
  // Sanctuaire temporarily paused; preserved in source and player saves.
]); }
function scrProgression(){ return scrHub("Progression", [
  {label:"Ascension",icon:"star",go:"ascension",desc:"Progression de haut niveau et étoiles d'Ascension."}
]); }

/* =========================================================================
   RENDER
   ========================================================================= */
const SCREENS = {
  heros: scrHerosStats, montures: scrMountsGO122,
  accueil: scrAccueil, personnage: scrEquipement, equipement: scrEquipement,
  inventaire: scrEquipement, competences: scrCompetences, familiers: scrFamiliers,
  raid: scrRaid, mega: scrMegaRaid, arena: scrArenaSim, arbre: scrArbre, rebirth: scrRebirth, ascension: scrAscension,
  boutique: scrBoutique, evenement: scrEvenement, classement: scrClassement,
  developpement: scrDeveloppement, defis: scrDefis, progression: scrProgression,
  parametres: scrParametres,
  chat: () => scrServerOnly("Chat", [["GET /api/chat?channel=world", "messages monde"],
    ["GET /api/chat?channel=clan", "messages du clan"], ["POST /api/chat", "envoyer"],
    ["POST /api/chat/report", "signaler"]],
    "Le chat Monde et Clan fonctionne par sondage HTTP contre le backend, avec blocage, signalement et anti-spam."),
  clan: () => LAB_CUTOVER_GO222 || new URLSearchParams(window.location.search).get('clanDemo') === '1'
    ? clanDemoScreen()
    : scrServerOnly("Clan", [["GET /api/clans", "liste des clans"], ["POST /api/clans", "créer"],
    ["POST /api/clans/join", "rejoindre"], ["POST /api/clans/leave", "quitter"],
    ["POST /api/clans/war", "points de guerre"]],
    "Les clans (création, adhésion et guerre de clans) sont stockés côté serveur dans MongoDB."),
};


/* Clan bot beta: canonical native route. Simulation-only. */
const clanDemoUI={tab:LAB_CUTOVER_GO222?'war':'explore',selected:'aube',crest:'🛡️',name:'',message:'',load:'idle'};
function clanDemoReady(){
 if(window.ShadowreachBotClans&&window.ShadowreachClanWarRules)return true;
 if(clanDemoUI.load==='pending'||clanDemoUI.load==='error')return false;
 clanDemoUI.load='pending';
 Promise.all([['ShadowreachClanWarRules','clan-war-rules.js?v=2026.11.08.clan'],
  ['ShadowreachBotClans','clan-bot-sandbox.js?v=2026.11.08.clan']].map(([key,src])=>{
  if(window[key])return Promise.resolve();
  return new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src=src;script.async=true;
   script.onload=()=>window[key]?resolve():reject(new Error('Clan API missing'));
   script.onerror=()=>reject(new Error('Clan download failed'));
   document.head.appendChild(script);
  });
 })).then(()=>{clanDemoUI.load='ready';if(route==='clan')render();})
   .catch(()=>{clanDemoUI.load='error';if(route==='clan')render();});
 return false;
}
function clanDemoState(){
 const C=window.ShadowreachBotClans,W=window.ShadowreachClanWarRules;
 const membership=C.read(localStorage),clans=C.allClans(membership,'Héros');
 return {C,W,membership,clans,mine:clans.find(x=>x.joined)||null};
}
function clanDemoMembers(members){
 return '<div class="srClanMembers">'+members.map(m=>
  '<div class="srClanMember"><span class="srClanAvatar">'+(m.kind==='bot'?'♟':'★')+'</span>'+
  '<div><b>'+esc(m.name)+'</b> <em>'+(m.kind==='bot'?'BOT':'VOUS')+'</em><small>'+
  esc(m.role)+(m.kind==='bot'?' · Niv. '+m.level+' · '+fmt(m.power)+' puissance':'')+
  '</small></div></div>').join('')+'</div>';
}
function clanDemoExplore(d){
 const {C,clans,mine}=d,c=clans.find(v=>v.id===clanDemoUI.selected)||clans[0];
 clanDemoUI.selected=c.id;
 const choices=clans.map(x=>
  '<button type="button" class="srClanListItem '+(c.id===x.id?'on':'')+
  '" data-clan-cmd="select" data-arg="'+x.id+'"><span class="srClanSymbol">'+x.crest+'</span>'+
  '<span><b>'+esc(x.name)+'</b><small>'+x.count+'/'+x.capacity+
  ' membres bots'+(x.joined?' · TON CLAN':'')+'</small></span></button>').join('');
 const action=c.joined?
  '<button class="btn dark srClanFull" data-clan-cmd="leave">Quitter le clan</button>':
  '<button class="btn green srClanFull" data-clan-cmd="join"'+(mine?' disabled':'')+'>'+
  (mine?'Déjà dans un clan':'Rejoindre ce clan')+'</button>';
 const crests=C.CRESTS.map(symbol=>'<button type="button" class="srClanCrest '+
  (clanDemoUI.crest===symbol?'on':'')+'" data-clan-cmd="crest" data-arg="'+symbol+'">'+symbol+'</button>').join('');
 return '<div class="srClanColumns"><section class="card"><div class="srClanSect">CLANS DISPONIBLES</div>'+
  choices+'</section><section class="card"><div class="srClanProfile"><span class="srClanSymbol large">'+
  c.crest+'</span><div><h3>'+esc(c.name)+'</h3><small>['+esc(c.tag)+'] · simulations</small></div></div>'+
  '<div class="srClanStats"><div><b>'+c.count+'/'+c.capacity+'</b><small>Membres</small></div>'+
  '<div><b>'+fmt(c.power)+'</b><small>Puissance</small></div></div>'+action+
  '<div class="srClanSect mt12">EFFECTIF</div>'+clanDemoMembers(c.members)+'</section></div>'+
  (mine?'':'<section class="card mt10"><div class="srClanSect">CRÉER TON CLAN</div>'+
  '<p class="dim small">Deviens chef avec 8 bots fictifs. Aucun coût réel.</p>'+
  '<div class="srClanCrests">'+crests+'</div><form id="srClanCreate" class="srClanCreateForm">'+
  '<input id="srClanName" aria-label="Nom du clan" required minlength="3" maxlength="24" placeholder="Nom du clan" value="'+esc(clanDemoUI.name)+'">'+
  '<button class="btn gold" type="submit">Créer le clan</button></form></section>');
}
function clanDemoOrders(d){
 if(!d.mine)return '<section class="card"><b>Rejoins un clan depuis Explorer.</b></section>';
 const {C,W,membership,mine}=d,p=C.readOrders(localStorage,membership.memberOf),s=C.commandStats(p,membership.memberOf);
 const modes=Object.entries(C.ORDERS).map(([id,label])=>'<button type="button" class="srClanMode '+
  (s.global===id?'on':'')+'" data-clan-cmd="global" data-arg="'+id+'">'+esc(label)+'</button>').join('');
 const days=W.WAR_DAYS.map(day=>'<button type="button" class="srClanMode '+
  (s.day===day.day?'on':'')+'" data-clan-cmd="day" data-arg="'+day.day+'">J'+day.day+'</button>').join('');
 const roster=s.bots.map(b=>{
  const opts='<option value="inherit">Comme le clan</option>'+
   Object.entries(C.ORDERS).map(([id,label])=>'<option value="'+id+'"'+(b.override===id?' selected':'')+
   '>'+esc(label)+'</option>').join('');
  return '<div class="srClanCommand"><div><b>'+esc(b.name)+'</b><small>'+
   esc(C.ORDERS[b.order])+' · '+b.total+' actions · J6 '+b.attacks+'/5</small></div>'+
   '<select data-clan-bot="'+esc(b.id)+'" aria-label="Ordre de '+esc(b.name)+'">'+opts+'</select></div>';
 }).join('');
 const log=s.recent.map(e=>{
  const bot=mine.members.find(m=>m.id===e.id);
  return '<div class="srClanLog">J'+e.day+' · '+esc(bot?bot.name:'Bot')+' · '+esc(C.ACTIVITY_LABEL[e.action])+
   ' · +'+e.points+' points fictifs</div>';
 }).join('')||'<p class="dim tiny">Aucune activité pour le moment.</p>';
 return '<section class="card"><div class="srClanSect">ORDRES COLLECTIFS</div>'+
  '<p class="dim small">Chaque bot suit ta consigne. Si son ordre est incompatible avec le jour, il attend.</p>'+
  '<div class="srClanModeGrid">'+modes+'</div><div class="srClanSect mt12">JOUR D’ENTRAÎNEMENT</div>'+
  '<div class="srClanDays">'+days+'</div>'+
  '<div class="srClanStats"><div><b>'+s.total+'</b><small>Actions</small></div>'+
  '<div><b>'+s.bots.length+'</b><small>Bots</small></div></div>'+
  '<button class="btn green srClanFull" data-clan-cmd="round"'+(s.day===7?' disabled':'')+'>▶ Exécuter 1 ronde</button>'+
  '<p class="dim tiny mt6">J1–J5 : 8 actions/bot/jour · J6 : 5 tickets · J7 : bilan.</p>'+
  '<div class="srClanSect mt12">ORDRES INDIVIDUELS</div>'+roster+
  '<div class="srClanSect mt12">JOURNAL</div>'+log+
  '<button class="btn dark mt10" data-clan-cmd="resetTraining">Réinitialiser les rondes</button></section>';
}
function clanDemoWar(d){
 if(!d.mine)return '<section class="card srClanToday"><div class="srClanSect">GUERRE DE CLAN · DÉMO</div>'+
  '<h2>Ta première guerre</h2><p>Joue contre des bots pendant une semaine fictive. Aucune ressource de ta partie n’est utilisée.</p>'+
  '<button class="btn green srClanFull" type="button" data-clan-cmd="joinWar">Rejoindre la guerre fictive</button></section>';
 const {C,W,membership,mine}=d,w=C.readExhibition(localStorage,membership.memberOf);
 const s=C.exhibitionSummary(w,membership.memberOf,W),finished=s.day===7;
 const verdict=s.verdict||{status:'pending',homeVictoryPoints:0,awayVictoryPoints:0};
 const days=W.WAR_DAYS.map(o=>{
  const last=s.settled.find(v=>v.day===o.day),current=!finished&&s.day===o.day;
  return '<div class="srClanWarDay '+(s.day===o.day?'on':'')+'"><b>J'+o.day+'</b>'+
   '<small>'+o.victoryPoints+' PV</small><span>'+
   (last?(last.homePoints>last.awayPoints?'✓':last.homePoints<last.awayPoints?'✕':'='):current?'●':'·')+
   '</span>'+(last?'<small>'+last.homePoints+' / '+last.awayPoints+'</small>':
   current?'<small>'+s.scores[o.day-1]+' / '+s.rivalScore+'</small>':'')+'</div>';
 }).join('');
 const options=C.rivalCandidates(membership.memberOf).map(c=>
  '<option value="'+c.id+'"'+(c.id===s.rivalId?' selected':'')+'>'+esc(c.name)+'</option>').join('');
 const journal=w.journal.slice(-8).reverse().map(e=>{
  const b=mine.members.find(m=>m.id===e.id);
  return '<div class="srClanLog">J'+e.day+' · '+esc(b?b.name:'Bot')+' · '+
   esc(C.ACTIVITY_LABEL[e.action])+' · +'+e.points+' points fictifs</div>';
 }).join('')||'<p class="dim small">Pas encore de mission.</p>';
 const score='<div class="srClanVs"><div><b>'+esc(mine.name)+'</b><strong>'+verdict.homeVictoryPoints+' PV</strong></div>'+
  '<span>VS</span><div><b>'+esc(s.rivalName)+'</b><strong>'+verdict.awayVictoryPoints+' PV</strong></div></div>';
 const dayCfg=W.dayConfig(s.day);
 const actions=finished?'':dayCfg.actions.map(a=>esc(C.ACTIVITY_LABEL[a]||a)).join(' · ');
 const order=esc(C.ORDERS[C.readOrders(localStorage,membership.memberOf).global]||C.ORDERS.auto);
 const finishTitle=verdict.status==='home'?'Victoire !':verdict.status==='away'?'Défaite':'Match nul';
 return '<section class="card srClanToday"><div class="srClanSect">GUERRE DE CLAN · DÉMO</div>'+
  (finished?'<h2>Bilan J7 · '+finishTitle+'</h2>'+score+
   '<button class="btn green srClanFull" data-clan-cmd="restart">Nouvelle guerre fictive</button>':
   '<h2>Aujourd’hui · J'+s.day+'</h2><p><b>Ce qui rapporte</b><br>'+actions+'</p>'+
   '<p><b>Consigne du clan</b><br>'+order+' <button class="srClanMode" data-clan-cmd="tab" data-arg="orders">Changer</button></p>'+
   '<p>'+fmt(s.scores[s.day-1])+' points fictifs · '+dayCfg.victoryPoints+' PV en jeu</p>'+
   '<div class="srClanWarActions"><button class="btn green" data-clan-cmd="warRound">Jouer une ronde</button>'+
   '<button class="btn dark" data-clan-cmd="holdWar">Garder mes ressources</button></div>')+
  '<details class="srClanWarDetails"><summary>Détails de la guerre</summary>'+
  (finished?'':score)+'<div class="srClanDays mt12">'+days+'</div>'+
  (s.day===6||finished?'<p class="dim small">Bouclier : -'+s.shield+' points ennemis · 5 tickets par bot à J6.</p>':'')+
  (finished?'':'<label class="srClanChoose">Adversaire <select data-clan-rival'+
   (s.day!==1||s.scores[0]>0?' disabled':'')+'>'+options+'</select></label>'+
   '<div class="srClanAuto"><div><b>Activité automatique</b><small>Jusqu’à 8 rondes au retour. Ne clôture pas la journée.</small></div>'+
   '<button class="srClanMode '+(w.auto?'on':'')+'" data-clan-cmd="auto">'+(w.auto?'Auto ON':'Auto OFF')+'</button></div>'+
   '<button class="btn dark srClanFull" data-clan-cmd="closeDay">Clôturer J'+s.day+'</button>')+
  '<div class="srClanSect mt12">JOURNAL</div>'+journal+'</details>'+
  '<p class="dim small">Simulation : aucun point ni butin réel.</p></section>';
}
function clanDemoScreen(){
 const title=topbar('Clan');
 if(!clanDemoReady())return title+'<div class="pad"><div class="card frame center"><b>⚔️ Clans de bots</b>'+
  '<p class="dim small mt8">'+(clanDemoUI.load==='error'?'Téléchargement indisponible, réessaie.':'Chargement des clans…')+'</p>'+
  (clanDemoUI.load==='error'?'<button class="btn mt8" data-clan-cmd="retry">Réessayer</button>':'')+'</div></div>';
 const d=clanDemoState();
 const nav=[['explore','Explorer'],['mine','Mon clan'],['orders','🎖 Ordres'],['war','⚔ Guerre']]
  .map(([id,label])=>'<button type="button" class="'+(clanDemoUI.tab===id?'on':'')+
   '" data-clan-cmd="tab" data-arg="'+id+'">'+label+'</button>').join('');
 const body=clanDemoUI.tab==='mine'?(d.mine?'<section class="card"><div class="srClanSect">TON CLAN · '+
   esc(d.mine.name)+'</div>'+clanDemoMembers(d.mine.members)+
   '<button class="btn dark mt10" data-clan-cmd="leave">Quitter le clan</button></section>':
   '<section class="card">Rejoins un clan dans Explorer.</section>'):
   clanDemoUI.tab==='orders'?clanDemoOrders(d):clanDemoUI.tab==='war'?clanDemoWar(d):clanDemoExplore(d);
 return title+'<div class="pad srClanNative"><div class="srClanHeader"><div><b>⚔️ CLANS SHADOWREACH</b>'+
   '<p class="dim small">Dirige tes bots et défie des clans fictifs.</p></div>'+
   '<span>SIMULATION LOCALE</span></div><nav class="srClanTabs">'+nav+'</nav>'+
   (clanDemoUI.message?'<p class="srClanNotice" role="status">'+esc(clanDemoUI.message)+'</p>':'')+
   body+'<p class="dim tiny center mt12">Aucune modification des sauvegardes ou des ressources réelles.</p></div>';
}
function clanDemoSave(result,type,message){
 if(!result.ok){clanDemoUI.message=result.error||'Action impossible.';render();return;}
 const {C,membership}=clanDemoState();
 let ok=false;
 if(type==='member'){
  ok=C.write(localStorage,result.state);
  if(ok&&membership.memberOf!==result.state.memberOf){
   C.clearOrders(localStorage);C.clearExhibition(localStorage);clanDemoUI.tab='mine';
  }
 }else if(type==='order')ok=C.writeOrders(localStorage,membership.memberOf,result.state);
 else if(type==='war')ok=C.writeExhibition(localStorage,membership.memberOf,result.state);
 clanDemoUI.message=ok?message:'Stockage indisponible : aucune modification enregistrée.';
 render();
}
function clanDemoCatchUp(){
 const {C,W,membership}=clanDemoState(),id=membership.memberOf;
 if(!id)return;
 const old=C.readExhibition(localStorage,id);
 const result=C.exhibitionCatchUp(old,C.readOrders(localStorage,id),id,W,Date.now());
 if(result.ok&&(result.ticks>0||(old.auto&&old.lastAt!==result.state.lastAt))){
  if(C.writeExhibition(localStorage,id,result.state)){
   if(result.ticks>0)clanDemoUI.message=result.acted+' actions récupérées en '+result.ticks+' rondes fictives.';
  }else clanDemoUI.message='Impossible de sauvegarder les actions simulées.';
 }
}
(function clanDemoBind(){
 const screen=document.getElementById('screen');if(!screen)return;
 screen.addEventListener('click',e=>{
  if(route!=='clan')return;
  const node=e.target.closest('[data-clan-cmd]');if(!node)return;
  const action=node.dataset.clanCmd,arg=node.dataset.arg;
  if(action==='retry'){clanDemoUI.load='idle';render();return;}
  if(!clanDemoReady())return;
  const {C,W,membership,clans}=clanDemoState(),id=membership.memberOf;
  const plan=()=>C.readOrders(localStorage,id),war=()=>C.readExhibition(localStorage,id);
  if(action==='tab'){
   if(!['explore','mine','orders','war'].includes(arg))return;
   clanDemoUI.tab=arg;if(arg==='war')clanDemoCatchUp();render();return;
  }
  if(action==='select'){if(clans.some(c=>c.id===arg)){clanDemoUI.selected=arg;render();}return;}
  if(action==='crest'){if(C.CRESTS.includes(arg)){clanDemoUI.crest=arg;render();}return;}
  if(action==='holdWar'){
   clanDemoUI.message='Aucune ronde jouée. Tes ressources sont intactes.';render();return;
  }
  if(action==='joinWar'){
   const res=C.join(membership,'aube');
   clanDemoSave(res,'member','Clan fictif rejoint.');
   if(res.ok&&clanDemoState().membership.memberOf){clanDemoUI.tab='war';render();}
   return;
  }
  if(action==='join')clanDemoSave(C.join(membership,clanDemoUI.selected),'member','Clan rejoint.');
  else if(action==='leave'){
   if(confirm('Quitter ton clan fictif ?'))clanDemoSave(C.leave(membership),'member','Clan quitté.');
  }else if(action==='global')clanDemoSave(C.setOrder(plan(),id,arg),'order','Ordre collectif enregistré.');
  else if(action==='day')clanDemoSave(C.chooseDay(plan(),id,Number(arg)),'order','Jour choisi.');
  else if(action==='round'){
   const res=C.runRound(plan(),id,W);
   clanDemoSave(res,'order',res.ok?res.acted+' bots ont agi · +'+res.points+' points fictifs.':'Impossible.');
  }else if(action==='resetTraining'){
   if(confirm('Effacer les rondes fictives ?'))
    clanDemoSave(C.resetRounds(plan(),id),'order','Rondes effacées.');
  }else if(action==='warRound'){
   const res=C.exhibitionRound(war(),plan(),id,W);
   clanDemoSave(res,'war',res.ok?res.acted+' bots en mission · +'+res.points+' points fictifs.':'Impossible.');
  }else if(action==='closeDay'){
   if(confirm('Clôturer définitivement la journée '+war().day+' ?'))
    clanDemoSave(C.exhibitionNextDay(war(),id,W),'war','Journée clôturée.');
  }else if(action==='restart'){
   if(confirm('Recommencer cette guerre fictive ?'))
    clanDemoSave({ok:true,state:C.newExhibition(id,war().rivalId)},'war','Nouvelle guerre.');
  }else if(action==='auto'){
   const old=war();clanDemoSave(C.setExhibitionAuto(old,id,!old.auto,Date.now()),'war',
    !old.auto?'Auto activé.':'Auto désactivé.');
  }
 });
 screen.addEventListener('input',e=>{
  if(route==='clan'&&e.target.id==='srClanName')clanDemoUI.name=e.target.value;
 });
 screen.addEventListener('change',e=>{
  if(route!=='clan'||!window.ShadowreachBotClans)return;
  const {C,membership}=clanDemoState(),id=membership.memberOf;
  if(e.target.matches('[data-clan-bot]'))
   clanDemoSave(C.setOrder(C.readOrders(localStorage,id),id,e.target.value,e.target.dataset.clanBot),
    'order','Ordre individuel enregistré.');
  else if(e.target.matches('[data-clan-rival]')){
   const w=C.readExhibition(localStorage,id);
   if(w.day!==1||w.scores[0]>0){clanDemoUI.message='Rival verrouillé après le début.';render();return;}
   clanDemoSave(C.setRival(id,e.target.value),'war','Rival modifié.');
  }
 });
 screen.addEventListener('submit',e=>{
  if(route!=='clan'||e.target.id!=='srClanCreate')return;
  e.preventDefault();const {C,membership}=clanDemoState();
  const created=C.create(membership,clanDemoUI.name,clanDemoUI.crest);
  if(created.ok)clanDemoUI.name='';
  clanDemoSave(created,'member','Ton clan est créé avec 8 bots !');
 });
 document.addEventListener('visibilitychange',()=>{
  if(route==='clan'&&clanDemoUI.tab==='war'&&document.visibilityState==='visible'&&window.ShadowreachBotClans){
   clanDemoCatchUp();render();
  }
 });
})();

/* ---- level-up celebration (sheet §14) ---- */
let seenLevel = null;
function showLevelUp(from, to) {
  const gained = to - from;
  const row = (label, val, col) => '<div class="kv"><span class="dim">' + label +
    '</span><b style="color:' + col + '">' + val + "</b></div>";
  openModal('<div class="center" style="position:relative;margin-bottom:10px">' +
      '<svg width="190" height="98" viewBox="0 0 190 98" style="display:inline-block">' +
        '<defs><linearGradient id="lvW" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#FFF0CB"/><stop offset="1" stop-color="#D89C2C"/></linearGradient></defs>' +
        '<g fill="url(#lvW)">' +
          '<path d="M63 46q-16-13-34-14 7 6 10 11-9-2-16 1 9 3 14 9-7 1-12 5 14 1 24-2 8-2 14-5Z"/>' +
          '<path d="M127 46q16-13 34-14-7 6-10 11 9-2 16 1-9 3-14 9 7 1 12 5-14 1-24-2-8-2-14-5Z"/>' +
        '</g>' +
        '<g opacity="0.5" fill="#8A6522">' +
          '<path d="M65 56q-14-6-28-6 8 4 12 8 12 1 16-2Zm60 0q14-6 28-6-8 4-12 8-12 1-16-2Z"/></g>' +
        '<circle cx="95" cy="49" r="41" fill="#42300D"/>' +
        '<circle cx="95" cy="49" r="37" fill="none" stroke="url(#lvW)" stroke-width="4"/>' +
        '<circle cx="95" cy="49" r="31" fill="#0E1726" stroke="#8A6522" stroke-width="1.5"/>' +
        '<path d="M95 4 99 12h-8Z" fill="url(#lvW)"/>' +
        '<text x="95" y="61" text-anchor="middle" font-size="30" font-weight="900" ' +
          'font-family="Georgia,serif" fill="#FBDD8C">' + to + '</text></svg></div>' +
    '<div class="card" style="padding:9px 11px">' +
      row("Niveaux gagnés", "+" + gained, "var(--goldLit)") +
      row("Points de statistiques", "+" + gained * RULES.STAT_POINTS_PER_LEVEL, "var(--greenLit)") +
    "</div>" +
    (to >= RULES.MAX_LEVEL ? '<div class="notice mt10 center"><b class="gt">Épreuve d\'Ascension débloquée</b></div>' : "") +
    '<div class="mt10">' + btn("OK", { cls: "green", act: "closeModal" }) + "</div>",
    "Niveau supérieur !");
}
/* a first-Boss-clear accelerator is announced as soon as the fight settles */
function checkNotable() {
  if (!notable) return;
  const n = notable; notable = null;
  toast(n.msg, true, null, n.icon);
}
function rewardPop(title, sub, boss, action, arg, ttl, kind) {
  let feed = document.getElementById("rewardFeed");
  if (!feed) {
    feed = document.createElement("div");
    feed.id = "rewardFeed";
    document.getElementById("app").appendChild(feed);
  }
  const el = document.createElement("div");
  el.className = "rewardPop" + (boss ? " boss" : "") + (kind ? " " + kind : "") + (action ? " clickable" : "") +
    (title === "Œuf prêt à éclore" ? " eggReady" : "");
  el.innerHTML = '<div class="rpT">' + esc(title) + '</div>' + (sub ? '<div class="rpS">' + esc(sub) + '</div>' : "");
  if (action) {
    el.addEventListener("click", () => {
      const fn = ACT[action];
      if (fn) fn(arg);
      if (el.parentNode) el.remove();
    });
  }
  feed.prepend(el);
  while (feed.children.length > 5) feed.lastElementChild.remove();
  setTimeout(() => { if (el && el.parentNode) el.remove(); }, ttl || (boss ? 5200 : 3800));
}
function checkBossReward() {
  if (!bossReward) return;
  const r = bossReward; bossReward = null;
  rewardPop("★ Récompense de Boss " + r.floor,
    runeRewardLabelGO130(r.key,r.qty), true);
}
function checkRewardNotice() {
  if (!rewardNotice) return;
  const r = rewardNotice; rewardNotice = null;
  // Chaque ressource gagnée a sa propre information.
  if (r.gold > 0) rewardPop((r.boss ? "★ " : "") + "Or obtenu", "+" + fmt(r.gold) + " Or", !!r.boss, null, null, null, "gold");
  // Hero experience is retired in this branch.
}
function checkSkipNotice() {
  if (!skipNotice) return;
  const r = skipNotice; skipNotice = null;
  rewardPop("Saut d'étage · Étage " + r.floor,
    "+" + fmt(r.gold) + " Or conservés", false);
}
function showEggFinished(id) {
  const e = S.eggs.find((x) => x.id === id);
  if (!e || !eggIsHatching(e) || e.hatchEnd > Date.now()) return;
  const el = petElement(e);
  openModal(
    '<div class="center">' + (ASSETS["egg_" + String(e.rarity).toLowerCase()]
      ? '<img src="' + ASSETS["egg_" + String(e.rarity).toLowerCase()] + '" style="width:72px;height:72px;object-fit:contain">'
      : ic("egg", 54)) + '</div>' +
    '<div class="center mt6">' + rtag(e.rarity) + '</div>' +
    '<div class="card mt10" style="padding:9px 11px">' +
      '<div class="kv"><span class="dim">Rareté</span><b>' + esc(e.rarity) + '</b></div>' +
      '<div class="kv"><span class="dim">Espèce</span><b>' + esc(e.species || "Familier") + '</b></div>' +
      '<div class="kv"><span class="dim">Élément</span><b style="color:' + el.c + '">' + esc(el.label) + '</b></div>' +
    '</div>' +
    '<div class="col gap6 mt10">' +
      btn("Faire éclore", { cls:"green", act:"collectEggPopup", arg:id }) +
      btn("Plus tard", { cls:"dark", act:"closeModal" }) +
    '</div>',
    "Œuf prêt");
}
function showResearchFinished(id) {
  const node = TREE_BY_ID[id];
  if (!node) return;
  const lv = S.tree.active === id ? (S.tree.activeLevel || treeLv(S, id) + 1) : treeLv(S, id);
  const current = Math.max(0, lv - 1);
  openModal(
    '<div class="center">' + ic(node.icon, 38) + '</div>' +
    '<div class="bb center mt6" style="color:' + node.color + '">' + esc(node.label) + '</div>' +
    '<div class="notice mt10">La recherche est terminée. L’amélioration est prête à être récupérée.</div>' +
    '<div class="card mt10" style="padding:9px 11px">' +
      '<div class="kv"><span class="dim">Niveau terminé</span><b>' + lv + ' / ' + node.max + '</b></div>' +
      '<div class="kv"><span class="dim">Avant</span><b>' + treeEffectValue(node, current) + '</b></div>' +
      '<div class="kv"><span class="dim">Après</span><b style="color:var(--greenLit)">' + treeEffectValue(node, lv) + '</b></div>' +
      '<div class="kv"><span class="dim">Effet</span><b>' + esc(TREE_EFFECT_INFO[node.effect] || node.label) + '</b></div>' +
    '</div>' +
    '<div class="col gap6 mt10">' +
      btn("Récupérer l’amélioration", { cls:"green", act:"collectResearchPopup" }) +
      btn("Voir dans l’Arbre", { cls:"dark", act:"goTreeFromNotice", arg:id }) +
    '</div>',
    "Recherche terminée");
}
function checkTimerNotifications() {
  const now = Date.now();

  // Recherche de l'Arbre : notification cliquable -> popup complet au centre.
  if (S.tree.active && S.tree.activeEnd > 0 && S.tree.activeEnd <= now) {
    const id = S.tree.active;
    if (timerNoticeSeen.tree !== id) {
      timerNoticeSeen.tree = id;
      const node = TREE_BY_ID[id];
      rewardPop("Recherche terminée", node ? node.label : "Amélioration de l’Arbre prête",
        false, "researchFinished", id, 9000);
    }
  } else if (!S.tree.active) {
    timerNoticeSeen.tree = null;
  }

  // V379: Home owns one consolidated ready-egg capsule.
  // Do not duplicate it with stacked reward cards over the stage.
  const alive = {};
  const homeEggCapsule = route === "accueil" || !!document.querySelector(".srEggReadyV377");
  S.eggs.forEach((e) => {
    if (!eggIsHatching(e)) return;
    alive[e.id] = true;
    if (e.hatchEnd <= now && !timerNoticeSeen.eggs[e.id]) {
      timerNoticeSeen.eggs[e.id] = true;
      if (!homeEggCapsule) {
        rewardPop("Œuf prêt à éclore", e.rarity + " · " + (e.species || "Familier"),
          false, "eggFinished", e.id, 9000);
      }
    }
  });
  Object.keys(timerNoticeSeen.eggs).forEach((id) => {
    if (!alive[id]) delete timerNoticeSeen.eggs[id];
  });
}

let tutorialCurrentKey = null;
let tutorialGuideTarget = null;

/* V459 · System introductions are contextual.
   They no longer begin on Home and then ask the player to navigate through a
   hub. A one-time intro is shown when the player actually enters that system. */
const TUTORIAL_FLOWS = {
  competence: { parent: "developpement", parentLabel: "Développement", child: "competences", childLabel: "Compétences" },
  familier:   { parent: "developpement", parentLabel: "Développement", child: "familiers", childLabel: "Familiers" },
  tree:       { parent: "developpement", parentLabel: "Développement", child: "arbre", childLabel: "Arbre personnel" },
  raid:       { parent: "defis", parentLabel: "Défis", child: "raid", childLabel: "Raids" },
  megaBoss:   { parent: "defis", parentLabel: "Défis", child: "mega", childLabel: "Méga-Boss" },
};
const TUTORIAL_ROUTE_KEYS = {
  accueil: ["combat", "forge"],
  equipement: ["equipement"],
  competences: ["competence"],
  familiers: ["familier"],
  raid: ["raid"],
  mega: ["megaBoss"],
  arbre: ["tree"],
};

function tutorialGuideInfo(key) {
  /* Only Home systems still need a target arrow. Every full-screen system
     already opened before its intro appears, so its CTA is simply Compris. */
  if (key === "combat" && route === "accueil") return { selector: "#arenaSlot", next: null, label: "Compris" };
  if (key === "forge" && route === "accueil") return { selector: '[data-act="forge"][data-arg="1"]', next: null, label: "Compris" };
  return { selector: null, next: null, label: "Compris" };
}
function clearTutorialGuide() {
  if (tutorialGuideTarget) tutorialGuideTarget.classList.remove('tutorialTarget');
  tutorialGuideTarget = null;
  const g = document.getElementById('tutorialGuide');
  if (g) g.remove();
}
function updateTutorialGuide() {
  clearTutorialGuide();
  if (!tutorialCurrentKey || !document.getElementById('tutorialCard')) return;
  const info = tutorialGuideInfo(tutorialCurrentKey);
  const cardBtn = document.querySelector('#tutorialCard [data-act="tutorialNext"]');
  if (cardBtn) cardBtn.textContent = info.label || "Compris";
  if (!info.selector) return;
  const target = document.querySelector(info.selector);
  if (!target) return;
  tutorialGuideTarget = target;
  target.classList.add('tutorialTarget');
  const r = target.getBoundingClientRect();
  const g = document.createElement('div');
  g.id = 'tutorialGuide';
  const above = r.top > 65;
  g.style.left = (r.left + r.width / 2 - 17) + 'px';
  g.style.top = (above ? r.top - 48 : r.bottom + 12) + 'px';
  g.innerHTML = '<div class="arrow' + (above ? '' : ' down') + '"></div>';
  document.body.appendChild(g);
}
function tutorialStepForKey(key) {
  if (!S.tutorial) return null;
  const seen = S.tutorial.seen || (S.tutorial.seen = {});
  if (seen[key]) return null;
  if (key === "combat") return {key:"combat",title:"Combat automatique",sub:"Bats les ennemis pour monter les étages et gagner de l’Or."};
  /* V460 · Full-screen system introductions explain the system before the
     player interacts with it. Entry itself is the trigger, not owned content. */
  if (key === "equipement") {
    const starter = window.__srStarterPacingV462 || window.__srStarterPacingV461;
    if (starter && typeof starter.buildIntroReady === "function" && !starter.buildIntroReady(S)) return null;
    if (starter && typeof starter.active === "function" && starter.active(S))
      return {key:"equipement",title:"Prépare ton build",sub:"Le Boss de Facile 1-5 est plus exigeant. Compare tes pièces et équipe les meilleures avant de l’affronter."};
    return {key:"equipement",title:"Équipement",sub:"Ici, l’inventaire, les pièces portées et les statistiques sont réunis. Utilise Tester pour comparer avant d’équiper."};
  }
  if (key === "competence")
    return {key:"competence",title:"Compétences",sub:"Équipe tes compétences actives, améliore-les avec les doublons et compare leur impact sur ta Puissance."};
  if (key === "familier") {
    const starter = window.__srStarterPacingV462 || window.__srStarterPacingV461;
    if (starter && typeof starter.familiarIntroReady === "function" && !starter.familiarIntroReady(S)) return null;
    if (starter && typeof starter.active === "function" && starter.active(S))
      return {key:"familier",title:"Familiers",sub:"Tu viens de recevoir ton premier œuf. Choisis-le dans Œufs en stock puis appuie sur Lancer l’éclosion : c’est toi qui démarres le minuteur."};
    return {key:"familier",title:"Familiers",sub:"Gère ici tes œufs, tes éclosions et tes familiers. Chaque œuf conserve sa vraie rareté jusqu’à l’éclosion."};
  }
  if (key === "forge" && S.minerai >= FORGE_CRAFT_COST)
    return {key:"forge",title:"Forge",sub:"Le Minerai fabrique l’équipement. L’Or améliore le niveau de Forge."};
  if (key === "raid") {
    let unlocked = heroFeatureUnlockedGO120(S,"raid");
    try { if (typeof window.__srV317RaidUnlocked === "function") unlocked = !!window.__srV317RaidUnlocked(S); } catch (_) {}
    if (unlocked) return {key:"raid",title:"Raids",sub:"Utilise tes clés pour lancer des Raids spécialisés et obtenir les ressources propres à chaque type de Raid."};
  }
  if (key === "megaBoss" && megaRaidUnlocked(S))
    return {key:"megaBoss",title:"Méga Boss",sub:"Les Méga-Boss reprennent d’anciens Boss avec une puissance fortement augmentée et leurs propres récompenses."};
  if (key === "tree")
    return {key:"tree",title:"Arbre personnel",sub:"Les PE gagnés en Raid Évolution servent ici à débloquer et améliorer des bonus permanents."};
  return null;
}
function pendingTutorialStep() {
  const order = ["combat","equipement","competence","familier","forge","raid","megaBoss","tree"];
  for (const key of order) {
    const step = tutorialStepForKey(key);
    if (step) return step;
  }
  return null;
}
function tutorialKeysForRoute(currentRoute) {
  return TUTORIAL_ROUTE_KEYS[currentRoute] || [];
}
function pendingTutorialStepForRoute(currentRoute) {
  if (!S.tutorial) return null;
  const allowed = tutorialKeysForRoute(currentRoute);
  if (!allowed.length) return null;

  /* Preserve late onboarding authorities (notably the special Forge lesson and
     Raid unlock wording) whenever the globally patched step belongs here. */
  let patched = null;
  try { patched = pendingTutorialStep(); } catch (_) {}
  if (patched && allowed.includes(patched.key)) return patched;

  for (const key of allowed) {
    /* V321 owns when the Forge lesson is allowed to exist. Never revive the
       generic Forge intro while that onboarding authority intentionally hides it. */
    if (key === "forge" && window.__srProgressionIntegrationV305) continue;
    const step = tutorialStepForKey(key);
    if (step) return step;
  }
  return null;
}
function checkTutorial(expectedRoute) {
  if (!S.tutorial) return;
  if (expectedRoute && expectedRoute !== route) return;
  const existing = document.getElementById("tutorialCard");
  const allowed = tutorialKeysForRoute(route);
  if (existing) {
    // A restored profile can already have acknowledged the mounted tutorial.
    if (tutorialCurrentKey && allowed.includes(tutorialCurrentKey) && !S.tutorial.seen?.[tutorialCurrentKey]) return;
    clearTutorialGuide();
    existing.remove();
    tutorialCurrentKey = null;
  }
  const step = pendingTutorialStepForRoute(route);
  if (!step) return;
  tutorialCurrentKey = step.key;
  const el = document.createElement("div");
  el.id = "tutorialCard";
  el.setAttribute("data-tutorial-key", step.key);
  el.setAttribute("data-tutorial-route", route);
  el.innerHTML = '<div class="tt">TUTORIEL · ' + esc(step.title) + '</div><div class="ts">' + esc(step.sub) +
    '</div><div class="td"><button class="btn sm green" data-act="tutorialNext">Compris</button></div>';
  document.getElementById("app").appendChild(el);
  requestAnimationFrame(updateTutorialGuide);
}
function tutorialNext() {
  if (!tutorialCurrentKey) return;
  dismissTutorial();
}
function dismissTutorial() {
  clearTutorialGuide();
  if (tutorialCurrentKey) {
    S.tutorial.seen[tutorialCurrentKey] = true;
    tutorialCurrentKey = null;
    saveNow();
  }
  const el = document.getElementById("tutorialCard");
  if (el) el.remove();
  requestAnimationFrame(checkTutorial);
}

function checkLevelUp() { /* No hero level-up popup in the retirement prototype. */ }

function syncEquipPreviewSpacer() {
  const dock=document.querySelector('.equipTestDock'),spacer=document.querySelector('.equipPreviewSpacer');
  if(!dock||!spacer) return;
  const h=Math.ceil(dock.getBoundingClientRect().height);
  spacer.style.height=Math.max(90,h+72)+'px';
}

// V543: prevent passive redraws from destroying the forge under a finger.
let srForgeTouchActive543=false;
let srForgeTouchUntil543=0;
(function(){
  const screen=document.getElementById('screen');if(!screen)return;
  screen.addEventListener('touchstart',function(e){if(e.target&&e.target.closest&&e.target.closest('#homeForge')){srForgeTouchActive543=true;srForgeTouchUntil543=Date.now()+900;}},{passive:true,capture:true});
  ['touchend','touchcancel'].forEach(function(type){screen.addEventListener(type,function(e){if(srForgeTouchActive543){srForgeTouchActive543=false;srForgeTouchUntil543=Date.now()+900;}},{passive:true,capture:true});});
  screen.addEventListener('scroll',function(e){if(e.target&&e.target.closest&&e.target.closest('#homeForge'))srForgeTouchUntil543=Date.now()+900;},{passive:true,capture:true});
})();
// Only a Forge action may replace its panel; ordinary timer ticks retain it.
(function(){
  const sc=document.getElementById('screen');if(!sc)return;
  sc.addEventListener('click',function(e){
    const target=e.target&&e.target.closest&&e.target.closest('#homeForge [data-act]');
    if(target)render.__srForgeAction546=true;
  },true);
})();
/* GO141: keep the live arena connected during passive Home refreshes.
   Keep the Forge scroll host too; its existing action-refresh policy remains. */
function reconcileHomeGO141(sc,html,refreshForge){
  const template=document.createElement("template");template.innerHTML=html;
  const liveWorld=sc.querySelector(":scope > .campaignWorld"),freshWorld=template.content.querySelector(".campaignWorld");
  const liveSlot=liveWorld&&liveWorld.querySelector("#arenaSlot"),freshSlot=freshWorld&&freshWorld.querySelector("#arenaSlot");
  const liveHost=sc.querySelector(":scope > .pad.mt4"),freshHost=template.content.querySelector(":scope > .pad.mt4")||Array.from(template.content.children).find(n=>n.matches(".pad.mt4"));
  if(!liveSlot||!freshSlot||!arenaEl||!liveSlot.contains(arenaEl)||!liveHost||!freshHost)return false;
  function replaceChildrenExcept(parent,fresh,keep,placeholder){
    const nodes=Array.from(fresh.children);
    for(const n of Array.from(parent.children))if(n!==keep)n.remove();
    for(const n of nodes){if(n===placeholder)continue;if(nodes.indexOf(n)<nodes.indexOf(placeholder))parent.insertBefore(n,keep);else parent.appendChild(n);}
  }
  replaceChildrenExcept(liveWorld,freshWorld,liveSlot,freshSlot);
  const oldForge=liveHost.querySelector("#homeForge"),newForge=freshHost.querySelector("#homeForge");
  if(refreshForge&&oldForge&&newForge)oldForge.replaceWith(newForge);
  const nodes=Array.from(template.content.children).map(n=>n===freshWorld?liveWorld:n===freshHost?liveHost:n);
  const keep=new Set(nodes);
  for(const n of Array.from(sc.children))if(!keep.has(n))n.remove();
  let cursor=sc.firstElementChild;
  for(const n of nodes){if(n===cursor)cursor=cursor.nextElementSibling;else sc.insertBefore(n,cursor);}
  return true;
}

/* GO161: retain the direct arena slot during same-screen combat refreshes.
   Never preserve a slot when the route or combat instance changed. */
function reconcileDirectArenaGO161(sc,html,arena){
 if(!arena)return false;
 const slot=Array.from(sc.children).find(n=>n.id==="arenaSlot");
 if(!slot||arena.parentNode!==slot)return false;
 const template=document.createElement("template");template.innerHTML=html;
 const fresh=Array.from(template.content.children);
 const at=fresh.findIndex(n=>n.id==="arenaSlot");
 if(at<0||fresh.filter(n=>n.id==="arenaSlot").length!==1)return false;
 for(const n of Array.from(sc.children))if(n!==slot)n.remove();
 fresh.forEach((n,i)=>{if(i<at)sc.insertBefore(n,slot);else if(i>at)sc.appendChild(n);});
 return true;
}
function render() {
  if (typeof route !== "undefined" && route === "sanctuaire") route = "defis";
  // Only defer while interacting: the next gameplay/timer render refreshes UI.
  if(typeof route!=='undefined'&&route==='accueil'&&(srForgeTouchActive543||(!forgeAnimActive()&&Date.now()<srForgeTouchUntil543))){
    if(!render.__srForgePending543){render.__srForgePending543=true;setTimeout(function(){render.__srForgePending543=false;render();},Math.max(120,srForgeTouchUntil543-Date.now()+60));}
    return;
  }
  // Objective tracking belongs to the global state/render layer, not to Home.
  // This keeps progress coherent when goals are completed from Skills, Pets,
  // Raids, the Tree, etc. and the player has not returned Home yet.
  trackGoalProgress(S);
  renderHUD();
  renderTabs();
  checkRewardNotice();
  checkBossReward();
  checkNotable();
  checkSkipNotice();
  checkLevelUp();
  const sc = document.getElementById("screen");
  const fn = SCREENS[route] || scrAccueil;
  sc.className = (route === "accueil" || (route === "arena" && combat && combat.ctx === "arenaLive")) ? "fixed" : "";
  // V535: retain Home's actual scroll container across full DOM replacement.
  // Restore synchronously before observers/animation frames can repaint a jump.
  const srHomeScroll535 = route === "accueil" ? (function(){
    const host = sc.querySelector(':scope > .pad.mt4');
    if(!host) return null;
    const forge = host.querySelector('#homeForge');
    return {top:host.scrollTop, left:host.scrollLeft, forgeTop:forge?forge.scrollTop:0};
  })() : null;
  // V546: preserve the *actual* Forge DOM across passive Home renders.
  // Recreating the buttons breaks touch gestures even when scrollTop is restored.
  const srForgeLive546 = route==='accueil' ? sc.querySelector('#homeForge') : null;
  // Retain touch targets on passive ticks, but never retain a stale batch or decision.
  const panelState238=srForgeLive546 ? [
    forgeAnim?.until||0, forgePendingGO209()[0]?.id||"", S.forge.level,
    S.forge.autoForge, S.forge.filter, S.forge.upgradeEnd, S.forge.upgradeEnd>Date.now(),
    fmt(S.minerai), Number(S.minerai)>=forgeCost(S.forge.level),
    ...SLOTS.map(slot=>S.equipped[slot]?.id)
  ].join("|") : "";
  const srForgeRefresh546 = !!render.__srForgeAction546 ||
    !!(srForgeLive546 && (srForgeLive546.dataset.batchState!==panelState238 ||
      !srForgeLive546.classList.contains("srForgePanel266")));
  render.__srForgeAction546=false;
  const settingsOpen239=srForgeLive546?.querySelector(".settings239")?.open;
  const clanDetailsOpen259=route==='clan'&&sc.querySelector('.srClanWarDetails')?.open===true;
  const nextHTML=fn();
  const retainedHome=route==='accueil'&&reconcileHomeGO141(sc,nextHTML,srForgeRefresh546);
  const retainedDirect=!retainedHome&&route!=='accueil'&&render.__srRouteGO161===route&&render.__srCombatGO161===combat&&!!combat&&reconcileDirectArenaGO161(sc,nextHTML,arenaEl);
  if(!retainedHome&&!retainedDirect)sc.innerHTML=nextHTML;
  if(clanDetailsOpen259){const details=sc.querySelector('.srClanWarDetails');if(details)details.open=true;}
  if(route==="accueil" && panelState238){
    const mounted=sc.querySelector("#homeForge");
    if(mounted)mounted.dataset.batchState=panelState238;
    if(settingsOpen239 && srForgeRefresh546 && !forgeAnimActive() && !forgePendingGO209().length){
      const drawer=mounted?.querySelector(".settings239");
      if(drawer)drawer.open=true;
    }
  }
  render.__srRouteGO161=route;render.__srCombatGO161=combat;
  if(srForgeLive546 && !srForgeRefresh546){
    const freshForge=sc.querySelector('#homeForge');
    if(freshForge){
      if(freshForge!==srForgeLive546)freshForge.replaceWith(srForgeLive546);
      // Keep accelerator stock readable without replacing the tapped button.
      srForgeLive546.querySelectorAll('.srForgeSpeedChip266[data-arg]').forEach(function(chip){
        const key=chip.getAttribute('data-arg');
        const stock=Number(S.accels&&S.accels[key]||0);
        const count=chip.querySelector('b');
        if(count)count.textContent='×'+stock;
        chip.disabled=stock<=0;
      });
    }
  }
  if(srHomeScroll535){
    const host = sc.querySelector(':scope > .pad.mt4');
    if(host){
      host.scrollTop = srHomeScroll535.top;
      host.scrollLeft = srHomeScroll535.left;
      const forge = host.querySelector('#homeForge');
      if(forge) forge.scrollTop = srHomeScroll535.forgeTop;
    }
  }
  attachArena();
  requestAnimationFrame(() => {
    syncEquipPreviewSpacer();
    /* V460 · The destination owns its intro on the first frame after mount.
       This happens before any tap inside that system can occur. */
    checkTutorial(route);
    if (tutorialCurrentKey) updateTutorialGuide();
  });
}

function attachArena() {
  const slot = document.getElementById("arenaSlot");
  if (!slot) return;
  if (!arenaEl) {
    const el = document.createElement("div");
    el.id = "arena";
    mountArena(el);
  }
  if(arenaEl.parentNode!==slot)slot.appendChild(arenaEl);
}

/* =========================================================================
   ACTIONS (delegated click handling)
   ========================================================================= */
/* GO209 laboratory comparison. */
function forgeCompareCardGO209(it,label,drop=false){
 if(!it)return '<section class="srForgeChoiceCardGO209"><small>'+label+'</small><b>Vide</b></section>';
 const rarity=RARITY[it.rarity]||RARITY[String(it.rarity).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g,"_")]||{c:"#9FB0C8",label:String(it.rarity)};
 const color=rarity.c,affixes=(it.affixes||[]).filter(a=>!drop||dropBonus304(a)).map(a=>'<div class="tiny" style="color:'+affixColor(a)+'">'+esc(drop?dropBonus304(a):affixText(a))+'</div>').join("");
 const stats=[['ATQ',it.damage],['PV',it.hp],['Déf.',equipmentDefenseRating(it)]]
  .filter(([,value])=>Number(value)>0)
  .map(([name,value])=>'<div class="kv"><span>'+name+'</span><b>'+fmtEquipStat(value)+'</b></div>').join('');
 return '<section class="srForgeChoiceCardGO209" style="border-color:'+color+'"><small>'+label+'</small><div class="srForgeChoiceArtGO209">'+slotIcon(it.slot,62,it,true)+'</div><b style="color:'+color+'">'+esc(rarity.label)+'</b><span>'+esc(equipmentDisplayName(it))+'</span>'+stats+(affixes?'<details class="srForgeAffixesGO226"><summary>Bonus</summary>'+affixes+'</details>':'')+'</section>';
}
// GO232: compare the actual worn and pending pieces without altering either.
function forgeComparisonGO232(state,item){
 const current=state.equipped[item.slot]||null,trial=Object.assign({},state,{equipped:Object.assign({},state.equipped,{[item.slot]:item})});
 const before=computePower(state),after=computePower(trial),field=ShadowreachForgePrimaryGO230.field(item.slot);
 return {current,before,after,delta:Math.round(after-before),primaryLabel:field==="damage"?"ATQ":"PV",primaryDelta:Number(item[field]||0)-Number(current&&current[field]||0)};
}
function dropBonus304(a){
 if(!a||!Object.hasOwn(AFFIX_BY_KEY,a.key)||!Number.isFinite(Number(a.value))||!Number(a.value))return "";
 // Keep the game's cooldown convention. Already signed values need only one sign.
 return affixText(a).replace(/^[+-]-/,"-");
}
function dropRow304(it,model,fresh){
 if(!it)return '<span class="empty304">Équipé · Case vide</span>';
 const rare=RARITY[it.rarity]||RARITY[String(it.rarity).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g,"_")]||{c:"#9FB0C8",label:String(it.rarity)};
 const delta=model.primaryDelta,field=model.primaryLabel==="ATQ"?"damage":"hp";
 const arrow=fresh&&model.current?(delta>0?'<b class="plus"> ▲</b>':delta<0?'<b class="minus"> ▼</b>':' ='):'';
 const extra=[['ATQ',it.damage],['PV',it.hp],['Déf.',equipmentDefenseRating(it)]]
  .filter(([label,value])=>label!==model.primaryLabel&&Number(value)>0)
  .map(([label,value])=>fmtEquipStat(value)+' '+label).join(' · ');
 const bonuses=(it.affixes||[]).map(dropBonus304).filter(Boolean).map(t=>'<span class="bonus304">'+esc(t)+'</span>').join('');
 const weaponLabel=it.slot==="arme"&&Object.hasOwn(WEAPON_TYPES,it.weaponType)?WEAPON_TYPES[it.weaponType].name:null;
 const lv=weaponLabel?equipmentRomanLevel(it.level):"";
 const title=weaponLabel?weaponLabel+(lv?" · "+lv:""):equipmentDisplayName(it);
 const lootLevel=window.__srPracticeRequested317&&Number.isInteger(it.forgeLootLevel330)&&it.forgeLootLevel330>0?" · Niv. "+it.forgeLootLevel330:"";
 return '<span class="row304'+(weaponLabel?' weaponRow311':'')+'" style="--metal:'+rare.c+'"><span class="compareArt290" aria-hidden="true">'+slotIcon(it.slot,40,it,true)+'</span>'+
  '<span class="info304"><span class="line304"><small>'+(fresh?'Nouveau':'Équipé')+' · '+esc(rare.label)+lootLevel+'</small><strong>'+fmtEquipStat(it[field])+' '+model.primaryLabel+arrow+'</strong></span>'+
  '<b>'+esc(title)+'</b>'+(extra?'<span class="extra305">'+extra+'</span>':'')+bonuses+'</span></span>';
}
function forgeReward361(item,comparison,seq,count){
 const rarity=RARITY[item.rarity]||{c:'#547889',label:'Commun'};
 const field=comparison.primaryLabel==='ATQ'?'damage':'hp';
 const raw=Number(item[field]||0),prev=Number(comparison.current?.[field]||0),diff=raw-prev;
 const bonuses=(item.affixes||[]).map(dropBonus304).filter(Boolean);
 const stat=(comparison.current?'<span class="forgeWas361">'+fmtEquipStat(prev)+'</span><span aria-hidden="true">→</span>':'')+
  '<strong>'+fmtEquipStat(raw)+' '+comparison.primaryLabel+'</strong>'+
  (comparison.current&&diff?'<b class="'+(diff>0?'plus':'minus')+'">'+(diff>0?'+':'')+fmtEquipStat(diff)+'</b>':'');
 const title=equipmentDisplayName(item);
 return '<div class="srForgeChoiceGO209 compareSimple290 dropOnly307 forgeReward361" style="--metal:'+rarity.c+'">'+
  '<div class="forgeRewardTop361"><div class="forgeRewardIcon361" aria-hidden="true">'+slotIcon(item.slot,58,item,true)+'</div>'+
  '<div class="forgeRewardName361"><small>'+esc(rarity.label)+(count>1?' · '+count+' pièces':'')+'</small><b>'+esc(title)+'</b></div></div>'+
  '<div class="forgeRewardStats361" aria-label="'+(comparison.current?'Équipé puis nouvelle pièce':'Nouvelle pièce')+'">'+stat+'</div>'+
  (bonuses.length?'<div class="forgeRewardBonus361">'+bonuses.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>':'')+
  '<div class="srForgeChoiceGridGO209 decisions241">'+
  btn('Équiper',{cls:'green',primary:true,act:'forgeEquipGO209',arg:item.id,arg2:seq})+
  btn('Vendre · '+fmt(ShadowreachForgeFlow.salePrice(item))+' Or',{cls:'dark',act:'forgeSellGO209',arg:item.id,arg2:seq})+'</div></div>';
}
function showForgeResult(res){
 const sold=(Array.isArray(res)?res:[]).filter(r=>r.recycled).reduce((sum,r)=>sum+(Number(r.gold)||0),0);
 if(sold>0)toast("Vente automatique · +"+fmt(sold)+" Or",true);
 const pending=forgePendingGO209(),it=pending[0];if(!it)return;
 const comparison=forgeComparisonGO232(S,it),cur=comparison.current,seq=S.forgeFlowGO208.sequence;
 const buttons=btn(cur?"ÉCHANGER":"ÉQUIPER",{cls:"green",primary:true,act:"forgeEquipGO209",arg:it.id,arg2:seq})+btn("VENDRE · "+fmt(ShadowreachForgeFlow.salePrice(it))+" Or",{cls:"red",act:"forgeSellGO209",arg:it.id,arg2:seq});
 const body=window.__srPracticeRequested317
  ? forgeReward361(it,comparison,seq,pending.length)
  : '<div class="srForgeChoiceGO209 compareSimple290 dropOnly307"><div class="compareBody242">'+
    '<div class="drop303">'+dropRow304(cur,comparison,false)+dropRow304(it,comparison,true)+'</div></div>'+
    '<div class="srForgeChoiceGridGO209 decisions241">'+buttons+'</div></div>';
 openModal(body,'<span class="dropTitle307">Butin de forge</span>');
 const close=document.querySelector('#overlay:has(.dropOnly307) .mhead>.mx');
 if(close){
  const button=document.createElement('button');
  button.type='button';button.className=close.className;button.dataset.act='closeModal';
  button.setAttribute('aria-label','Fermer');button.innerHTML=close.innerHTML;close.replaceWith(button);
 }
 if(typeof window.__srPositionForgeChoiceGO242==="function")window.__srPositionForgeChoiceGO242();
}
function forgeDecisionGO209(id,action,seq){const r=forgeResolveGO209(id,action,seq);if(!r.ok){toast(saveLoadGuardV430.blocked?"Sauvegarde non vérifiée : forge bloquée.":"Décision déjà traitée ou invalide.",false);return;}closeModal();toast((action==="equip"?(r.swappedId?"Échange effectué":"Équipé"):"Vendu")+(r.credited?" · +"+fmt(r.credited)+" Or":""),true);render();if(forgePendingGO209().length)showForgeResult([]);else forgeResumeGO209();}
function showItemDetail(id,slot){const it=S.equipped[slot]||Object.values(S.equipped).find(x=>x&&x.id===id);openModal(it?forgeCompareCardGO209(it,"PORTÉ"):'<p class="center mute">Emplacement vide. Forge une pièce pour l’équiper.</p>',esc(SLOT_LABEL[slot]||"Équipement"));}

/* plain-language description of what each tree effect actually does */
const TREE_EFFECT_INFO = {
  minerai:     "Minerais obtenus (Forge et Raid Minerai)",
  essence:     "Essence animale obtenue",
  skillPts:    "Éclats de Compétence obtenus",
  raidMinerai: "Minerais gagnés spécifiquement au Raid Minerai",
  research:    "Réduit la durée des recherches de l’Arbre",
  forgeTime:   "Réduit le temps d’amélioration de la Forge",
  forgeCost:   "Réduit le coût en Or des améliorations de Forge",
  forgeFree:   "Chance de forger un équipement supplémentaire gratuitement",
  forgeMulti:  "Augmente le nombre de forges lancées en une fois",
  forgeMult:   "Ajoute directement des forges au lot actuel. La Forge part de ×1, donc +2 fait passer ×1 à ×3.",
  hatch_COMMUN: "Réduit le temps d'éclosion des Œufs Communs uniquement",
  hatch_PEU_COMMUN: "Réduit le temps d'éclosion des Œufs Peu communs uniquement",
  hatch_RARE: "Réduit le temps d'éclosion des Œufs Rares uniquement",
  hatch_EPIQUE: "Réduit le temps d'éclosion des Œufs Épiques uniquement",
  hatch_MYTHIQUE: "Réduit le temps d'éclosion des Œufs Mythiques uniquement",
  hatch_ANCESTRAL: "Réduit le temps d'éclosion des Œufs Ancestraux uniquement",
  hatch_LEGENDAIRE: "Réduit le temps d'éclosion des Œufs Légendaires uniquement",
  hatch_DIVIN: "Réduit le temps d'éclosion des Œufs Divins uniquement",
  petDmg:      "Dégâts apportés par le Familier actif",
  eggFree:     "Chance d’obtenir un Œuf supplémentaire gratuitement",
  eggSlot:     "Ajoute un emplacement d’éclosion permanent",
  skillTime:   "Réduit les temps liés aux améliorations de Compétences",
  skillDmg:    "Dégâts infligés par les Compétences",
  skillFree:   "Chance de double invocation de Compétence",
  accel:       "Efficacité des runes sur le coût de fin immédiate",
  afk:         "Durée maximale d'accumulation de la Récolte automatique",
  afkGold:      "Augmente uniquement le rendement horaire d’Autonomie en Or, jusqu’à 20 %/h",
  afkMinerai:   "Augmente uniquement le rendement horaire d’Autonomie en Minéraux, jusqu’à 20 %/h",
  afkEssence:   "Augmente uniquement le rendement horaire d’Autonomie en Essence, jusqu’à 20 %/h",
  afkEclat:     "Augmente uniquement le rendement horaire d’Autonomie en Étincelles, jusqu’à 20 %/h",
  harvestEff:  "Quantité de ressources produites par la Récolte automatique",
  mast_arme:       "Dégâts apportés par ton Arme",
  mast_gants:      "Dégâts apportés par tes Gants",
  mast_collier:  "Dégâts apportés par ton Collier",
  mast_anneau:   "Dégâts apportés par ton Anneau",
  mast_ceinture: "Santé apportée par ta Ceinture",
  mast_casque:     "Santé apportée par ton Casque",
  mast_armure:     "Santé apportée par ton Armure",
  mast_bottes:     "Santé apportée par tes Chaussures",
  raidKey:     "+1 clé quotidienne, à attribuer au Raid de ton choix",
};
/* format one level's worth of this node's effect */
/* Cost families carry a negative `per` (-5% total means per = -1), so the old
   unconditional sign prefix printed "--2%". A value that is already signed
   prints itself; only the families whose number is positive but means a
   reduction still need the minus put in front. */
function treeEffectValue(node, level) {
  const v = treeEffectivePer(node) * level;
  if (node.effect === "forgeMult") return level > 0 ? "+" + v + (v > 1 ? " forges" : " forge") : "—";
  if (node.unit === "×") return "×" + (RULES.FORGE_BATCH_BASE + v);
  if (node.unit === "") return level > 0 ? "Actif" : "—";
  const r = Math.round(v * 100) / 100;
  /* The sign comes from the number itself and nothing else. The three cost
     families carry a negative `per` and read as -5%; everything else is a gain
     and reads as +. Speed families are written +20% and +50% in the list, so
     they must show that way -- section 12 is explicit that none of these are
     ever to be presented as a penalty, even though the engine spends them as
     time cuts. */
  if (node.unit === "h") return (r < 0 ? "" : "+") + r + " h";
  return (r < 0 ? "" : "+") + r + node.unit;
}

/* Inspection popup — opens for EVERY node, bought or not, so the player can
   always see what a node does before spending anything on it. */
function showTreeNode(id) {
  const node = TREE_BY_ID[id];
  if (!node) return;
  const lv = treeLv(S, id);
  const maxed = lv >= node.max;
  const busy = S.tree.active === id;
  const otherBusy = !!S.tree.active && !busy;
  const reqOk = treeReqOk(S, node);
  const price = maxed ? null : treeNextCost(S, node);
  const afford = maxed ? false : treeAfford(S, node);
  const dur = maxed ? 0 : treeTime(S, node, lv + 1);
  const col = node.color;

  const missing = node.req.filter((r) => treeLv(S, r) < 1)
    .map((r) => (TREE_BY_ID[r] || {}).label || r);
  const reqNames = node.req.map((r) => {
    const q = TREE_BY_ID[r];
    const ok = treeLv(S, r) >= 1;
    return '<span class="row gap4 tiny b" style="color:' + (ok ? "var(--greenLit)" : "var(--textMute)") + '">' +
      ic(ok ? "check" : "lock", 10) + esc(q ? q.label : r) + " ≥ 1</span>";
  }).join("");

  // headline: what you have now, and what the next level makes it
  const nowTxt = treeEffectValue(node, lv);
  const nextTxt = maxed ? nowTxt : treeEffectValue(node, lv + 1);
  const branchTotal = treeSum(S, node.effect);

  let action, note = "";
  if (maxed) {
    action = btn("Niveau maximum", { cls: "ghost", small: true, dis: true });
    note = "Ce bonus est entièrement débloqué.";
  } else if (busy) {
    action = S.tree.activeEnd<=Date.now()?btn("Récupérer",{cls:"green",small:true,act:"collectResearch"}):runeFinishButtonGO130("tree");
    note = "Termine ou accélère cette recherche depuis l’Arbre.";
  } else if (!reqOk) {
    action = btn(ic("lock", 13) + "Verrouillé", { cls: "ghost", small: true, dis: true });
    note = "Requiert d’abord : " + missing.join(", ") + ".";
  } else if (otherBusy) {
    action = btn("Une recherche est déjà active", { cls: "ghost", small: true, dis: true });
    note = "Une seule recherche à la fois.";
  } else if (!afford) {
    action = btn(ic("chart", 13) + "Rechercher · " + price.amount + " PE",
      { cls: "purple", small: true, dis: true });
    note = "Il te manque " + (price.amount - (S.pe || 0)) + " PE — gagne-en au Raid Évolution.";
  } else {
    action = btn(ic("chart", 13) + "Rechercher · " + price.amount + " PE",
      { cls: "purple", small: true, act: "research", arg: id });
  }

  openModal(
    '<div class="row gap10" style="margin-bottom:10px">' +
      '<div class="imini" style="width:44px;height:44px;background:linear-gradient(180deg,' + shade(col, 18) + "," +
        shade(col, -40) + ');border-color:' + col + ';box-shadow:0 0 12px ' + col + '4d">' + ic(node.icon, 25) + "</div>" +
      '<div class="flex1"><div class="bb" style="font-size:14px;color:' + col + '">' + esc(node.label) + "</div>" +
      '<div class="row gap4 mt6" style="flex-wrap:wrap"><span class="pill">' + esc(node.sect) + "</span>" +
      '<span class="pill" style="color:' + nodeType(node).c + ";border-color:" + nodeType(node).c +
        '99">' + ic(nodeType(node).icon, 10) + nodeType(node).label + "</span>" +
      '<span class="pill" style="color:' + (maxed ? "var(--greenLit)" : "var(--text)") +
        ";border-color:" + (maxed ? "#3FB950" : "#33486F") + '">' + lv + " / " + node.max + "</span></div></div></div>" +

    '<div class="notice" style="border-left-color:' + col + '">' +
      esc(TREE_EFFECT_INFO[node.effect] || node.label) + "</div>" +

    '<div class="mt10">' + meter((lv / node.max) * 100, maxed ? C.green : col, lv + " / " + node.max) + "</div>" +

    '<div class="card mt10" style="padding:9px 11px">' +
      '<div class="kv"><span class="dim">Effet actuel</span><b>' + nowTxt + "</b></div>" +
      (maxed ? "" : '<div class="kv"><span class="dim">' +
        (busy ? "À la fin de la recherche" : "Après cette recherche") + "</span>" +
        '<b style="color:var(--greenLit)">' + nextTxt + "</b></div>") +
      '<div class="kv"><span class="dim">Maximum (' + node.max + " niv.)</span><b style=\"color:var(--goldLit)\">" +
        treeEffectValue(node, node.max) + "</b></div>" +
      (node.effect !== "raidKey" && node.effect !== "eggSlot"
        ? '<div class="kv"><span class="dim">Total de la branche</span><b style="color:var(--goldLit)">' +
          (node.effect === "forgeMult"
            ? "+" + (Math.round(branchTotal * 10) / 10) + " · Forge ×" + forgeBatch(S)
            : (Math.round(branchTotal * 10) / 10) + (node.unit === "h" ? " h" : node.unit === "×" ? "" : "%")) +
          "</b></div>"
        : "") +
      (maxed ? ""
        : busy
          // already running: the cost is spent, what matters is the countdown
          ? '<div class="kv"><span class="dim">Temps restant</span><b class="row gap4" style="color:var(--goldLit)">' +
            ic("clock", 12) + fmtTime(Math.max(0, (S.tree.activeEnd - Date.now()) / 1000)) + "</b></div>"
          : '<div class="kv"><span class="dim">Coût</span><b class="row gap4" style="color:' +
            (afford ? "var(--goldLit)" : "var(--textMute)") + '">' +
            ic("chart", 12) + price.amount + " PE</b></div>" +
          // section 27: no invented timer on nodes that do not research
          (dur > 0 ? '<div class="kv"><span class="dim">Durée</span><b class="row gap4">' +
            ic("clock", 12) + fmtDur(dur) + "</b></div>" : "")) +
    "</div>" +

    (node.req.length
      ? '<div class="mt10"><div class="mute tiny b" style="letter-spacing:.6px;margin-bottom:5px">PRÉREQUIS</div>' +
        '<div class="row gap8" style="flex-wrap:wrap">' + reqNames + "</div></div>"
      : "") +

    (note ? '<div class="mute tiny mt10" style="line-height:1.5">' + note + "</div>" : "") +

    '<div class="col gap6 mt10">' + action +
      btn("Fermer", { cls: "dark", small: true, act: "closeModal" }) + "</div>",
    esc(node.label));
}

/* Summon results as framed cards, mirroring the sheet RESULTAT D INVOCATION */
function ensureEggRevealStyleV397() {
  if (document.getElementById("srEggRevealV397Style")) return;
  const st = document.createElement("style");
  st.id = "srEggRevealV397Style";
  st.textContent = [
    ".srEggRevealV397{text-align:center;padding:8px 2px 2px}",
    ".srEggRevealHeroV397{position:relative;height:178px;display:grid;place-items:center;overflow:hidden;border-radius:18px;background:radial-gradient(circle at 50% 48%,var(--eggGlow) 0%,#101a2c 42%,#08111f 76%);border:1px solid var(--eggLine)}",
    ".srEggRevealHaloV397{position:absolute;width:138px;height:138px;border-radius:50%;background:var(--eggGlow);filter:blur(18px);opacity:.72;animation:srEggPulseV397 1.4s ease-in-out infinite alternate}",
    ".srEggRevealImgV397{position:relative;width:108px;height:108px;object-fit:contain;filter:drop-shadow(0 12px 10px #0009);animation:srEggFloatV397 1.8s ease-in-out infinite}",
    ".srEggRevealFallbackV397{position:relative;font-size:74px;filter:drop-shadow(0 10px 10px #0009);animation:srEggFloatV397 1.8s ease-in-out infinite}",
    ".srEggRevealRareV397{margin-top:10px;font:900 16px Georgia,serif;letter-spacing:1px}",
    ".srEggRevealMasteryV397{margin:8px auto 0;display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border-radius:999px;border:1px solid #ffc29b66;background:#ffc29b14;color:#ffd3b7;font-weight:900;font-size:11px}",
    ".srEggRevealGridV397{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:10px}",
    ".srEggRevealMiniV397{position:relative;width:42px;height:48px;border-radius:10px;border:1px solid var(--miniC);background:#091323;padding:4px;box-sizing:border-box}",
    ".srEggRevealMiniV397 img{width:100%;height:100%;object-fit:contain}",
    ".srEggRevealFreeV397{position:absolute;right:-4px;top:-5px;border-radius:999px;background:#57e07a;color:#07140b;font:900 7px system-ui;padding:2px 4px;border:1px solid #a2ffb6}",
    "@keyframes srEggFloatV397{0%,100%{transform:translateY(4px) scale(.97)}50%{transform:translateY(-5px) scale(1.04)}}",
    "@keyframes srEggPulseV397{from{transform:scale(.85);opacity:.45}to{transform:scale(1.1);opacity:.8}}",
    "@media(prefers-reduced-motion:reduce){.srEggRevealImgV397,.srEggRevealFallbackV397,.srEggRevealHaloV397{animation:none}}"
  ].join("");
  document.head.appendChild(st);
}
/* GO173: reveal the actual collected pet, never roll or grant a second pet. */
function newCollectedPetGO173(before,pets){
 const added=(pets||[]).filter(p=>p&&p.id!=null&&!before.has(p.id));
 return added.length===1?added[0]:null;
}
function showHatchedPetGO173(p){
 const rarity=RARITY[p.rarity],species=petSpecies(p),element=petElement(p);
 const color=rarity?rarity.c:"#FFC29B",art=petArt(p);
 openModal('<section class="srHatchRevealGO173 srPetRevealGO194" style="--hatchColor:'+color+'"><div class="srHatchStageGO173"><div class="srHatchRingGO173" aria-hidden="true"></div>'+(art?'<img class="srHatchArtGO173" src="'+esc(art)+'" alt="">':ic("paw",48))+'</div><h3>'+esc(species.label)+'</h3><div class="srHatchRarityGO173">'+esc(rarity?rarity.label:p.rarity)+'</div><p style="color:'+element.c+'">'+ic(element.icon,14)+' '+esc(element.label)+'</p><p class="mute small">Familier ajouté à ta collection.</p>'+btn("Continuer",{cls:"green",act:"closeModal"})+'</section>',"Éclosion réussie");
}
/* GO174: show only the familiar created by the existing fusion operation. */
function petFusionRevealGO174(before,pets,result,source,order){
 if(!result||!result.ok)return null;
 const rank=order.indexOf(source),p=newCollectedPetGO173(before,pets);
 return rank>=0&&rank+1<order.length&&p&&p.rarity===order[rank+1]?p:null;
}
function showFusedPetGO174(p,source,refund){
 const rarity=RARITY[p.rarity],previous=RARITY[source],species=petSpecies(p),element=petElement(p);
 const color=rarity?rarity.c:"#FFC29B",art=petArt(p);
 openModal('<section class="srHatchRevealGO173 srFusionRevealGO174 srPetRevealGO194" style="--hatchColor:'+color+'"><div class="srHatchStageGO173"><div class="srHatchRingGO173" aria-hidden="true"></div>'+(art?'<img class="srHatchArtGO173" src="'+esc(art)+'" alt="">':ic("paw",48))+'</div><h3>'+esc(species.label)+'</h3><div class="srFusionRarityGO174"><span>'+esc(previous?previous.label:source)+'</span><span aria-hidden="true">→</span><strong class="srHatchRarityGO173">'+esc(rarity?rarity.label:p.rarity)+'</strong></div><p style="color:'+element.c+'">'+ic(element.icon,14)+' '+esc(element.label)+'</p>'+(refund>0?'<p class="mute small">+'+fmt(refund)+' 🍎 remboursées</p>':'')+btn("Continuer",{cls:"green",act:"closeModal"})+'</section>',"Fusion réussie");
}
/* GO175: evolution feedback uses the actual before/after mount values. */
function mountEvolutionRevealGO175(before,after,ok){
 if(!ok||!before||!after||before.id!==after.id||!after.owned||after.stars!==before.stars+1||!Number.isFinite(before.bonus)||!Number.isFinite(after.bonus))return null;
 return {id:after.id,from:before.stars,to:after.stars,delta:after.bonus-before.bonus,remaining:after.copies};
}
function showMountEvolutionGO175(m,result){
 const rarity=RARITY[m.rarity],color=rarity?rarity.c:"#FFC29B";
 const stars=n=>Array.from({length:3},(_,i)=>i<n?"★":"☆").join("");
 openModal('<section class="srHatchRevealGO173 srMountEvolutionGO175" style="--hatchColor:'+color+'"><div class="srHatchStageGO173"><div class="srHatchRingGO173" aria-hidden="true"></div><div class="srMountArtGO175">'+mountPortraitGO127(m,152)+'</div></div><h3>'+esc(m.name)+'</h3><div class="srFusionRarityGO174"><span>'+stars(result.from)+'</span><span aria-hidden="true">→</span><strong class="srHatchRarityGO173">'+stars(result.to)+'</strong></div><p>Bonus en duel : +'+fmt(result.delta)+' points</p><p class="mute small">Doublons restants : '+result.remaining+'</p>'+btn("Continuer",{cls:"green",act:"closeModal"})+'</section>',"Monture évoluée");
}
function showEggSummonResult(results) {
  if (!results || !results.length) return;
  ensureEggRevealStyleV397();
  const rank = (r) => Math.max(0, PET_RARITY_ORDER.indexOf(r.rarity));
  const hero = results.slice().sort((a,b) => rank(b) - rank(a))[0];
  const rc = (RARITY[hero.rarity] && RARITY[hero.rarity].c) || "#FFC29B";
  const art = ASSETS["egg_" + String(hero.rarity).toLowerCase()];
  const freeCount = results.filter((r) => r.free).length;
  const minis = results.length > 1 ? '<div class="srEggRevealGridV397">' + results.map((r) => {
    const c = (RARITY[r.rarity] && RARITY[r.rarity].c) || "#FFC29B";
    const a = ASSETS["egg_" + String(r.rarity).toLowerCase()];
    return '<div class="srEggRevealMiniV397" style="--miniC:' + c + '">' +
      (a ? '<img src="' + a + '">' : '<div style="font-size:25px;line-height:38px">🥚</div>') +
      (r.free ? '<span class="srEggRevealFreeV397">DOUBLE</span>' : '') + '</div>';
  }).join("") + '</div>' : '';
  openModal(
    '<div class="srEggRevealV397">' +
      '<div class="srEggRevealHeroV397" style="--eggGlow:' + rc + '55;--eggLine:' + rc + '99">' +
        '<div class="srEggRevealHaloV397"></div>' +
        (art ? '<img class="srEggRevealImgV397" src="' + art + '">' : '<div class="srEggRevealFallbackV397">🥚</div>') +
      '</div>' +
      '<div class="srEggRevealRareV397" style="color:' + rc + '">' + esc(RARITY[hero.rarity].label) + '</div>' +
      '<div class="mute small mt4">' + results.length + ' œuf' + (results.length>1?'s':'') + ' obtenu' + (results.length>1?'s':'') +
        (freeCount ? ' · <b style="color:#57E07A">+' + freeCount + ' double' + (freeCount>1?'s':'') + '</b>' : '') + '</div>' +
      '<div class="srEggRevealMasteryV397">★ +' + results.length + ' Maîtrise Familier</div>' +
      minis +
      '<div class="mt12">' + btn("Continuer", { cls:"green", act:"closeModal" }) + '</div>' +
    '</div>',
    results.length > 1 ? "Invocation d’Œufs" : "Œuf obtenu");
}

/* GO156: group duplicate summons for display only; never change inventory. */
/* GO163: the starter's free roll is concatenated with paid rolls, which
   drops the custom array property. Read actual upgrade results instead. */
function skillSummonPowerGainGO163(results){
 if(!Array.isArray(results))return 0;
 const gains=results.filter(r=>r&&r.dup&&r.leveled).map(r=>Number(r.globalPowerGain));
 return gains.reduce((sum,g)=>sum+(Number.isFinite(g)&&g>0?g:0),0);
}
function summarizeSkillSummonsGO156(results){
 const rows=new Map();
 for(const r of results||[]){
  if(!r||typeof r.id!=="string")continue;
  let row=rows.get(r.id);
  if(!row){row={id:r.id,rarity:r.rarity,rolls:0,isNew:false,firstLevel:r.dup?r.beforeLevel:1,lastLevel:r.dup?r.afterLevel:1,upgrades:0,power:0,count:0,need:null};rows.set(r.id,row);}
  row.rolls++;
  if(!r.dup){row.isNew=true;row.lastLevel=1;}
  else {
   row.lastLevel=r.afterLevel;row.count=r.count;row.need=r.need;
   if(r.leveled){row.upgrades+=Math.max(0,r.afterLevel-r.beforeLevel);row.power+=Math.max(0,Number(r.globalPowerGain)||0);}
  }
 }
 return [...rows.values()].sort((a,b)=>Number(b.upgrades>0)-Number(a.upgrades>0)||Number(b.isNew)-Number(a.isNew)||RARITY_ORDER.indexOf(b.rarity)-RARITY_ORDER.indexOf(a.rarity));
}
/* GO171: presentation-only, using the final result counts and existing level rule. */
function skillSummonProgressGO171(row,dupesNeeded,maxLevel){
 const level=Math.max(1,Math.floor(Number(row.lastLevel)||1));
 if(row.need===0||level>=maxLevel)return {max:true,count:0,need:0,pct:100};
 const fallback=row.need==null?dupesNeeded(level):row.need;
 const need=Number(fallback);
 if(!Number.isFinite(need)||need<=0)return null;
 const raw=Number(row.count),count=Number.isFinite(raw)?Math.min(need,Math.max(0,Math.floor(raw))):0;
 return {max:false,count,need,pct:100*count/need};
}
function showSkillResult(res) {
 const rows=summarizeSkillSummonsGO156(res);
 if(!rows.length)return;
 const news=rows.filter(r=>r.isNew).length,ups=rows.reduce((n,r)=>n+r.upgrades,0),totalPower=rows.reduce((n,r)=>n+r.power,0);
 const card=(r,i)=>{
  const def=SKILL_BY_ID[r.id],rar=RARITY[r.rarity],col=rar?rar.c:"#aeb9ce",cat=def?SKILL_CATS[def.cat]:null;
  const type=r.upgrades?"upgrade":r.isNew?"new":"duplicate";
  const state=skillSummonProgressGO171(r,skillDupesNeeded,RULES.SKILL_MAX_LEVEL);
  const progress=!state?'':state.max?'<small class="srSummonMaxGO171">Niveau maximum</small>':'<div class="srSummonProgressGO156" role="progressbar" aria-label="Doublons" aria-valuenow="'+state.count+'" aria-valuemax="'+state.need+'" aria-valuemin="0"><i style="width:'+state.pct+'%"></i></div><small>'+state.count+' / '+state.need+' doublons</small>';
  const levels=r.upgrades?'<span class="srSummonOldGO171">Niv. '+r.firstLevel+'</span><span aria-hidden="true" class="srSummonArrowGO171">→</span><strong class="srSummonNewGO171">Niv. '+r.lastLevel+'</strong>':r.isNew?'Nouvelle compétence · Niv. 1':'Niv. '+r.lastLevel;
  return '<article class="resItem srSummonCardGO156" data-summon-kind="'+type+'" data-summon-rarity="'+esc(r.rarity||"")+'" style="--rc:'+col+';--delay:'+Math.min(i*65,390)+'ms"><div class="srSummonIconGO156">'+ic(def?def.icon:"sparkle",30)+'</div><div class="srSummonBodyGO156"><div class="srSummonNameGO156">'+esc(def?def.name:r.id)+' <span>×'+r.rolls+'</span></div><small>'+esc(rar?rar.label:r.rarity||"")+(cat?' · '+esc(cat.label):'')+'</small><div class="srSummonLevelGO156">'+levels+'</div>'+progress+(r.power>0?'<small class="srSummonGainGO156">+'+fmt(r.power)+' puissance globale</small>':'')+'</div><span class="srSummonBadgeGO156">'+(r.upgrades?'+'+r.upgrades+' NIV.':r.isNew?'NOUVEAU':'DOUBLON')+'</span></article>';
 };
 openModal('<section class="srSummonGO156"><div class="center">'+ic("sparkle",32)+'</div><div class="modalT">INVOCATION</div><div class="srSummonSummaryGO156"><b>'+res.length+' obtenue'+(res.length>1?'s':'')+'</b><b>'+news+' nouvelle'+(news>1?'s':'')+'</b><b>'+ups+' niveau'+(ups>1?'x':'')+' gagné'+(ups>1?'s':'')+'</b></div>'+(totalPower>0?'<div class="srSummonTotalGO156">+'+fmt(totalPower)+' puissance globale</div>':'')+'<div class="resGrid srSummonListGO156">'+rows.map(card).join("")+'</div>'+(res.some(r=>r.id===window.__srFirstSkillPending338?.()&&!r.dup)?
   '<p style="font-size:13px">Ta compétence est déjà équipée. Essaie de la lancer toi-même.</p>'+btn("Essayer en combat",{cls:"purple",act:"firstSkillTry338"}):
   btn("Continuer",{cls:"purple",act:"closeModal"}))+'</section>',"Résultat d’invocation");
}
function skillPowerTransitionText(pv) {
  if (!pv) return "";
  return "Puissance " + fmt(pv.before) + " → " + fmt(pv.after) +
    " (" + (pv.delta > 0 ? "+" : "") + fmt(pv.delta) + ")";
}
function announceSkillPowerChange(r, label) {
  if (!r) return;
  toast(label || "Compétence modifiée", r.delta >= 0, skillPowerTransitionText(r));
}
function showSkillSlotPicker(idx) {
  if(window.__srPracticeRequested317&&(!Number.isInteger(idx)||idx<0||idx>=skillSlotCount(S)))return;
  const owned = SKILL_DEFS.filter((d) => S.skills[d.id]);
  const powerLine = (pv) => {
    if (!pv) return "";
    const col = pv.delta > 0 ? "var(--greenLit)" : pv.delta < 0 ? "var(--redLit)" : "var(--textMute)";
    return '<div class="tiny b mt2" style="color:' + col + '">' + skillPowerTransitionText(pv) + "</div>";
  };
  const rows = owned.map((d) => {
    const pv = typeof skillEquipPowerPreview === "function" ? skillEquipPowerPreview(idx, d.id) : null;
    return '<div class="itemRow" style="border-left-color:' + d.color + ';cursor:pointer" data-act="setSkill" data-arg="' + idx +
      '" data-arg2="' + d.id + '">' +
      '<div class="imini" style="width:32px;height:32px;background:linear-gradient(180deg,' + shade(d.color, 18) + "," +
      shade(d.color, -38) + ');border-color:' + d.color + '">' + ic(d.icon, 20) + "</div>" +
      '<div class="flex1">' +
      '<div class="b small">' + d.name + '</div><div class="mute tiny b">Niv.' + S.skills[d.id].level + " · CD " + d.cd + "s</div>" +
      powerLine(pv) + "</div>" +
      (S.skillSlots[idx] === d.id ? '<span class="pill" style="color:var(--greenLit);border-color:#3FB950">Actuelle</span>'
        : ic("chevron", 11)) + "</div>";
  }).join("");
  const removePreview = S.skillSlots[idx] && typeof skillEquipPowerPreview === "function"
    ? skillEquipPowerPreview(idx, null) : null;
  openModal((owned.length === 0 ? '<div class="dim small center" style="margin-bottom:12px">Aucune compétence possédée.</div>'
      : '<div class="scroller">' + rows + "</div>") +
    '<div class="col gap6 mt10">' +
      (S.skillSlots[idx] ? btn("Vider l'emplacement" + (removePreview ? " · " + skillPowerTransitionText(removePreview) : ""),
        { cls: "dark", small: true, act: "setSkill", arg: idx, arg2: "" }) : "") +
      btn("Fermer", { cls: "ghost", small: true, act: "closeModal" }) + "</div>",
    "Emplacement " + (idx + 1));
}

function showRaidResult(r) {
  const meta = RAIDS[r.raidId];
  const col = r.won ? C.gold : C.red;
  const pay = (r.reward && typeof r.reward === "object") ? r.reward : { gross: Number(r.reward) || 0, credited: Number(r.reward) || 0, repaid: 0 };
  const rewardLine = pay.repaid > 0
    ? 'Récompense produite : <b style="color:' + meta.color + '">+' + fmt(pay.gross) + " " + meta.reward + '</b><br>' +
      '<span style="color:var(--goldLit)">Ajustement de progression : -' + fmt(pay.repaid) + " " + meta.reward + '</span><br>' +
      (pay.credited > 0 ? 'Crédité : <b style="color:' + meta.color + '">+' + fmt(pay.credited) + " " + meta.reward + '</b><br>' : '')
    : 'Récompense : <b style="color:' + meta.color + '">+' + fmt(pay.credited) + " " + meta.reward + '</b><br>';
  openModal('<div class="center">' + ic(r.won ? "trophy" : "skull", 40) + "</div>" +
    '<div class="modalT mt6" style="color:' + (r.won ? "var(--goldLit)" : "var(--redLit)") +
      ';text-shadow:0 2px 0 #000,0 0 18px ' + col + '80">' + (r.won ? "VICTOIRE" : "DÉFAITE") + "</div>" +
    '<div class="dim small center" style="margin-bottom:12px;line-height:1.55">' + meta.name + " · niveau " + raidLevelLabel(r.level) + "<br>" +
    (r.won ? rewardLine + (r.level >= RULES.RAID_MAX_LEVEL ? "Palier maximum " + raidLevelLabel(RULES.RAID_MAX_LEVEL) + " atteint." : "Niveau de raid suivant débloqué.")
      : "Aucune clé consommée. Renforce ton personnage et réessaie.") + "</div>" +
    btn("Continuer", { cls: r.won ? "green" : "ghost", act: "closeRaid" }),
    r.won ? "Raid terminé" : "Raid échoué");
}

function showMegaResult(r) {
  const def = bossFor(r.floor);
  const won = !!r.won;
  openModal('<div class="center">' + ic(won ? "trophy" : "skull", 40) + "</div>" +
    '<div class="modalT mt6" style="color:' + (won ? "var(--goldLit)" : "var(--redLit)") + '">' +
      (won ? "VICTOIRE" : "DÉFAITE") + "</div>" +
    '<div class="dim small center" style="margin-bottom:12px;line-height:1.6">Méga niveau ' + megaLevelForFloor(r.floor) +
      " · Méga-" + esc(def.name) + "<br>Référence : Boss normal étage " + fmtInt(r.floor) + " · puissance ×10<br>" +
      (won && r.firstClear
        ? 'Première victoire : <b style="color:#A9E06F">+' + fmt(r.apples) + " 🍎</b>" +
          (r.accel ? '<br><b style="color:var(--goldLit)">' + esc(runeRewardLabelGO130(r.accel.key,r.accel.qty)) + "</b> (×2 Boss normal)" : "") +
          "<br>Récompense enregistrée définitivement."
        : won ? "Méga-Boss déjà vaincu : <b>0 Pomme</b>."
        : "Aucune clé ni récompense perdue. Renforce-toi et réessaie.") + "</div>" +
    btn("Continuer", { cls: won ? "green" : "ghost", act: "closeMega" }),
    won ? "Méga-Boss vaincu" : "Méga Boss échoué");
}

function askReset() {
  openModal('<div class="center">' + ic("trash", 34) + "</div>" +
    '<div class="dim small center mt6" style="margin-bottom:14px;line-height:1.55">Toute la progression locale sera effacée : ' +
    "niveau, étage, équipement, compétences, familiers et ascension. <b>Action irréversible.</b></div>" +
    '<div class="row gap6">' + btn("Annuler", { cls: "ghost", act: "closeModal" }) +
    btn("Tout effacer", { cls: "red", act: "doReset" }) + "</div>", "Réinitialiser ?");
}

// SANCTUARY_DRAG_MERGE_V34
function sanctMergeDrop(from,to){
  if(window.__SHADOWREACH_SANCTUARY_PAUSED===true)return false;
  const st=sanctMergeState();from=Number(from);to=Number(to);
  if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=st.mergeBoard.length||to>=st.mergeBoard.length||from===to)return false;
  const src=st.mergeBoard[from],dst=st.mergeBoard[to];if(!src)return false;
  if(dst&&dst!==src){toast("Deux couleurs identiques sont nécessaires");return false;}
  const next=dst?sanctMergeNext(src):null;
  if(dst&&!next){toast("Divin est la rareté maximale");return false;}
  const oldBoard=st.mergeBoard.slice(),oldLocks=Object.assign({},st.mergeLockedSlots||{});
  const oldFusions=Number(st.mergeFusions)||0,oldTotal=Number(st.fusions)||0;
  const oldAudit=st.mergeLastPurchaseAudit?Object.assign({},st.mergeLastPurchaseAudit):null;
  const oldSelected=st.mergeSelected;
  try{
    if(!dst){
      st.mergeBoard[to]=src;st.mergeBoard[from]=null;
      if(st.mergeLockedSlots){st.mergeLockedSlots[to]=!!st.mergeLockedSlots[from];delete st.mergeLockedSlots[from];}
      if(st.mergeLastPurchaseAudit){
        st.mergeLastPurchaseAudit.lastMove='Case '+(from+1)+' vers '+(to+1)+' : '+src;
        st.mergeLastPurchaseAudit.lastMoveAt=Date.now();
        if(Number(st.mergeLastPurchaseAudit.slot)===from)st.mergeLastPurchaseAudit.slot=to;
      }
    }else{
      st.mergeBoard[from]=null;st.mergeBoard[to]=next;
      if(st.mergeLockedSlots){delete st.mergeLockedSlots[from];delete st.mergeLockedSlots[to];}
      st.mergeFusions=oldFusions+1;st.fusions=oldTotal+1;
      if(st.mergeLastPurchaseAudit&&[from,to].includes(Number(st.mergeLastPurchaseAudit.slot))){
        st.mergeLastPurchaseAudit.lastRemoval='Fusion manuelle';st.mergeLastPurchaseAudit.removedAt=Date.now();
      }
    }
    st.mergeSelected=-1;dirty=true;
    if(st.mergeBoard.length!==oldBoard.length||st.mergeBoard[to]!== (dst?next:src)||
      st.mergeBoard.filter(Boolean).length!==oldBoard.filter(Boolean).length-(dst?1:0))throw Error('Intégrité du plateau');
    if(typeof saveNow==='function'&&saveNow()===false)throw Error('Sauvegarde refusée');
  }catch(err){
    st.mergeBoard=oldBoard;st.mergeLockedSlots=oldLocks;
    st.mergeFusions=oldFusions;st.fusions=oldTotal;st.mergeSelected=oldSelected;
    if(oldAudit)st.mergeLastPurchaseAudit=oldAudit;
    dirty=true;toast('Action annulée : '+(err&&err.message||'erreur'));render();return false;
  }
  if(dst){sanctMergeDiscover(st,next);if(navigator.vibrate)try{navigator.vibrate(20);}catch(_){}
    toast(SANCT_MERGE_NAME[src]+' + '+SANCT_MERGE_NAME[src]+' → '+SANCT_MERGE_NAME[next],true);}
  render();return true;
}

const ACT = {
  forgeEquipGO209: (id,seq)=>forgeDecisionGO209(id,"equip",seq),
  forgeSellGO209: (id,seq)=>forgeDecisionGO209(id,"sell",seq),
  forgeReviewGO209: ()=>showForgeResult([]),
  tutorialOk: () => dismissTutorial(),
  tutorialNext: () => tutorialNext(),
  researchFinished: (a) => showResearchFinished(a),
  eggFinished: (a) => { nav("familiers"); setTimeout(() => showEggFinished(a), 30); },
  collectEggPopup: (a) => { collectEgg(a); closeModal(); rewardPop("Œuf éclos", "Nouveau familier obtenu.", false); scheduleRender(); },
  collectResearchPopup: () => { collectResearch(); closeModal(); rewardPop("Amélioration récupérée", "Le bonus de l’Arbre est maintenant actif.", false); scheduleRender(); },
  goTreeFromNotice: (a) => { closeModal(); nav("arbre"); setTimeout(() => showTreeNode(a), 40); },
  goalUnlockInfo: () => {
    const u = nextUnlockGoal(S);
    if (!u) return;
    openModal('<div class="modalT">' + esc(u.title) + '</div>' +
      '<div class="card mt8"><div class="b small">Déblocage · ' + esc(u.note) + '</div>' +
      '<div class="mute small mt6">' + esc(u.detail) + '</div>' +
      '<div class="goalBar mt8"><i style="width:' + goalProgressPct(u) + '%"></i></div>' +
      '<div class="goalMeta"><span>' + Math.floor(u.now) + ' / ' + Math.floor(u.max) + '</span><b>' + goalProgressPct(u) + '%</b></div></div>' +
      btn('Compris',{cls:'blue',act:'closeModal'}));
  },
  go: (a) => nav(a),
  goModal: (a) => { closeModal(); nav(a); },
  harvest: () => showHarvestModal(),
  ascendAsk: (a) => showAscendModal(a),
  ascendDo: (a) => {
    const r = doAscendMastery(a);
    closeModal();
    if (!r.ok) {
      if(r.reason==="forge-pending"){toast("Termine tes décisions de forge avant l’Ascension.",false);return;}
      toast(a === "pet" && starsOf(S, "pet") >= PET_ASCEND_MAX_STARS
        ? "Ascension Familier déjà au maximum" : "Maîtrise pas encore au maximum");
      return;
    }
    const cfg = ASCENSION[a];
    toast("Ascension " + cfg.label + " ★ " + r.stars + " — base ×" + ascendPowerMul(r.stars, a) +
      (r.appleRefund ? " · +" + fmt(r.appleRefund) + " 🍎 remboursées" : ""), true);
  },
  resInfo: (a) => showResourceInfo(a),
  statInfo: (a) => showStatInfo(a),
  harvestClaim: () => {
    let got = null;
    update((st) => { got = harvestClaim(st); });
    if (!got) return;
    const bits = [];
    if (got.minerai) bits.push(fmt(got.minerai) + " Minerai");
    if (got.essence) bits.push(fmt(got.essence) + " Essence");
    if (got.eclat) bits.push(fmt(got.eclat) + " Compét.");
    if (got.gold) bits.push(fmt(got.gold) + " Or");
    toast(bits.length ? "+" + bits.join(" · ") : "Rien à réclamer", bits.length > 0);
    closeModal();
  },
  back: () => nav(TAB_IDS.includes(route) ? "accueil" : "accueil"),
  dismissRecommendation: (kind, token) => {
    update((st) => {
      st.recommendationDismissed = st.recommendationDismissed || {};
      st.recommendationDismissed[kind] = String(token || "");
    });
  },
  focusForge: () => {
    const el = document.getElementById("homeForge");
    if (el) el.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});
  },
  focusGoal: () => {
    goalDetailsOpen = true;
    render();
    requestAnimationFrame(() => {
      const el = document.querySelector(".goalCard");
      if (el) el.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});
    });
  },
  closeModal: () => closeModal(),
  locked: (a) => toast("Débloqué à l’étage " + a),

  // forge
  forge: (a) => { startForgeBatch(a); },
  forgeUpgradeAsk: () => showForgeUpgrade(),
  forgeUpgrade: () => {
    closeModal();
    const r = upgradeForge();
    if (r.ok) toast(r.instant ? "Forge améliorée !" : "Amélioration lancée", true);
    else toast(r.reason === "gold" ? "Or insuffisant"
      : r.reason === "max" ? "Forge au maximum" : "Amélioration en cours");
  },
  forgeCollect: () => { collectForgeUpgrade(); toast("Forge améliorée !", true); },
  autoForge: () => { if(toggleAutoForge()===false)return; toast("Auto-forge " + (S.forge.autoForge ? "activée" : "désactivée"), S.forge.autoForge); },
  forgeFilter: section => showForgeFilterPicker(section),
  forgeEnemies255: () => {
    const current = combat;
    if (!current) return;
    const alive = current.enemies.filter(e => e.alive);
    const rows = alive.map(e => {
      const hp = Math.round(arenaHealthPercentGO203(e.hp, e.maxHP));
      const states = abilitiesOf(e).map(a => a.state ? a.state(e) : "").filter(Boolean);
      return '<li><b>' + esc(e.name || e.type.name) + '</b><span>' + hp +
        ' % PV</span>' + (states.length ? '<small>' + esc(states.join(' · ')) + '</small>' : '') + '</li>';
    }).join('');
    openModal('<div class="forgeEnemyRoster255"><p>' + (alive.length ? 'Ennemis encore en jeu' :
      'Aucun ennemi en jeu pour le moment.') + '</p>' + (rows ? '<ul>' + rows + '</ul>' : '') +
      btn('Fermer',{cls:'ghost',act:'closeModal'}) + '</div>', 'Ennemis');
  },
  forgeAutoToggle254: () => {
    toggleAutoForge();
    showForgeFilterPicker();
  },
  forgeFromAuto254: (a) => {
    if (forgeAnimActive()) return;
    const requested = Number(a);
    const max = Math.max(1, Math.floor(forgeBatch(S)));
    const realMax = forgeBatchAllowedGO209(max);
    if (requested !== 1 && requested !== max && requested !== realMax) return;
    const n = requested===1?1:realMax;
    if (Number(S.minerai || 0) < forgeCost(S.forge.level) * n) {
      toast("Minerai insuffisant");
      return;
    }
    closeModal();
    startForgeBatch(n);
  },
  forgeFilterToggle: () => {
    toggleForgeFilter();
    toast("Filtre de Forge " + (S.forge.filter ? "activé" : "désactivé"), S.forge.filter);
    showForgeFilterPicker("filter");
  },
  forgeKeep: (a) => {
    const before = S.forge.keep[a] !== false;
    toggleForgeKeep(a);
    if (before && S.forge.keep[a] !== false) toast("Il faut garder au moins une rareté");
    showForgeFilterPicker("filter");
  },
  forgeKeepAll: () => { setForgeKeepAll(true); showForgeFilterPicker("filter"); },

  // stats
  alloc: (a, b) => { allocStat(a, b === "max" ? S.statPoints : parseInt(b, 10)); },

  // items
  itemDetail: (a, b) => showItemDetail(a, b),
  // GO210: stale UI events cannot revive the old bag or enhancement actions.
  previewEquip: () => false, suggestEquipmentBuild: () => false,
  clearEquipPreview: () => false, equipPreviewSet: () => false,
  equip: () => false, unequip: () => false, recycle: () => false,
  upgradeItem: () => false, itemSealMinus: () => false, itemSealPlus: () => false,
  rarityInfo: () => showRarityInfo(),
  autoSkills: () => {
    update((s) => { s.autoSkills = !s.autoSkills; });
    toast(S.autoSkills ? "Compétences automatiques" : "Compétences manuelles", S.autoSkills);
    render();
  },
  castSkill: (a) => {
    const why = castSkill(a);
    if (why) toast(why);
    else window.__srFirstSkillCast338?.(a);
  },
  firstSkillTry338: () => {
    if(!window.__srFirstSkillPending338?.())return;
    window.__srFirstSkillTry338?.();
    closeModal();nav("accueil");
  },
  invFilter: () => false, equipInventorySort: () => false,
  toggleRecycleSelect: () => false, toggleRecycleItem: () => false,
  pickInventoryRarityGO190: () => false, setInventoryRarityGO190: () => false,
  selectVisibleRecycle: () => false, askRecycleSelected: () => false,
  doRecycleSelected: () => false, recycleSlotsPicker: () => false,
  toggleRecycleSlot: () => false, askRecycleSlots: () => false,
  pickRecycleRarity: () => false, setRecycleRarity: () => false,
  askRecycleBatch: () => false, doRecycleBatch: () => false,
  showSkillBuildGO115: (mode) => showSkillBuildGO115(mode),
  applySkillBuildGO115: (mode) => {
    const plan=skillBuildPendingGO115;skillBuildPendingGO115=null;
    if(!plan||plan.mode!==mode||plan.slots!==skillSlotCount(S)||plan.ids.length>plan.slots||
      new Set(plan.ids).size!==plan.ids.length||plan.ids.some(id=>!SKILL_BY_ID[id]||!S.skills[id])){
      toast("Composition expirée. Rouvre l'atelier.");return;
    }
    const ids=plan.ids.slice();
    update(st=>{st.skillSlots=st.skillSlots.map((id,i)=>i<plan.slots?(ids[i]||null):id);});
    closeModal();toast("Composition équipée",true);render();
  },
  skillFilter: (a) => { skillFilter = a; render(); },
  skillCard: (a) => showSkillCard(a),
  unequipSkill: (a) => {
    const i = S.skillSlots.indexOf(a);
    const r = i >= 0 ? equipSkill(i, null) : null;
    closeModal();
    if (r) announceSkillPowerChange(r, "Compétence retirée");
    render();
  },

  // skills
  summonSkill: (a) => {
    const starter=window.__srPracticeRequested317&&Object.keys(S.skills||{}).length===0&&
      !!window.__srStarterPacingV461?.freeSkillAvailable?.(S)&&Number(S.recordFloor)<=10;
    const r = summonSkill(parseInt(a, 10));
    if (!r.length) { toast("Éclats insuffisants"); return; }
    if(starter&&r[0]?.id)window.__srFirstSkillEnrol338?.(r[0].id);
    showSkillResult(r);
    const gain=skillSummonPowerGainGO163(r);
    if(gain>0)queuePowerDelta(gain);
  },
  skillSlot: (a) => showSkillSlotPicker(parseInt(a, 10)),
  setSkill: (a, b) => {
    const r = equipSkill(parseInt(a, 10), b || null);
    closeModal();
    announceSkillPowerChange(r, r && !r.skillId ? "Emplacement vidé" : r && r.replaced ? "Compétence remplacée" : "Compétence équipée");
  },
  autoEquipSkill: (a) => {
    const empty = S.skillSlots.slice(0, skillSlotCount(S)).indexOf(null);
    const r = equipSkill(empty >= 0 ? empty : 0, a);
    closeModal();
    announceSkillPowerChange(r, r && r.replaced ? "Compétence remplacée" : "Compétence équipée");
  },

  // pets
  summonEgg: (a) => {
    const r = summonEgg(parseInt(a, 10));
    if (!r.length) { toast("Essence insuffisante"); return; }
    showEggSummonResult(r);
  },
  startEgg: (a) => { const reason=eggStartReasonGO157(S,a);if(reason){toast(reason);return;}if(startEgg(a))toast("Œuf placé en éclosion",true);else toast("Éclosion indisponible"); },
  collectEgg: (a) => {
    const reason=eggCollectReasonGO165(S,a,Date.now());if(reason){toast(reason,false);return;}
    const before=new Set((S.pets||[]).map(p=>p.id));
    if(!collectEgg(a)){toast("Éclosion indisponible",false);return;}
    const pet=newCollectedPetGO173(before,S.pets);
    if(pet)showHatchedPetGO173(pet);else toast("Familier obtenu !",true);
  },
  fuse: (a) => {
    const before=new Set((S.pets||[]).map(p=>p.id));
    const r = fusePets(a);
    if (r.ok) {
      const pet=petFusionRevealGO174(before,S.pets,r,a,PET_RARITY_ORDER);
      if(pet)showFusedPetGO174(pet,a,r.refund);else toast("Fusion réussie !" + (r.refund ? " · +" + fmt(r.refund) + " 🍎 remboursées" : ""), true);
    } else toast(petFuseNeed(a) + " Familiers de rareté " + RARITY[a].label + " requis");
  },
  setPet: (a) => { setActivePet(a); toast("Familier actif", true); },
  upgradePet: (a) => {
    if (upgradePet(a)) toast("Familier amélioré !", true); else toast("Pommes insuffisantes");
  },
  raidKeyAdd: (a) => {
    if (assignRaidKey(a, 1)) toast("Cle quotidienne attribuee a " + RAIDS[a].name, true);
    else toast("Aucune cle disponible");
  },
  buyEggSlot: () => { if (buyEggSlot()) toast("Emplacement ajouté !", true); else toast("Conditions non remplies"); },

  // arène de simulation
  arenaProg: (a) => { if (ARENA_PROGRESSION[a]) { arenaSimCfg.progression=a; arenaSimResult=null; render(); } },
  arenaRatio: (a) => { arenaSimCfg.ratio=(a==="natural"?"natural":Math.max(50,Math.min(200,parseInt(a,10)||100))); arenaSimResult=null; render(); },
  arenaBuild: (a) => { if (ARENA_BUILDS[a]) { arenaSimCfg.build=a; arenaSimResult=null; render(); } },
  arenaCount: (a) => { arenaSimCfg.count=Math.max(1,Math.min(1000,parseInt(a,10)||100)); arenaSimResult=null; render(); },
  arenaLiveStart: () => { if(!startArenaLiveFight()) toast("Analyse en cours"); },
  arenaLiveAbort: () => abortArenaLive(),
  arenaRun: () => runArenaSimulation(),
  arenaMatrix: () => runArenaMatrix(),
  arenaMatrixCancel: () => cancelArenaMatrix(),

  // raids
  mountFilterGO127: (id) => {
    if(route!=="montures"||!["all","owned","locked","fusion","training","charge","armor","guard"].includes(id))return;
    mountFilterGO127=id;render();
  },
  mountSummonGO124: () => {
    if(route!=="montures"||(combat&&combat.ctx!=="campaign"))return;
    if(mountForgeStateGO124(S).seals<3||!mountSummonPoolGO124(S).length){toast("Invocation indisponible");return;}
    let id=null;update(st=>{id=mountSummonGO124(st,Math.random());});
    if(id){const m=mountInfoGO122(S,id);toast("Doublon : "+m.name,true);}
  },
  mountFuseGO124: (id) => {
    if(route!=="montures"||(combat&&combat.ctx!=="campaign"))return;
    const m=mountInfoGO122(S,id);if(!m||m.copies<3||m.stars>=3)return;
    let ok=false;update(st=>{ok=mountFuseGO124(st,id);});
    if(ok){const after=mountInfoGO122(S,id),reveal=mountEvolutionRevealGO175(m,after,ok);if(reveal)showMountEvolutionGO175(after,reveal);else toast("Étoile de monture +1",true);}
  },
  mountEquipGO122: (id) => {
    if(route!=="montures"||(combat&&combat.ctx!=="campaign"))return;
    if(id!=="none"&&!mountOwnedGO122(S,id)){toast("Monture verrouillée");return;}
    update(st=>{mountEquipGO122(st,id==="none"?null:id);});
    toast(id==="none"?"Monture retirée":"Monture équipée",true);
  },
  raidPracticeGO117: (id) => {
    const level=S.raids[id]&&S.raids[id].level;
    if(!startRaidPracticeGO117(id,level,(won,fight)=>{
      const contract=raidContractRecordGO119(S.raidContractsGO119,fight,won,Date.now());
      let mountTrained=false,sealEarned=false;
      if(contract)update(st=>{st.raidContractsGO119=contract;mountTrained=mountRecordWinGO122(st,fight,won);sealEarned=mountSealWinGO124(st,fight,won);});
      startCampaign();nav("raid");
      openModal('<div class="modalT">'+(won?"VICTOIRE D’ENTRAÎNEMENT":"DÉFAITE D’ENTRAÎNEMENT")+'</div><p class="mute small">Aucune clé consommée, aucun niveau de raid débloqué, aucun gain de ressources classiques.'+(contract?' Contrats tactiques mis à jour.':'')+(mountTrained?' Maîtrise de monture +1 victoire.':'')+(sealEarned?' +1 sceau de monture.':'')+'</p>'+btn("Continuer",{small:true,cls:"blue",act:"closeModal"}),"Duel terminé");
    })){toast("Entraînement indisponible pendant un autre combat.");return;}
    nav("raid");
  },
  mountActiveGO126: () => {
    if(route!=="raid"||!combat||!combat.raidPracticeGO117)return;
    if(!activateMountGO126(combat,Date.now())){toast("Capacité indisponible. Second souffle exige une garde en recharge, non active.");return;}
    toast(MOUNT_ACTIVES_GO126[combat.mountGO122.role].name+" activé",true);scheduleRender();
  },
  raidPracticeGuardGO117: () => {
    if(route!=="raid"||!combat||!combat.raidPracticeGO117)return;
    const now=Date.now();
    if(raidPracticeGuardGO117(combat,now))toast("Garde active · 3 s",true);
    else toast("Garde en recharge · "+Math.max(0,Math.ceil(((combat.practiceGuardReady||now)-now)/1000))+" s");
  },
  startRaid: (a, b) => {
    const level = S.raids[a] ? S.raids[a].level : 1;
    if (!raidCampaignReady(S, level)) {
      toast("Campagne " + raidReferenceCampaignLabel(level) + " requise");
      return;
    }
    const ok = startRaid(a, b === "1", (won, reward) => {
      raidResult = { raidId: a, won, reward, level: S.raids[a].record || S.raids[a].level };
      showRaidResult(raidResult);
      scheduleRender();
    });
    if (!ok) toast("Aucune clé disponible");
    else { nav("raid"); }
  },
  bossRetry: () => { if (retryPendingBoss()) { nav("accueil"); toast("Boss relancé", true); } else toast("Boss non disponible"); },
  abortRaid: () => { combat = null; startCampaign(); nav("accueil"); toast("Raid abandonné"); },
  closeRaid: () => { closeModal(); raidResult = null; startCampaign(); nav("raid"); },
  adKey: () => { if (watchAdForKey()) toast("+1 clé universelle", true); else toast("Plafond atteint"); },

  // mega raid
  startMega: (a) => {
    const ok = startMegaBoss(a, (won, result) => {
      megaResult = result;
      showMegaResult(result);
      scheduleRender();
    });
    if (!ok) toast("Méga-Boss non disponible");
    else nav("mega");
  },
  abortMega: () => { combat = null; startCampaign(); nav("mega"); toast("Méga Boss abandonné"); },
  closeMega: () => { closeModal(); megaResult = null; startCampaign(); nav("mega"); },

  // Sanctuary paused: all merge/crafting UI actions intentionally unavailable.
  // tree
  treeNode: (a) => showTreeNode(a),
  research: (a) => {
    if (startResearch(a)) { closeModal(); toast("Recherche lancée", true); }
    else toast("Conditions non remplies");
  },
  collectResearch: () => { collectResearch(); toast("Nœud débloqué !", true); },
  accel: ()=>toast("Les anciens accélérateurs sont retirés"),
  runeFinishGO130: (id)=>showRuneFinishGO130(id),
  rubyFinishPayGO151: ()=>{
    const p=runeQuotePendingGO130;runeQuotePendingGO130=null;
    if(!p||!p.ruby)return;
    const r=completeRubyFinishGO151(p.target,p.ruby,Date.now());
    if(!r){closeModal();toast("Paiement non effectué : vérifie le coût, le solde ou la sauvegarde.");return;}
    closeModal();render.__srForgeAction546=true;toast("Terminé · "+r.cost+" rubis",true);render();
  },
  runePayGO130: (key)=>{
    const p=runeQuotePendingGO130;if(!p||!Object.prototype.hasOwnProperty.call(p.plans,key))return;
    runeQuotePendingGO130=null;
    const r=completeRunesGO130(p.target,p.end,p.plans[key],Date.now());
    if(!r){closeModal();toast("Coût ou action modifié : ouvre à nouveau le paiement.");return;}
    closeModal();render.__srForgeAction546=true;toast("Action terminée · "+r.spent+" unités de runes",true);render();
  },


  // retired Rebirth compatibility / active Ascension
  doRebirth: () => false,
  buyRebirth: () => false,
  startTrial: () => {
    if(!heroAscensionReadyGO121(S)){toast("Épreuve non disponible");return;}
    const started=startAscensionTrial((won,stage) => {
      if (won&&doAscension(stage,true)) {
        openModal('<div class="center">' + ic("crown", 44) + "</div>" +
          '<div class="modalT mt6" style="color:var(--goldLit);text-shadow:0 2px 0 #000,0 0 20px #E8B44A99">ASCENSION !</div>' +
          '<div class="dim small center" style="margin-bottom:12px;line-height:1.55">Palier ' + S.ascension +
          " atteint.<br>+" + ASCENSION_GEMS[Math.max(0, S.ascension - 1)] + " rubis, +2 runes mythiques, +2 clés par raid.<br>" +
          "Tes bonus permanents restent.</div>" +
          btn("Continuer", { cls: "green", act: "closeTrial" }), "Palier franchi");
      } else {
        openModal('<div class="center">' + ic("skull", 38) + "</div>" +
          '<div class="modalT mt6" style="color:var(--redLit)">ÉPREUVE ÉCHOUÉE</div>' +
          '<div class="dim small center" style="margin:0 0 12px;line-height:1.55">Le Gardien est trop fort. Renforce-toi et réessaie.</div>' +
          btn("Continuer", { cls: "ghost", act: "closeTrial" }), "Épreuve d'Ascension");
      }
      scheduleRender();
    });
    if(!started){toast("Termine le combat en cours avant de lancer l’épreuve.");return;}
    nav("ascension");
  },
  closeTrial: () => { closeModal(); startCampaign(); nav("ascension"); },

  // shop
  buyPack: () => toast("Paiement bientôt disponible"),
  buyDeal: (a) => {
    if(saveLoadGuardV430.blocked){toast("Sauvegarde protégée : achat bloqué");return;}
    const status=rubyDealStatusGO149(S,a);if(!status.ok){toast(status.reason);return;}
    let result;update(s=>{result=applyRubyDealGO149(s,a);});
    toast(result.ok?"Acheté !":result.reason,result.ok);
  },

  // event
  claimEvent: (a) => { claimEvent(a); toast(S.eventClaims[a] ? "Récompense réclamée" : "Objectif non atteint", S.eventClaims[a]); },

  // settings
  togglePracticeVisual351: () => {if(!PRACTICE_GO317||!encreDuel350||route!=="parametres")return;encreDuel350.toggle();render();},
  recoverSave: () => { if (window.__srSaveRecoveryV341) window.__srSaveRecoveryV341.open(); },
  saveNow: () => { const ok=saveNow()===true;toast(ok?(forgeLabOwnerGO215?"Sauvegarde de laboratoire vérifiée":"Copie de test vérifiée en mémoire"):"Sauvegarde de test non vérifiée",ok); },
  freshReload: () => forceFreshReload(),
  equipmentPreviewGO206: (a) => switchEquipmentPreviewGO206(a==="1"),
  inspectHeroGO207: () => {if(route!=="equipement")return;const gear=S.equipped;openModal(heroPortraitGO207(gear)+'<p class="mute small center">Portrait du héros. Les pièces réellement équipées sont affichées dans la grille.</p>'+btn("Fermer",{cls:"ghost",act:"closeModal"}),"Mon héros équipé");},
  simulateCustomGO157: () => { const el=document.getElementById("srTestHoursGO157"); const r=simulateTimeHours(Number(el&&el.value));toast(r.ok?"Simulation +"+r.hours+" h":"Simulation impossible",r.ok);render(); },
  simulateResearchGO157: () => { const ok=simulateResearchGO157();toast(ok?"Recherche prête à récupérer":"Aucune recherche active ou sauvegarde indisponible",ok);render(); },
  simulateTime: (a) => {
    const r = simulateTimeHours(Number(a));
    toast(r.ok ? ("Simulation +" + (r.hours === 24 ? "1 jour" : r.hours + " h") + " · Jour " + r.day) : "Simulation impossible", r.ok);
    render();
  },
  rename: () => {
    const n = prompt("Nom du héros :", S.playerName);
    if (n && n.trim()) { update((s) => { s.playerName = n.trim().slice(0, 18); }); toast("Renommé", true); }
  },
  askPracticeRestart337: () => {
    if(!PRACTICE_GO317||!window.ShadowreachPractice317?.valid(S))return;
    openModal('<p style="font-size:14px;line-height:1.55">Tu repars de zéro dans la Partie test. Sa progression actuelle sera remplacée. <b>Ta partie normale ne change pas.</b></p>'+
      '<div class="row gap6">'+btn("Annuler",{cls:"ghost",act:"closeModal",style:"min-height:44px"})+
      btn("Recommencer à zéro",{cls:"red",act:"doPracticeRestart337",style:"min-height:44px"})+'</div>',"Recommencer la Partie test ?");
  },
  doPracticeRestart337: () => {
    if(!PRACTICE_GO317)return;
    if(!restartPractice337())toast("Recommencement annulé : sauvegarde de test non vérifiée.",false);
  },
  askReset: () => askReset(),
  doReset: () => { closeModal(); if(!resetGame()){toast("Réinitialisation de test refusée",false);return;} nav("accueil"); toast("Progression de test réinitialisée", true); },
  exportOriginalGO224: () => {
    if(!LAB_CUTOVER_GO222||!forgeLabOwnerGO215)return;
    try{const raw=ShadowreachForgeScopeGO223.checkpointStorage.getItem(ShadowreachForgeCutoverLab.BACKUP);const plan=ShadowreachForgeProfileCheck.prepare(raw,Object.keys(defaultState("Héros")));if(!plan.ok||!plan.changed)throw Error("original unavailable");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([raw],{type:"application/json"}));a.download="shadowreach-original-avant-forge.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast("Original exporté",true);}catch(_){toast("Original non disponible",false);}
  },
  preferForgeCopyGO225: () => {
    if(!LAB_CUTOVER_GO222||!persistBeforeReloadGO160()){toast("Préférence annulée : copie non vérifiée.",false);return;}
    const storage=ShadowreachForgeScopeGO223.routeStorage;
    if(ShadowreachForgeRouteGO225.preferred(storage)){toast("La nouvelle forge est déjà sélectionnée.",true);return;}
    if(!window.confirm("Reprendre cette copie à chaque ouverture du jeu ? La partie originale restera séparée et ne recevra pas les nouveaux progrès."))return;
    if(!ShadowreachForgeRouteGO225.setPreferred(storage,true)){toast("Préférence non enregistrée",false);return;}
    toast("Nouvelle forge sélectionnée au démarrage",true);render();
  },
  leaveForgeCopyGO224: () => {
    if(!LAB_CUTOVER_GO222||!persistBeforeReloadGO160()){toast("Retour annulé : copie non vérifiée.",false);return;}
    if(!window.confirm("La copie est enregistrée. Revenir à la partie originale sans transférer les nouveaux progrès ?"))return;
    if(!ShadowreachForgeRouteGO225.setPreferred(ShadowreachForgeScopeGO223.routeStorage,false)){toast("Retour annulé : préférence non vérifiée",false);return;}
    location.assign(new URL("./index.html",location.href).href);
  },
  exportSave: () => {
    const blob = new Blob([PRACTICE_GO317?ShadowreachPractice317.writeExport(S):JSON.stringify(S, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = PRACTICE_GO317?"shadowreach-partie-test.json":"shadowreach-forge-lab-save.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast("Sauvegarde exportée", true);
  },
  importSave: () => {
    if(LAB_CUTOVER_GO222){toast("Import désactivé après la bascule de test",false);return;}
    const inp = document.createElement("input");
    inp.type = "file"; inp.accept = ".json,application/json";
    inp.onchange = () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      const fr = new FileReader();
      fr.onload = () => {
        try {
          const raw=PRACTICE_GO317?ShadowreachPractice317.readExport(String(fr.result)):String(fr.result);
          const plan=ShadowreachForgeProfileCheck.prepare(raw,Object.keys(defaultState("Héros")));
          if(PRACTICE_GO317&&plan.changed)throw Error("format-test-obsolète");
          if(!plan.ok)throw Error(plan.reason);
          // The laboratory imports a copy only. Do not run broad legacy rebalance migrations here.
          const candidate=plan.state;
          // The shared profile preflight rejects incomplete or ambiguous campaign state.
          const power=computePower(candidate),derived=computeDerived(candidate);
          if(!Number.isFinite(power)||!Number.isFinite(derived.maxHP))throw Error("invalid-derived");
          // Preserve exact original bytes before replacing the test checkpoint.
          if(forgeLabOwnerGO215&&plan.changed){const archive=forgeLabOwnerGO215.archiveSource(plan.raw);if(!archive.ok)throw Error(archive.reason);}
          cancelForgeWorkGO211();
          candidate.power=power;
          const saved=forgeCheckpointGO214(candidate);if(!saved.ok)throw Error(saved.reason);
          S=candidate;
          D=derived;
          rewardAcc={gold:0,exp:0};floorRewardPaid={floor:null,gold:0,exp:0};
          dirty=false;
          startCampaign();
          nav("accueil");
          toast("Copie importée dans le laboratoire uniquement", true);
          if(forgePendingGO209().length)showForgeResult([]);else forgeResumeGO209();
        } catch (e) { toast("Import de test refusé : "+String(e&&e.message||e),false); }
      };
      fr.readAsText(f);
    };
    inp.click();
  },
};

// Drag tactile/souris du Sanctuaire.
(function initSanctuaryDragV34(){
  if(window.__SHADOWREACH_SANCTUARY_PAUSED===true)return;
  const app=document.getElementById("app"); if(!app)return;
  let d=null;
  const clearTarget=()=>{if(d&&d.target)d.target.classList.remove("sanctDropTarget","sanctMergeTarget","sanctRejectTarget");};
  const cleanup=()=>{if(!d)return;clearTarget();if(d.source)d.source.classList.remove("sanctDragging");if(d.ghost&&d.ghost.parentNode)d.ghost.remove();d=null;};
  app.addEventListener("pointerdown",(e)=>{
    const piece=e.target.closest&&e.target.closest(".sanctMergePiece[data-sanct-slot]"); if(!piece)return;
    d={id:e.pointerId,from:Number(piece.dataset.sanctSlot),rarity:piece.dataset.sanctRarity,source:piece,startX:e.clientX,startY:e.clientY,dragging:false,ghost:null,target:null};
    try{piece.setPointerCapture(e.pointerId);}catch(_e){}
  },true);
  app.addEventListener("pointermove",(e)=>{
    if(!d||e.pointerId!==d.id)return;
    if(!d.dragging&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<7)return;
    if(!d.dragging){d.dragging=true;d.source.classList.add("sanctDragging");d.ghost=d.source.cloneNode(true);d.ghost.classList.add("sanctDragGhost");d.ghost.removeAttribute("data-sanct-slot");document.body.appendChild(d.ghost);}
    e.preventDefault(); d.ghost.style.left=e.clientX+"px"; d.ghost.style.top=e.clientY+"px"; clearTarget();
    const under=document.elementFromPoint(e.clientX,e.clientY), target=under&&under.closest?under.closest("[data-sanct-slot]"):null;
    if(!target||Number(target.dataset.sanctSlot)===d.from){d.target=null;return;}
    d.target=target; target.classList.add("sanctDropTarget");
    const tr=target.dataset.sanctRarity||"";
    target.classList.add(!tr||tr===d.rarity?"sanctMergeTarget":"sanctRejectTarget");
  },{capture:true,passive:false});
  const end=(e)=>{if(!d||e.pointerId!==d.id)return;if(d.dragging){e.preventDefault();const to=d.target?Number(d.target.dataset.sanctSlot):-1;if(to>=0)sanctMergeDrop(d.from,to);}cleanup();};
  app.addEventListener("pointerup",end,{capture:true,passive:false});
  app.addEventListener("pointercancel",cleanup,true);
})();

// Native <details> state would otherwise be lost whenever the Home screen is
// rebuilt for its live timers/HUD. Keep that UI-only state outside the DOM.
document.getElementById("app").addEventListener("toggle", (e) => {
  const d = e.target;
  if (d && d.matches && d.matches('details[data-home-more="1"]')) homeMoreOpen = d.open;
  if (d && d.matches && d.matches('details[data-goal-details="1"]')) goalDetailsOpen = d.open;
}, true);

document.getElementById("app").addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const fn = ACT[el.dataset.act];
  if (!fn) return;
  e.stopPropagation();
  fn(el.dataset.arg, el.dataset.arg2);
});

/* Test handle, and only that. `S`, `D`, `combat` and `lastTick` are top-level
   let bindings, so another window cannot see them however hard it looks --
   only function declarations land on `window`. smoke-test.html needs to read
   and drive them, so they are exposed here behind an explicit query flag. A
   normal load has no ?smoke=1 and therefore no handle at all. */
if (SMOKE) {
  window.__smoke = {
    get S() { return S; },
    get D() { return D; },          set D(v) { D = v; },
    get combat() { return combat; }, set combat(v) { combat = v; },
    get lastTick() { return lastTick; }, set lastTick(v) { lastTick = v; },
    // the data tables are `const` too, so they are just as invisible
    SLOTS, SKILL_DEFS, SCREENS, RESOURCE_INFO, TREE_NODES, TREE_BY_ID,
    ENEMY_TYPES, ELITE_DEFS, BOSS_DEFS, RAID_BOSSES, EGG_TIMERS, AW,
    MASTERY_STAT, ASCENSION, RULES, PET_SPECIES, PET_UP, PR_PER_FLOOR, REBIRTH_UPGRADES, RAID_IDS,
    megaBossFloors, nextMegaBossFloor, megaAppleBaseReward, megaAppleFirstClearReward, megaLevelForFloor, megaRaidUnlocked, megaAccelReward,
    makeMegaBossEnemy, startMegaBoss, petAppleInvestmentAtLevel, petAppleInvestmentTotal,
    TREE_NODES,
    get forgeAnim() { return forgeAnim; }, set forgeAnim(v) { forgeAnim = v; },
    FORGE_ANIM_MS, EQUIP_RARITY_ORDER, PET_RARITY_ORDER, RARITY_MUL, SINGLE_STAT_MUL,
    BASE, AFFIX_BY_KEY, AFFIX_DEFS, AFFIX_EXCEPTIONAL_PCT, WEAPON_TYPES,
    SPEED_AFFIX_CAP, SKILL_LEVEL_GROWTH, RATE_ANCHORS, SKILL_RARITY_MUL,
    HERO_START, ENEMY_FIRE_RANGE, ENEMY_SPEED,
  };
}

// SCROLL_STABILITY_V47
// Un rafraîchissement du DOM pendant un geste de scroll iOS peut casser l'inertie
// et ramener visuellement la page en arrière. On ne reconstruit donc plus l'écran
// pendant que #screen est réellement en mouvement. Le dernier rendu demandé est
// rejoué juste après la fin du scroll. Quand un rendu a lieu, une seule restauration
// synchrone de scrollTop est faite : plus de second restore en requestAnimationFrame
// et plus de "collage" automatique au bas de page qui entraient en conflit avec le doigt.
// V439 · Equipment interaction state survives any unavoidable screen rebuild.
let equipmentUiStateV439 = { slotsLeft: 0, filterLeft: 0, statsMoreOpen: false };
function captureEquipmentUiV439(){
  if (typeof route === "undefined" || route !== "equipement") return;
  const scroller=document.querySelector('[data-equip-slots-scroll="1"]');
  const filter=document.querySelector('[data-equip-filter-scroll="1"]');
  const more=document.querySelector('.equipStatsMore');
  if(scroller) equipmentUiStateV439.slotsLeft=scroller.scrollLeft;
  if(filter) equipmentUiStateV439.filterLeft=filter.scrollLeft;
  if(more) equipmentUiStateV439.statsMoreOpen=!!more.open;
}
function restoreEquipmentUiV439(){
  if (typeof route === "undefined" || route !== "equipement") return;
  const scroller=document.querySelector('[data-equip-slots-scroll="1"]');
  const filter=document.querySelector('[data-equip-filter-scroll="1"]');
  const more=document.querySelector('.equipStatsMore');
  if(scroller) scroller.scrollLeft=equipmentUiStateV439.slotsLeft;
  if(filter) filter.scrollLeft=equipmentUiStateV439.filterLeft;
  if(more) more.open=equipmentUiStateV439.statsMoreOpen;
}
const renderBaseV47 = render;
let scrollRenderTimerV47 = 0;
let scrollLastMoveV47 = -1e9;
let scrollDeferredV47 = false;
let scrollBypassV47 = false;
let scrollPointerActiveV435 = false;

(function initScrollStabilityV47(){
  const sc = document.getElementById("screen");
  if (!sc) return;
  const mark = function(){
    scrollLastMoveV47 = (typeof performance !== "undefined" ? performance.now() : Date.now());
    if (scrollDeferredV47) {
      clearTimeout(scrollRenderTimerV47);
      scrollRenderTimerV47 = setTimeout(function(){
        scrollRenderTimerV47 = 0;
        if (!scrollDeferredV47) return;
        scrollDeferredV47 = false;
        scrollBypassV47 = true;
        try { render(); } finally { scrollBypassV47 = false; }
      }, 180);
    }
  };
  sc.addEventListener("scroll", mark, {passive:true});
  sc.addEventListener("touchmove", mark, {passive:true});
  sc.addEventListener("wheel", mark, {passive:true});
  // V435: do not replace the complete screen while a finger/pointer is still
  // interacting with it. On iOS/WebKit, replacing #screen children between
  // pointerdown and click can move the viewport even when scrollTop is restored.
  sc.addEventListener("pointerdown", function(e){
    if (e.pointerType === "touch" || e.pointerType === "pen") scrollPointerActiveV435 = true;
  }, {passive:true});
  const releasePointer = function(){
    if (!scrollPointerActiveV435) return;
    scrollPointerActiveV435 = false;
    if (!scrollDeferredV47) return;
    clearTimeout(scrollRenderTimerV47);
    scrollRenderTimerV47 = setTimeout(function(){
      scrollRenderTimerV47 = 0;
      if (!scrollDeferredV47) return;
      scrollDeferredV47 = false;
      scrollBypassV47 = true;
      try { render(); } finally { scrollBypassV47 = false; }
    }, 0);
  };
  sc.addEventListener("pointerup", releasePointer, {passive:true});
  sc.addEventListener("pointercancel", releasePointer, {passive:true});
})();

render = function(){
  const screen = document.getElementById("screen");
  const beforeRoute = typeof route !== "undefined" ? route : null;
  const now = (typeof performance !== "undefined" ? performance.now() : Date.now());
  const activelyScrolling = !scrollBypassV47 && screen && (scrollPointerActiveV435 || (now - scrollLastMoveV47 < 150));

  // Important: ne jamais remplacer les enfants du conteneur pendant l'inertie.
  if (activelyScrolling) {
    scrollDeferredV47 = true;
    clearTimeout(scrollRenderTimerV47);
    scrollRenderTimerV47 = setTimeout(function(){
      scrollRenderTimerV47 = 0;
      if (!scrollDeferredV47) return;
      scrollDeferredV47 = false;
      scrollBypassV47 = true;
      try { render(); } finally { scrollBypassV47 = false; }
    }, 180);
    return;
  }

  const beforeTop = screen ? screen.scrollTop : 0;
  captureEquipmentUiV439();
  const out = renderBaseV47.apply(this, arguments);
  const sc = document.getElementById("screen");
  const sameRoute = beforeRoute === (typeof route !== "undefined" ? route : null);
  if (sc && sameRoute) {
    // V441: the rebuilt screen can have a transiently smaller scrollHeight until
    // layout-dependent content settles. Never permanently clamp the user's old
    // position against that intermediate height.
    sc.scrollTop = beforeTop;
    requestAnimationFrame(function(){
      const live=document.getElementById("screen");
      if(!live || beforeRoute !== (typeof route !== "undefined" ? route : null)) return;
      live.scrollTop = beforeTop;
      requestAnimationFrame(function(){
        const settled=document.getElementById("screen");
        if(!settled || beforeRoute !== (typeof route !== "undefined" ? route : null)) return;
        settled.scrollTop = Math.min(beforeTop, Math.max(0, settled.scrollHeight-settled.clientHeight));
      });
    });
  }
  restoreEquipmentUiV439();
  return out;
};

/* ---------------- go ---------------- */
function launchForgeLabGO215(){
 boot();if(!PRACTICE_GO317&&forgeLabOwnerGO215)installPracticeSwitch317();preloadFrames("hero");render();rafLoop();
 if(forgePendingGO209().length)showForgeResult([]);
}
function forgeLabStartupErrorGO215(reason){
 saveLoadGuardV430.blocked=true;saveLoadGuardV430.reason=reason;publishSaveLoadGuardV430();
 const box=document.createElement("div");box.setAttribute("role","alert");box.style.cssText="position:fixed;inset:0;z-index:100000;background:#101b2c;color:white;padding:28px;display:grid;align-content:center;gap:12px";
 const title=document.createElement("h2");title.textContent="Laboratoire indisponible";
 const msg=document.createElement("p");msg.textContent="Sauvegarde de test protégée : "+reason+". Ferme les autres onglets de test puis recharge. Aucune sauvegarde réelle modifiée.";
 box.append(title,msg);document.body.appendChild(box);
}
async function startPersistentForgeLabGO215(){
 try{
  const owner=await ShadowreachForgeLabPersistence.open(navigator.locks,window.localStorage);
  if(!owner.ok){forgeLabStartupErrorGO215(owner.reason);return;}
  forgeLabOwnerGO215=owner;forgeLabRestoredGO215=owner.state;
  if(owner.state){if(owner.state.migrations?.campaign800V322!==true)throw Error("campaign-800-version-unconfirmed");const defaults=defaultState("Héros");for(const k of Object.keys(defaults))if(!Object.hasOwn(owner.state,k))throw Error("missing-field:"+k);}
  launchForgeLabGO215();
 }catch(e){if(forgeLabOwnerGO215)await forgeLabOwnerGO215.close();forgeLabStartupErrorGO215(String(e&&e.message||e));}
}
function showDirectForgeRestore258(api,scope,required){
 const box=document.createElement("section");box.id="forgeRestore258";
 box.style.cssText="position:fixed;inset:0;z-index:100001;background:#101b2c;color:#fff;padding:max(20px,env(safe-area-inset-top)) 18px max(20px,env(safe-area-inset-bottom));box-sizing:border-box;overflow:auto;display:grid;align-content:center;gap:14px;font:16px/1.45 system-ui";
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
 const heading=el("h1","Reprendre ma partie Forge");heading.style.cssText="margin:0;font-size:clamp(22px,6vw,32px);line-height:1.15";
 const summary=el("p","Choisis les deux fichiers exportés depuis ton ancienne appli. Ils restent sur ton iPhone. Aucune conversion et aucune partie existante remplacée.");summary.style.margin="0";
 function input(title){
  const label=el("label",title);label.style.cssText="display:grid;gap:6px;min-width:0;font-weight:650";
  const f=el("input");f.type="file";f.accept=".json,application/json";f.style.cssText="font-size:16px;box-sizing:border-box;width:100%;min-width:0";label.append(f);return {label,f};
 }
 const copy=input("1. Copie de test (ta partie actuelle)"), original=input("2. Fichier original intact (secours)");
 const status=el("p","Choisis les deux fichiers pour vérifier ta partie.");status.style.margin="0";status.setAttribute("role","status");
 const next=el("button","Reprendre ma sauvegarde");next.type="button";next.disabled=true;next.style.cssText="min-height:44px;font:700 16px system-ui;border-radius:8px;padding:8px 12px";
 let seq=0,selection=null;
 const error=reason=>({
  "copy-invalid":"Le premier fichier doit être la copie de test exportée depuis la Forge.",
  "original-invalid":"Le deuxième fichier doit être le fichier original intact.",
  "different-profile":"Les deux fichiers ne viennent pas de la même partie.",
  "backup-conflict":"Un autre fichier de secours existe déjà ici. Rien n’a été remplacé.",
  "save-already-present":"Une partie existe déjà ici. Rien n’a été remplacé.",
  "save-in-use":"Ferme l’autre onglet de la Forge puis réessaie."
 })[reason]||"La reprise a été interrompue. Tes fichiers et ta partie existante n’ont pas été remplacés.";
 async function inspect(){
  const s=++seq;selection=null;next.disabled=true;
  const a=copy.f.files[0],b=original.f.files[0];
  if(!a||!b){status.textContent="Choisis les deux fichiers pour vérifier ta partie.";return;}
  if(a.size>8*1024*1024||b.size>8*1024*1024){status.textContent="Un des fichiers dépasse 8 Mo.";return;}
  try{
   const [copyRaw,originalRaw]=await Promise.all([a.text(),b.text()]);if(s!==seq)return;
   const plan=api.inspectRestore(copyRaw,originalRaw,required);
   if(!plan.ok){status.textContent=error(plan.reason);return;}
   const d=computeDerived(plan.state);
   if(!Number.isFinite(computePower(plan.state))||!Number.isFinite(d.maxHP))throw Error("invalid-profile");
   status.textContent=plan.state.playerName+" · Forge niveau "+plan.level+" · Étage "+plan.state.floor;
   selection={copyRaw,originalRaw};next.disabled=false;
  }catch(_){if(s===seq)status.textContent="Impossible de lire la partie dans ces fichiers.";}
 }
 copy.f.addEventListener("change",inspect);original.f.addEventListener("change",inspect);
 next.addEventListener("click",async()=>{
  if(!selection)return;
  const pair=selection;next.disabled=true;copy.f.disabled=true;original.f.disabled=true;
  try{
   const saved=await api.restorePair(navigator.locks,scope.checkpointStorage,pair.copyRaw,pair.originalRaw,required);
   if(!saved.ok){status.textContent=error(saved.reason);return;}
   location.reload();
  }catch(_){status.textContent=error("restore-failed");}
  finally{copy.f.disabled=false;original.f.disabled=false;}
 });
 box.append(heading,summary,copy.label,original.label,status,next);document.body.appendChild(box);
}
async function startCutoverLabGO222(){
 const api=ShadowreachForgeCutoverLab,required=Object.keys(defaultState("Héros"));
 let raw=null,sourceIsLocal=false;
 try{
  const scope=window.ShadowreachForgeScopeGO223;
  if(!scope||window.__srScopeErrorGO223)throw Error("storage-scope-unavailable");
  const store=scope.checkpointStorage;
  raw=store.getItem(api.KEY);
  if(raw===null&&new URLSearchParams(location.search).get("restoreForge")==="1"){
   showDirectForgeRestore258(api,scope,required);return;
  }
  if(raw!==null){
   const plan=ShadowreachForgeProfileCheck.prepare(raw,required);
   if(!plan.ok)throw Error(plan.reason);
   if(!plan.changed){
    const owner=await api.open(navigator.locks,store,undefined,required);
    if(!owner.ok)throw Error(owner.reason);
    forgeLabOwnerGO215=owner;forgeLabRestoredGO215=owner.state;launchForgeLabGO215();return;
   }
  }
  const box=document.createElement("section");box.id="forgeCutoverGO222";box.style.cssText="position:fixed;inset:0;z-index:100001;background:#101b2c;color:white;padding:28px;display:grid;align-content:center;gap:12px";
  const title=document.createElement("h2");title.textContent="Répétition de migration";
  const note=document.createElement("p");note.textContent="Copie de test uniquement. L'inventaire et la poussière seront retirés. Les équipements portés seront conservés. Les progrès effectués ici ne seront pas transférés automatiquement à la partie originale.";
  const file=document.createElement("input");file.type="file";file.accept=".json,application/json";file.setAttribute("aria-label","Fichier de sauvegarde de test");file.disabled=raw!==null;
  const copy=document.createElement("button");copy.type="button";copy.textContent="Lire une copie du profil de cette adresse";copy.disabled=raw!==null;
  const status=document.createElement("p");status.setAttribute("role","status");
  const button=document.createElement("button");button.type="button";button.textContent="Convertir la copie de test";button.disabled=true;
  function preview(){
   const p=ShadowreachForgeProfileCheck.prepare(raw,required);
   if(!p.ok||!p.changed){status.textContent=p.reason||"Une ancienne sauvegarde est requise";button.disabled=true;return;}
   try{const power=computePower(p.state),d=computeDerived(p.state);if(!Number.isFinite(power)||!Number.isFinite(d.maxHP))throw Error("invalid-derived");}
   catch(e){status.textContent=String(e.message||e);button.disabled=true;return;}
   status.textContent=p.removedItems+" objets en inventaire et "+p.removedDust+" poussières seront retirés de la copie.";button.disabled=false;
  }
  let selection=0;
  file.addEventListener("change",async()=>{const epoch=++selection;button.disabled=true;try{const selected=await file.files[0].text();if(epoch!==selection)return;raw=selected;sourceIsLocal=false;preview();}catch(e){if(epoch===selection)status.textContent="Lecture impossible";}});
  copy.addEventListener("click",()=>{++selection;button.disabled=true;try{raw=scope.readOriginal();sourceIsLocal=true;file.value="";if(raw===null){status.textContent="Aucun profil à cette adresse. Utilise un fichier exporté.";return;}preview();}catch(e){status.textContent="Lecture impossible";}});
  button.addEventListener("click",async()=>{
   button.disabled=true;file.disabled=true;copy.disabled=true;
   try{
    const approved=raw;
    if(sourceIsLocal&&scope.readOriginal()!==approved)throw Error("source-changed-since-preview");
    const staged=await api.stage(navigator.locks,store,approved,required);if(!staged.ok)throw Error(staged.reason);
    const owner=await api.open(navigator.locks,store,approved,required);if(!owner.ok)throw Error(owner.reason);
    forgeLabOwnerGO215=owner;forgeLabRestoredGO215=owner.state;
    box.remove();launchForgeLabGO215();
   }catch(e){if(forgeLabOwnerGO215)await forgeLabOwnerGO215.close();box.remove();forgeLabStartupErrorGO215(String(e.message||e));}
  });
  box.append(title,note,file,copy,status,button);document.body.appendChild(box);if(raw!==null)preview();
 }catch(e){if(forgeLabOwnerGO215)await forgeLabOwnerGO215.close();forgeLabStartupErrorGO215(String(e.message||e));}
}
async function startPracticeGO317(){
 let owner;
 try{
  const api=window.ShadowreachPractice317;
  if(window.__srPracticeUnavailable317||!api)throw Error("Espace test indisponible");
  owner=await ShadowreachForgeSession.openLocked(navigator.locks,window.localStorage,api.PREFIX+api.KEY);
  if(!owner.ok)throw Error(owner.reason);
  const read=owner.session.readVerified();
  if(!read.ok)throw Error(read.reason);
  let state=null;
  if(read.raw!==null){
   const plan=ShadowreachForgeProfileCheck.prepare(read.raw,Object.keys(defaultState("Héros")));
   if(!plan.ok||plan.changed||!api.valid(plan.state))throw Error("Sauvegarde test non reconnue");
   state=plan.state;
  }
  forgeLabOwnerGO215=owner;forgeLabRestoredGO215=state;
  launchForgeLabGO215();
  installPracticeSwitch317();
 }catch(e){if(owner?.ok){try{await owner.close();}catch(_){}}forgeLabStartupErrorGO215(String(e.message||e));}
}
function installPracticeSwitch317(){
 const button=document.createElement("button");
 button.type="button";button.id="srPracticeSwitch317";button.textContent=PRACTICE_GO317?"Partie test · Ma partie":"Partie test";
 button.style.cssText="position:fixed;right:9px;bottom:calc(65px + env(safe-area-inset-bottom));z-index:190;min-height:44px;padding:0 12px;border-radius:9px;background:#23384a;border:1px solid #7996aa;color:#f1f8ff;font:750 13px system-ui";
 button.onclick=()=>{
  if(!persistBeforeReloadGO160()){toast("Retour annulé : sauvegarde non vérifiée.",false);return;}
  const url=new URL(location.href);
  if(PRACTICE_GO317)url.searchParams.delete("partie");else url.searchParams.set("partie","test");
  stopFreshnessForDeparture320();
  location.assign(url.href);
 };
 document.body.append(button);
}
if(LAB_PERSIST_GO215){
 const start=PRACTICE_GO317?startPracticeGO317:LAB_CUTOVER_GO222?startCutoverLabGO222:startPersistentForgeLabGO215;
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
}else launchForgeLabGO215();

// ACCESSIBILITY_KEYBOARD_V20
function isNativeKeyboardControl(el) {
  if (!el || !el.tagName) return false;
  return el.tagName === "BUTTON" || el.tagName === "A" || el.tagName === "INPUT" || el.tagName === "SELECT" || el.tagName === "TEXTAREA";
}
function accessibilityDisabled(el) {
  return !el || el.disabled === true || el.getAttribute("aria-disabled") === "true" || el.hasAttribute("disabled");
}
document.addEventListener("keydown", function accessibilityActivate(e) {
  if (e.key !== "Enter" && e.key !== " ") return;
  const target = e.target && e.target.closest ? e.target.closest("[data-act]") : null;
  if (!target || accessibilityDisabled(target) || isNativeKeyboardControl(target)) return;
  e.preventDefault();
  target.click();
});
function enhanceInteractiveAccessibility(root) {
  if (!root || root.nodeType !== 1) return;
  const nodes=[];
  if (root.matches && root.matches("[data-act]")) nodes.push(root);
  if (root.querySelectorAll) root.querySelectorAll("[data-act]").forEach(function(el){ nodes.push(el); });
  nodes.forEach(function(el){
    if (!isNativeKeyboardControl(el)) {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex","0");
      if (!el.hasAttribute("role")) el.setAttribute("role","button");
    }
    if (!el.hasAttribute("aria-label") || el.getAttribute("data-auto-aria") === "true") {
      const label=(el.getAttribute("title") || el.textContent || "").replace(/\s+/g," ").trim();
      if (label) { el.setAttribute("aria-label",label.slice(0,120)); el.setAttribute("data-auto-aria","true"); }
    }
  });
}
function startAccessibilityEnhancements(){
  enhanceInteractiveAccessibility(document.body);
  const observer=new MutationObserver(function(mutations){
    const roots=new Set();
    mutations.forEach(function(m){
      m.addedNodes.forEach(function(node){ if(node && node.nodeType===1) roots.add(node); });
      if(m.target && m.target.nodeType===1 && m.target.closest){ const changed=m.target.closest("[data-act]"); if(changed) roots.add(changed); }
    });
    roots.forEach(enhanceInteractiveAccessibility);
  });
  observer.observe(document.body,{childList:true,subtree:true});
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded",startAccessibilityEnhancements,{once:true});
else startAccessibilityEnhancements();
// DECISION_HIERARCHY_V30
// Le choix de l'action vient du moteur de progression. Cette couche ne fait
// qu'afficher les priorités explicitement désignées et les confirmations sûres.
const DECISION_SECONDARY_V30=/aperçu|apercu|détail|detail|info|fermer|annuler|retour/i;
const DECISION_CONFIRM_V30=/confirmer|valider|réclamer|reclamer|récupérer|recuperer/i;
function decisionTextV30(el){return ((el&&(el.getAttribute("aria-label")||el.getAttribute("title")||el.textContent))||"").replace(/\s+/g," ").trim();}
function decisionVisibleV30(el){
  if(!el||el.disabled||el.getAttribute("aria-disabled")==="true"||el.closest("details:not([open])"))return false;
  const r=el.getBoundingClientRect(),cs=getComputedStyle(el),vw=window.innerWidth||document.documentElement.clientWidth,vh=window.innerHeight||document.documentElement.clientHeight;
  return r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<vh&&r.left<vw&&cs.display!=="none"&&cs.visibility!=="hidden"&&cs.opacity!=="0";
}
function decisionScopeV30(el){return el.closest("#overlay .modal,#overlay .popup,#overlay")||document.getElementById("screen")||document.body;}
function refreshDecisionHierarchyV30(){
  document.querySelectorAll("[data-primary-action=true],[data-secondary-action=true]").forEach(function(el){el.removeAttribute("data-primary-action");el.removeAttribute("data-secondary-action");});
  const groups=new Map();
  document.querySelectorAll("#screen button,#overlay button").forEach(function(el){
    if(!decisionVisibleV30(el)||el.closest("#arena,#skillbar,.navGrid"))return;
    const scope=decisionScopeV30(el);
    if(!groups.has(scope))groups.set(scope,[]);
    groups.get(scope).push(el);
  });
  groups.forEach(function(actions){
    let best=actions.find(function(el){return el.getAttribute("data-primary")==="true";});
    if(!best)best=actions.find(function(el){return DECISION_CONFIRM_V30.test(decisionTextV30(el));});
    if(best)best.setAttribute("data-primary-action","true");
    actions.forEach(function(el){if(el!==best&&DECISION_SECONDARY_V30.test(decisionTextV30(el)))el.setAttribute("data-secondary-action","true");});
  });
}
let decisionRefreshQueuedV30=false;
function queueDecisionHierarchyV30(){if(decisionRefreshQueuedV30)return;decisionRefreshQueuedV30=true;requestAnimationFrame(function(){decisionRefreshQueuedV30=false;refreshDecisionHierarchyV30();});}
function startDecisionHierarchyV30(){
  refreshDecisionHierarchyV30();
  const observer=new MutationObserver(queueDecisionHierarchyV30);
  const screen=document.getElementById("screen"),app=document.getElementById("app");
  if(screen)observer.observe(screen,{childList:true});
  if(app)observer.observe(app,{childList:true});
  if(screen)screen.addEventListener("scroll",queueDecisionHierarchyV30,{passive:true});
}
startDecisionHierarchyV30();
