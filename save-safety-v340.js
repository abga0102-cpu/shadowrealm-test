/* SHADOWREACH V340/V433 · Durable local save safety
   - Keeps rate-limited rotating snapshots instead of consuming every slot on every autosave.
   - Pins the strongest known progression in a non-rotating recovery key.
   - Pins every ancestral familiar separately so a later restore cannot silently delete it.
*/
(function(){
  'use strict';
  if(window.__srSaveSafetyV340)return;

  var SAVE_KEY='shadowreach.save.local';
  var BACKUP_PREFIX='shadowreach.save.backup.v340.';
  var BEST_KEY='shadowreach.save.best.v433';
  var ANCESTRAL_KEY='shadowreach.familiar.ancestral.v433';
  var META_KEY='shadowreach.save.backup.meta.v433';
  var BACKUP_SLOTS=12;
  var MIN_INTERVAL=5*60*1000;
  var PREIMPORT_KEY='shadowreach.save.preimport.v207';
  var RESCUE_KEY='shadowreach.save.rescue.v430';
  var BUILD='V433';
  var FORCE_RECOVERY=/(?:^|[?&])recovery=1(?:&|$)/.test(location.search);
  var STARTUP_INTEGRITY_POWER=integrityPower();
  var BUTTON_ID='srSaveRecoveryButtonV341';
  var PANEL_ID='srSaveRecoveryPanelV341';
  var IS_SMOKE=typeof SMOKE!=='undefined'&&SMOKE;

  function parse(raw){
    if(!raw||typeof raw!=='string')return null;
    try{
      var value=JSON.parse(raw);
      return value&&typeof value==='object'&&!Array.isArray(value)?value:null;
    }catch(_){return null;}
  }

  function validRaw(raw){return !!parse(raw);}
  function num(v,fallback){v=Number(v);return isFinite(v)?v:(fallback==null?0:fallback);}
  function clone(v){try{return JSON.parse(JSON.stringify(v));}catch(_){return null;}}

  function ancestralPets(s){
    var pets=[];
    [s&&s.pets,s&&s.familiars].forEach(function(list){
      if(!Array.isArray(list))return;
      list.forEach(function(p){
        if(p&&String(p.rarity||p.grade||p.rank||'').toUpperCase()==='ANCESTRAL')pets.push(p);
      });
    });
    return pets;
  }

  function pinAncestral(s){
    var found=ancestralPets(s);
    if(!found.length)return false;
    try{
      var prior=parse(localStorage.getItem(ANCESTRAL_KEY))||{};
      var merged=Array.isArray(prior.pets)?prior.pets.slice():[];
      var ids={};
      merged.forEach(function(p){if(p&&p.id!=null)ids[String(p.id)]=true;});
      found.forEach(function(p){
        if(!p)return;
        var id=p.id!=null?String(p.id):'ancestral-'+String(p.species||p.name||'pet');
        if(ids[id])return;
        var copy=clone(p);if(copy){merged.push(copy);ids[id]=true;}
      });
      localStorage.setItem(ANCESTRAL_KEY,JSON.stringify({at:Date.now(),pets:merged}));
      return true;
    }catch(_){return false;}
  }

  function stronger(candidate,best){
    if(!candidate)return false;
    if(!best)return true;
    var ca=ancestralPets(candidate).length,ba=ancestralPets(best).length;
    if(ca!==ba)return ca>ba;
    var cr=Math.max(num(candidate.recordFloor),num(candidate.floor));
    var br=Math.max(num(best.recordFloor),num(best.floor));
    if(cr!==br)return cr>br;
    if(num(candidate.level)!==num(best.level))return num(candidate.level)>num(best.level);
    if(num(candidate.power)!==num(best.power))return num(candidate.power)>num(best.power);
    var ci=Array.isArray(candidate.inventory)?candidate.inventory.length:0;
    var bi=Array.isArray(best.inventory)?best.inventory.length:0;
    if(ci!==bi)return ci>bi;
    return num(candidate.lastSeen)>num(best.lastSeen);
  }

  function pinBest(raw){
    var candidate=parse(raw);
    if(!candidate)return false;
    try{
      var best=parse(localStorage.getItem(BEST_KEY));
      if(stronger(candidate,best))localStorage.setItem(BEST_KEY,raw);
      pinAncestral(candidate);
      return true;
    }catch(_){return false;}
  }

  function lastSnapshotAt(){
    try{return num((parse(localStorage.getItem(META_KEY))||{}).at);}catch(_){return 0;}
  }

  function snapshot(raw,force){
    try{
      raw=typeof raw==='string'?raw:localStorage.getItem(SAVE_KEY);
      if(!validRaw(raw))return false;
      pinBest(raw);
      var first=localStorage.getItem(BACKUP_PREFIX+'1');
      if(first===raw)return true;
      var now=Date.now();
      if(!force&&first&&now-lastSnapshotAt()<MIN_INTERVAL)return true;
      for(var i=BACKUP_SLOTS;i>=2;i--){
        var previous=localStorage.getItem(BACKUP_PREFIX+(i-1));
        if(previous)localStorage.setItem(BACKUP_PREFIX+i,previous);
        else localStorage.removeItem(BACKUP_PREFIX+i);
      }
      localStorage.setItem(BACKUP_PREFIX+'1',raw);
      localStorage.setItem(META_KEY,JSON.stringify({at:now}));
      return true;
    }catch(_){return false;}
  }

  // Match the structural import contract without making the recovery scan
  // stricter: questionable legacy copies can still be exported for inspection.
  function restorableState(s){
    if(!s||!Array.isArray(s.inventory)||!s.equipped||typeof s.equipped!=='object'||Array.isArray(s.equipped))return false;
    if(s.pets!=null&&!Array.isArray(s.pets))return false;
    var fields=['level','floor','recordFloor'],hasProgress=false;
    for(var i=0;i<fields.length;i++){
      var v=s[fields[i]];
      if(v==null)continue;
      if(!Number.isFinite(Number(v))||Number(v)<1)return false;
      hasProgress=true;
    }
    var hasIdentity=s.version!=null||s.v!=null||typeof s.playerName==='string'||
      ['stats','forge','raids','skills','pets'].some(function(k){return s[k]!=null;});
    return hasProgress&&hasIdentity;
  }

  function restore(slot){
    slot=Math.max(1,Math.min(BACKUP_SLOTS,Math.floor(Number(slot)||1)));
    try{
      var raw=localStorage.getItem(BACKUP_PREFIX+slot);
      if(!restorableState(parse(raw)))return false;
      /* Never replace a valid active save unless a fresh backup is secured.
         An invalid/missing active save must remain recoverable. */
      var activeRaw=localStorage.getItem(SAVE_KEY);
      if(validRaw(activeRaw)&&(!snapshot(activeRaw,true)||localStorage.getItem(BACKUP_PREFIX+'1')!==activeRaw||localStorage.getItem(SAVE_KEY)!==activeRaw))return false;
      localStorage.setItem(SAVE_KEY,raw);
      location.reload();
      return true;
    }catch(_){return false;}
  }

  function looksLikeSave(s){
    if(!s)return false;
    var score=0;
    if(typeof s.playerName==='string')score++;
    if(isFinite(Number(s.level)))score++;
    if(s.stats&&typeof s.stats==='object')score++;
    if(Array.isArray(s.inventory))score++;
    if(s.equipped&&typeof s.equipped==='object')score++;
    if(s.raids&&typeof s.raids==='object')score++;
    if(isFinite(Number(s.gold)))score++;
    if(isFinite(Number(s.exp)))score++;
    if(isFinite(Number(s.recordFloor))||isFinite(Number(s.floor)))score++;
    return score>=5;
  }

  function summarize(key,raw,s,source){
    var record=Math.max(1,Math.floor(num(s.recordFloor,num(s.floor,1))));
    var floor=Math.max(1,Math.floor(num(s.floor,record)));
    var level=Math.max(1,Math.floor(num(s.level,1)));
    var power=Math.max(0,Math.floor(num(s.power,0)));
    return {
      key:key,
      raw:raw,
      state:s,
      source:source||'localStorage',
      recordFloor:record,
      floor:floor,
      level:level,
      power:power,
      inventory:Array.isArray(s.inventory)?s.inventory.length:0,
      pets:Array.isArray(s.pets)?s.pets.length:0,
      skills:Array.isArray(s.skills)?s.skills.length:0,
      lastSeen:Math.max(0,Math.floor(num(s.lastSeen,0))),
      name:String(s.playerName||'Héros').slice(0,40)
    };
  }

  function sourceForKey(key){
    if(key===SAVE_KEY)return 'active';
    if(key===PREIMPORT_KEY)return 'pre-import';
    if(key===RESCUE_KEY)return 'rescue-v430';
    if(key.indexOf(BACKUP_PREFIX)===0)return 'backup-v340';
    return 'legacy-local';
  }

  function scan(){
    var out=[];
    try{
      for(var i=0;i<localStorage.length;i++){
        var key=localStorage.key(i);
        if(!key)continue;
        var raw=localStorage.getItem(key);
        var state=parse(raw);
        if(!looksLikeSave(state))continue;
        out.push(summarize(key,raw,state,sourceForKey(key)));
      }
    }catch(_){ }
    out.sort(function(a,b){
      if(a.key===SAVE_KEY)return -1;
      if(b.key===SAVE_KEY)return 1;
      return (b.recordFloor-a.recordFloor)||(b.level-a.level)||(b.power-a.power)||(b.lastSeen-a.lastSeen);
    });
    return out;
  }

  function activeOf(list){
    for(var i=0;i<list.length;i++)if(list[i].key===SAVE_KEY)return list[i];
    return null;
  }

  function aheadOf(candidate,active){
    if(!candidate||candidate.key===SAVE_KEY)return false;
    if(!active)return true;
    if(candidate.raw===active.raw)return false;
    if(candidate.recordFloor!==active.recordFloor)return candidate.recordFloor>active.recordFloor;
    if(candidate.level!==active.level)return candidate.level>active.level;
    if(candidate.power!==active.power)return candidate.power>active.power*1.05;
    if(candidate.inventory!==active.inventory)return candidate.inventory>active.inventory;
    if(candidate.pets!==active.pets)return candidate.pets>active.pets;
    return false;
  }

  function integrityPower(){
    try{
      var snapshot=parse(localStorage.getItem('shadowreach.power.sources.v256'));
      return snapshot?Math.max(0,num(snapshot.power,0)):0;
    }catch(_){return 0;}
  }

  function suspiciousReset(active){
    if(!active)return false;
    return active.level<=3&&active.recordFloor<=2&&Math.max(active.power,STARTUP_INTEGRITY_POWER,integrityPower())>=1000;
  }

  function bestAhead(list,active){
    var best=null;
    for(var i=0;i<list.length;i++){
      var c=list[i];
      if(!aheadOf(c,active))continue;
      if(!best||c.recordFloor>best.recordFloor||
        (c.recordFloor===best.recordFloor&&c.level>best.level)||
        (c.recordFloor===best.recordFloor&&c.level===best.level&&c.power>best.power)||
        (c.recordFloor===best.recordFloor&&c.level===best.level&&c.power===best.power&&c.lastSeen>best.lastSeen))best=c;
    }
    return best;
  }

  /* Keep V430's non-rotating rescue copy in addition to the V433 best pin.
     Pin the strongest older state before the rotating slots can evict it.
     The rescue key is never rotated and is replaced only by a stronger state. */

  function pinRescue(){
    try{
      var list=scan(),active=activeOf(list),candidate=bestAhead(list,active);
      if(!candidate)return null;
      var pinned=null;
      for(var i=0;i<list.length;i++)if(list[i].key===RESCUE_KEY){pinned=list[i];break;}
      var replace=!pinned||candidate.recordFloor>pinned.recordFloor||
        (candidate.recordFloor===pinned.recordFloor&&candidate.level>pinned.level)||
        (candidate.recordFloor===pinned.recordFloor&&candidate.level===pinned.level&&candidate.power>pinned.power);
      if(replace&&candidate.key!==RESCUE_KEY){
        localStorage.setItem(RESCUE_KEY,candidate.raw);
        return summarize(RESCUE_KEY,candidate.raw,candidate.state,'rescue-v430');
      }
      return pinned||candidate;
    }catch(_){return null;}
  }

  function findCandidate(key){
    var list=scan();
    for(var i=0;i<list.length;i++)if(list[i].key===key)return {candidate:list[i],list:list};
    return {candidate:null,list:list};
  }

  function dateLabel(ms){
    if(!ms)return 'date inconnue';
    try{return new Date(ms).toLocaleString('fr-FR');}catch(_){return 'date inconnue';}
  }

  function safeName(s){
    return String(s||'save').replace(/[^a-z0-9_-]+/gi,'-').replace(/^-+|-+$/g,'').slice(0,42)||'save';
  }

  function exportCandidate(key){
    var found=findCandidate(key),candidate=found.candidate;
    if(!candidate)return false;
    try{
      var blob=new Blob([JSON.stringify(candidate.state,null,2)],{type:'application/json'});
      var a=document.createElement('a');
      var href=URL.createObjectURL(blob);
      a.href=href;
      a.download='shadowreach-recovery-'+safeName(candidate.name)+'-floor-'+candidate.recordFloor+'.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function(){try{URL.revokeObjectURL(href);}catch(_){}},1000);
      return true;
    }catch(_){return false;}
  }

  function exportAllLocalData(){
    try{
      var entries={};
      for(var i=0;i<localStorage.length;i++){
        var key=localStorage.key(i);
        if(key&&key.indexOf('shadowreach.')===0)entries[key]=localStorage.getItem(key);
      }
      var payload={
        format:'shadowreach-local-diagnostic-v433',
        exportedAt:new Date().toISOString(),
        build:BUILD,
        entries:entries
      };
      var blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
      var a=document.createElement('a');
      a.href=URL.createObjectURL(blob);
      a.download='shadowreach-diagnostic-complet-'+Date.now()+'.json';
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(function(){try{URL.revokeObjectURL(a.href);}catch(_){}},1000);
      return true;
    }catch(_){return false;}
  }

  function isAncestralPet(p){
    return !!(p&&typeof p==='object'&&String(p.rarity||p.grade||p.rank||'').toUpperCase()==='ANCESTRAL');
  }

  function preserveAncestralPets(nextState,currentState){
    var next=parse(JSON.stringify(nextState))||nextState;
    if(!next||typeof next!=='object')return nextState;
    if(!Array.isArray(next.pets))next.pets=[];
    var keep=[];
    if(currentState&&Array.isArray(currentState.pets))keep=keep.concat(currentState.pets.filter(isAncestralPet));
    try{
      var pinned=parse(localStorage.getItem('shadowreach.familiar.ancestral.v433'));
      if(pinned&&Array.isArray(pinned.pets))keep=keep.concat(pinned.pets.filter(isAncestralPet));
    }catch(_){}
    var ids={};
    next.pets.forEach(function(p){if(p&&p.id!=null)ids[String(p.id)]=true;});
    keep.forEach(function(p){
      if(!p)return;
      var id=p.id!=null?String(p.id):'ancestral-'+String(p.species||p.name||'pet');
      if(ids[id])return;
      try{next.pets.push(JSON.parse(JSON.stringify(p)));ids[id]=true;}catch(_){}
    });
    var currentActive=currentState&&currentState.activePetId;
    if(currentActive&&next.pets.some(function(p){return p&&String(p.id)===String(currentActive)&&isAncestralPet(p);}))next.activePetId=currentActive;
    return next;
  }


  function restoreCandidate(key){
    var found=findCandidate(key),candidate=found.candidate;
    if(!candidate||candidate.key===SAVE_KEY||!restorableState(candidate.state))return false;
    var msg='Restaurer cette sauvegarde ?\n\n'+
      candidate.name+' · record '+candidate.recordFloor+' · niveau '+candidate.level+'\n'+
      'Dernière activité : '+dateLabel(candidate.lastSeen)+'\n\n'+
      'La sauvegarde actuelle sera conservée dans les sauvegardes de secours avant le remplacement.';
    if(!window.confirm(msg))return false;
    try{
      // A second tab may have saved while confirmation was open.
      // Abort if the selected candidate changed; protect the latest active copy.
      if(localStorage.getItem(candidate.key)!==candidate.raw)return false;
      var activeRaw=localStorage.getItem(SAVE_KEY),activeState=parse(activeRaw);
      if(activeState&&(!snapshot(activeRaw,true)||localStorage.getItem(BACKUP_PREFIX+'1')!==activeRaw||localStorage.getItem(SAVE_KEY)!==activeRaw)){
        if(typeof window.alert==='function')window.alert('Restauration annulée : impossible de sauvegarder la partie actuelle. Libère de l’espace ou exporte ta sauvegarde avant de réessayer.');
        return false;
      }
      var restoredState=preserveAncestralPets(candidate.state,activeState);
      localStorage.setItem(SAVE_KEY,JSON.stringify(restoredState));
      location.reload();
      return true;
    }catch(_){return false;}
  }

  function esc(s){
    return String(s).replace(/[&<>"']/g,function(ch){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];
    });
  }

  function sourceLabel(c){
    if(c.source==='active')return 'Actuelle';
    if(c.source==='rescue-v430')return 'Copie protégée V430';
    if(c.source==='backup-v340')return 'Secours V340';
    return 'Ancienne copie locale';
  }

  function closeRecovery(){var p=document.getElementById(PANEL_ID);if(p)p.remove();}

  function openRecovery(){
    closeRecovery();
    var list=scan(),active=activeOf(list);
    var overlay=document.createElement('div');
    overlay.id=PANEL_ID;
    overlay.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(3,7,14,.88);display:flex;align-items:flex-end;justify-content:center;padding:12px;box-sizing:border-box;font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#fff';
    var box=document.createElement('div');
    box.style.cssText='width:min(680px,100%);max-height:88vh;overflow:auto;background:#111827;border:1px solid #334155;border-radius:18px;padding:16px;box-sizing:border-box;box-shadow:0 20px 70px rgba(0,0,0,.5)';
    var guard=window.__srSaveLoadGuardV430||{};
    var html='<div style="display:flex;justify-content:space-between;gap:12px;align-items:center"><div><div style="font-size:18px;font-weight:900">Récupération de sauvegarde</div><div style="font-size:12px;color:#94a3b8;margin-top:3px">'+BUILD+' · restauration uniquement après confirmation</div></div><button data-sr-close style="border:0;border-radius:10px;padding:8px 11px;background:#243044;color:#fff;font-weight:800">Fermer</button></div>';
    if(guard.blocked)html+='<div style="margin-top:12px;padding:11px;border-radius:11px;background:#3a1d22;border:1px solid #d45b68;color:#ffd7dc;font-size:12px;line-height:1.45"><b>Protection active :</b> le chargement principal a échoué. Les sauvegardes automatiques sont bloquées pour éviter d’écraser ton ancienne partie.</div>';
    html+='<button data-sr-export-all style="width:100%;margin-top:12px;border:1px solid #60a5fa;border-radius:11px;padding:11px;background:#17365f;color:#fff;font-weight:900">Exporter toutes les données locales</button>'+
      '<div style="margin-top:6px;font-size:11px;color:#94a3b8;line-height:1.4">Ce fichier permet de rechercher les fragments de progression, d’équipement et de familiers encore présents sur cet appareil.</div>';
    if(!list.length){
      html+='<div style="margin-top:14px;padding:14px;border-radius:12px;background:#182234;color:#cbd5e1">Aucune sauvegarde Shadow exploitable trouvée dans le stockage de ce navigateur.</div>';
    }else{
      html+='<div style="margin-top:12px;font-size:12px;line-height:1.45;color:#cbd5e1">Compare les records avant toute restauration. Tu peux exporter une copie en JSON sans modifier la partie actuelle.</div>';
      for(var i=0;i<list.length;i++){
        var c=list[i],better=aheadOf(c,active),same=active&&c.raw===active.raw&&c.key!==SAVE_KEY;
        html+='<div style="margin-top:10px;padding:12px;border-radius:13px;background:#172033;border:1px solid '+(better?'#3fb950':'#2b3a52')+'">'+
          '<div style="display:flex;justify-content:space-between;gap:8px"><div style="font-weight:900">'+esc(sourceLabel(c))+(better?' · progression supérieure détectée':'')+'</div><div style="font-size:11px;color:#94a3b8">'+esc(c.key)+'</div></div>'+
          '<div style="margin-top:7px;font-size:13px"><b>'+esc(c.name)+'</b> · record <b>'+c.recordFloor+'</b> · étage '+c.floor+' · niveau '+c.level+'</div>'+
          '<div style="margin-top:4px;font-size:12px;color:#aebbd0">Puissance '+c.power.toLocaleString('fr-FR')+' · équipement '+c.inventory+' · familiers '+c.pets+' · '+esc(dateLabel(c.lastSeen))+(same?' · copie identique à l’actuelle':'')+'</div>'+
          '<div style="display:flex;gap:8px;margin-top:10px"><button data-sr-export="'+esc(c.key)+'" style="flex:1;border:1px solid #3b4d68;border-radius:10px;padding:8px;background:#202c40;color:#fff;font-weight:800">Exporter</button>'+
          (c.key===SAVE_KEY?'':'<button data-sr-restore="'+esc(c.key)+'" style="flex:1;border:0;border-radius:10px;padding:8px;background:'+(better?'#238636':'#334155')+';color:#fff;font-weight:900">Restaurer</button>')+'</div></div>';
      }
    }
    box.innerHTML=html;overlay.appendChild(box);document.body.appendChild(overlay);
    overlay.addEventListener('click',function(e){
      var t=e.target;
      if(t===overlay||t.hasAttribute('data-sr-close')){closeRecovery();return;}
      if(t.hasAttribute&&t.hasAttribute('data-sr-export-all')){exportAllLocalData();return;}
      var ex=t.getAttribute&&t.getAttribute('data-sr-export');if(ex){exportCandidate(ex);return;}
      var rs=t.getAttribute&&t.getAttribute('data-sr-restore');if(rs){restoreCandidate(rs);}
    });
  }



  if(IS_SMOKE){
    window.__srSaveSafetyV340={
      saveKey:SAVE_KEY,backupPrefix:BACKUP_PREFIX,backupSlots:BACKUP_SLOTS,
      bestKey:BEST_KEY,ancestralKey:ANCESTRAL_KEY,minInterval:MIN_INTERVAL,
      snapshot:function(){return false;},restore:function(){return false;},smokeIsolated:true
    };
    return;
  }

  window.__srSaveSafetyV340={
    saveKey:SAVE_KEY,backupPrefix:BACKUP_PREFIX,backupSlots:BACKUP_SLOTS,
    bestKey:BEST_KEY,ancestralKey:ANCESTRAL_KEY,minInterval:MIN_INTERVAL,
    snapshot:snapshot,restore:restore,pinBest:pinBest,pinAncestral:pinAncestral,smokeIsolated:false
  };

  window.__srSaveSafetyV340.scan=scan;
  window.__srSaveSafetyV340.openRecovery=openRecovery;
  window.__srSaveSafetyV340.exportCandidate=exportCandidate;
  window.__srSaveSafetyV340.restoreCandidate=restoreCandidate;
  window.__srSaveSafetyV340.aheadOf=aheadOf;
  window.__srSaveRecoveryV341={scan:scan,open:openRecovery,exportCandidate:exportCandidate,exportAllLocalData:exportAllLocalData,restoreCandidate:restoreCandidate,aheadOf:aheadOf,pinBest:pinRescue,rescueKey:RESCUE_KEY};

  snapshot();
  pinRescue();
  function mountRecovery(){
    var list=scan(),active=activeOf(list);
    var guard=window.__srSaveLoadGuardV430;
    if(FORCE_RECOVERY||(guard&&guard.blocked)||suspiciousReset(active))openRecovery();
  }
  if(document.readyState==='complete')setTimeout(mountRecovery,0);
  else window.addEventListener('load',function(){setTimeout(mountRecovery,0);},{once:true});

  try{
    if(typeof saveNow==='function'&&!saveNow.__srSaveSafetyV340){
      var previousSaveNow=saveNow;
      var safeSaveNow=function(){
        snapshot();
        return previousSaveNow.apply(this,arguments);
      };
      safeSaveNow.__srSaveSafetyV340=true;
      safeSaveNow.__srPreviousSaveNow=previousSaveNow;
      saveNow=safeSaveNow;
    }
  }catch(_){}
})();