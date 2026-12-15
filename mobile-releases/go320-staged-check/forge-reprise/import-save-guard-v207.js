/* SHADOWREACH · Authoritative save import guard V207
   Import is a state replacement: raid key counts from the JSON remain authoritative.
   No daily reset is executed during import. */
(function(){
  'use strict';
  if(window.__srImportSaveGuardV207)return;
  window.__srImportSaveGuardV207=true;
  if(typeof ACT!=='object'||!ACT)return;

  /* Reject non-save JSON before migrate() can silently create a fresh hero.
     Keep legacy saves compatible: no version number is required. */
  function isSaveObject(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))return false;
    /* Every known exported/legacy fixture contains these independent structures.
       Reject partial JSON even if it happens to contain valid numeric fields. */
    if(!Array.isArray(raw.inventory))return false;
    if(!raw.equipped||typeof raw.equipped!=='object'||Array.isArray(raw.equipped))return false;
    if(raw.pets!=null&&!Array.isArray(raw.pets))return false;
    if(raw.level!=null&&(!Number.isFinite(Number(raw.level))||Number(raw.level)<1))return false;
    if(raw.floor!=null&&(!Number.isFinite(Number(raw.floor))||Number(raw.floor)<1))return false;
    if(raw.recordFloor!=null&&(!Number.isFinite(Number(raw.recordFloor))||Number(raw.recordFloor)<1))return false;
    var hasProgress=(raw.level!=null||raw.floor!=null||raw.recordFloor!=null);
    var hasIdentity=(raw.version!=null||raw.v!=null||typeof raw.playerName==='string'||
      ['stats','forge','raids','skills','pets'].some(function(k){return raw[k]!=null;}));
    return hasProgress&&hasIdentity;
  }
  window.__srIsSaveObjectV508=isSaveObject;

  function smokeSafeGO138(){return typeof SMOKE!=='undefined'&&SMOKE;}
  ACT.importSave=function(){
    var inp=document.createElement('input');
    inp.type='file';
    inp.accept='.json,application/json';
    inp.onchange=function(){
      var f=inp.files&&inp.files[0];
      if(!f)return;
      var fr=new FileReader();
      fr.onload=function(){
        var previous=S;
        var persisted=false;
        var failure='Le fichier ne contient pas une sauvegarde Shadowreach valide.';
        window.__srLastImportGO138=null;
        try{
          var raw=JSON.parse(String(fr.result));
          if(!isSaveObject(raw))throw new Error('Not a Shadowreach save');
          failure='La sauvegarde est valide, mais sa migration a échoué.';
          var imported=migrate(raw,'Héros');
          if(!imported||typeof imported!=='object'||Array.isArray(imported)||!Array.isArray(imported.inventory)||!imported.raids||typeof imported.raids!=='object')throw new Error('Invalid migrated save');

          /* Migration may contain legacy compensation/default logic. Restore the
             imported key inventory afterwards so zero is preserved as zero. */
          if(raw&&raw.raids&&typeof raw.raids==='object'&&Array.isArray(RAID_IDS)){
            RAID_IDS.forEach(function(id){
              var rr=raw.raids[id];
              if(!rr)return;
              var k=Number(rr.keys);
              if(Number.isFinite(k)&&imported.raids&&imported.raids[id]){
                imported.raids[id].keys=Math.max(0,Math.floor(k));
              }
            });
          }
          if(raw&&Number.isFinite(Number(raw.universalKeys))){
            imported.universalKeys=Math.max(0,Math.floor(Number(raw.universalKeys)));
          }

          /* Import must not masquerade as a calendar change. The next real day
             will resume the normal daily reset automatically. */
          imported.lastKeyReset=raidKeyResetDayKey(Date.now());
          imported.eventDay=todayStr();
          delete imported.testDays;
          imported.power=computePower(imported);

          /* Import replaces the active save. Unlike opportunistic autosave
             snapshots, this backup is mandatory and must be verified. */
          var smoke=typeof SMOKE!=='undefined'&&SMOKE;
          var guard=window.__srSaveLoadGuardV430;
          var blocked=!!(guard&&guard.blocked);
          var activeRaw=null;
          if(!smoke){
            failure='Import annulé : la copie de sécurité de la partie actuelle n’a pas pu être enregistrée. Aucune sauvegarde n’a été supprimée.';
            activeRaw=localStorage.getItem('shadowreach.save.local');
            if(activeRaw!==null){
              var safety=window.__srSaveSafetyV340;
              var backed=localStorage.getItem('shadowreach.save.backup.v340.1')===activeRaw;
              if(!backed&&safety&&typeof safety.snapshot==='function')backed=safety.snapshot(activeRaw,true)===true&&localStorage.getItem('shadowreach.save.backup.v340.1')===activeRaw;
              // For an unreadable active save, retain the exact bytes in a dedicated
              // pre-import slot rather than silently deleting it. Never overwrite another copy.
              if(!backed&&blocked){
                var preKey='shadowreach.save.preimport.go138';
                var preRaw=localStorage.getItem(preKey);
                if(preRaw===null)localStorage.setItem(preKey,activeRaw);
                backed=localStorage.getItem(preKey)===activeRaw;
              }
              if(!backed||localStorage.getItem('shadowreach.save.local')!==activeRaw)throw new Error('Current save backup not secured');
            }
          }
          failure='Import non enregistré : stockage indisponible ou saturé. Conserve le fichier original et ne supprime pas les données du navigateur.';
          if(!smoke&&blocked){
            // Explicit file import is the recovery operation. Leave the automatic
            // write guard active until a validated replacement is durably stored.
            if(!guard||typeof guard.allowWrite!=='function')throw new Error('Recovery guard unavailable');
            if(localStorage.getItem('shadowreach.save.local')!==activeRaw)throw new Error('Active save changed');
            imported.lastSeen=Date.now();
            var bytes=JSON.stringify(imported);
            localStorage.setItem('shadowreach.save.local',bytes);
            if(localStorage.getItem('shadowreach.save.local')!==bytes)throw new Error('Recovery write not verified');
            persisted=true;
            S=imported;
            guard.allowWrite();
            refreshDerived();
          }else{
            S=imported;
            refreshDerived();
            if(saveNow()===false)throw new Error('Import could not be persisted');
            if(!smoke){
              var stored=JSON.parse(localStorage.getItem('shadowreach.save.local')||'null');
              if(!stored||stored.recordFloor!==S.recordFloor||stored.playerName!==S.playerName||stored.gold!==S.gold)throw new Error('Import readback mismatch');
            }
            persisted=true;
          }
          window.__srLastImportGO138={ok:true,record:S.recordFloor,power:S.power};
          startCampaign();
          nav('accueil');
          toast('Sauvegarde importée · record '+S.recordFloor+' · puissance '+Math.round(S.power),true);
        }catch(e){
          if(!persisted&&S!==previous){S=previous;try{refreshDerived();}catch(_){} }
          console.warn('import save V207 failed',e);
          window.__srLastImportGO138={ok:false,persisted:persisted,message:persisted?'Sauvegarde enregistrée, mais affichage interrompu. Recharge la même adresse.':failure};
          toast(window.__srLastImportGO138.message);
          if(!smokeSafeGO138()&&typeof window.alert==='function')window.alert(window.__srLastImportGO138.message);
        }
      };
      fr.onerror=function(){window.__srLastImportGO138={ok:false,message:'Impossible de lire ce fichier.'};toast(window.__srLastImportGO138.message);};
      fr.readAsText(f);
    };
    inp.click();
  };
})();
