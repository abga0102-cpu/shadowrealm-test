/* GO331: small custom challenges, isolated to Partie test. */
(function(){
"use strict";
if(!window.__srPracticeRequested317)return;
  const labels=Object.freeze({gold:"Or",minerai:"Minerais",gems:"Rubis",eclat:"Étincelles",essence:"Essences"});
  const metricNames={egg:"Éclore des œufs",forges:"Forger des pièces",floor:"Atteindre un étage",raid:"Gagner des raids",hero:"Monter le niveau du héros"};
  const personalId=id=>/^perso331-[1-9][0-9]{0,2}$/.test(id);
  const measure=(s,k)=>Math.max(0,Math.floor(Number(({egg:s.practiceEggsHatched331,forges:s.forge?.lifetimeCount,floor:s.recordFloor,raid:s.accomplishments?.raidWins,hero:s.level})[k])||0));
  const validGoal=c=>!!c&&typeof c.title==="string"&&c.title.trim().length>0&&c.title.length<=48&&Object.hasOwn(metricNames,c.metric)&&Number.isSafeInteger(c.target)&&c.target>=1&&c.target<=(c.metric==="floor"?800:100000)&&Number.isSafeInteger(c.baseline)&&c.baseline>=0&&validConfig(c)&&(c.claimed===undefined||typeof c.claimed==="boolean");
  const personal=id=>personalId(id)&&Object.hasOwn(S.practiceCustom331||{},id)&&validGoal(S.practiceCustom331[id])?S.practiceCustom331[id]:null;
  const progress=c=>Math.max(0,measure(S,c.metric)-c.baseline);
  const claimed=id=>personal(id)?.claimed===true;
  const ready=id=>{const c=personal(id);return !!c&&progress(c)>=c.target;};
  const validConfig=c=>!!c&&Object.hasOwn(labels,c.resource)&&Number.isSafeInteger(c.amount)&&c.amount>0&&c.amount<=1000000000;
  function commit(candidate){
   const r=forgeCheckpointGO214(candidate);
   if(!r.ok)return false;
   S=candidate;dirty=false;return true;
  }
  function collect(id){
   if(!window.ShadowreachPractice317?.valid(S)||claimed(id)||!ready(id))return false;
   const c=personal(id),candidate=JSON.parse(JSON.stringify(S));
   const previous=Number(candidate[c.resource]??0),next=previous+c.amount;
   if(!Number.isSafeInteger(previous)||previous<0||!Number.isSafeInteger(next))return false;
   candidate[c.resource]=next;candidate.practiceCustom331[id].claimed=true;
   return commit(candidate);
  }
  function createGoal(title,metric,target,resource,amount){
   if(!window.ShadowreachPractice317?.valid(S))return false;
   const c={title:title.trim(),metric,target,resource,amount,baseline:(metric==="raid"||metric==="forges"||metric==="egg")?measure(S,metric):0};
   if(!validGoal(c))return false;
   const candidate=JSON.parse(JSON.stringify(S));
   if(!candidate.practiceCustom331||Array.isArray(candidate.practiceCustom331)||typeof candidate.practiceCustom331!=="object")candidate.practiceCustom331={};
   let num=1;while(Object.hasOwn(candidate.practiceCustom331,"perso331-"+num)&&num<=100)num++;
   if(num>100)return false;
   candidate.practiceCustom331["perso331-"+num]=c;
   return commit(candidate);
  }
  function personalRows(){
   const goals=Object.keys(S.practiceCustom331||{}).filter(id=>personal(id));
   return goals.length?'<h3 style="margin:12px 0 4px">Mes succès</h3>'+goals.slice().reverse().map(id=>{
    const c=personal(id),done=ready(id),received=claimed(id);
    return '<div class="card" data-custom-goal="'+id+'" style="padding:10px;margin:6px 0;overflow-wrap:anywhere"><b>'+esc(c.title)+'</b>'+
     '<div style="font-size:13px">'+metricNames[c.metric]+' · '+Math.min(c.target,progress(c))+'/'+c.target+'</div>'+
     '<div style="font-size:13px">'+(received?'Récompense récupérée':c.amount.toLocaleString("fr-FR")+" "+labels[c.resource])+'</div>'+
     (done&&!received?'<button type="button" class="btn" data-practice-claim="'+id+'" style="min-height:44px;width:100%;margin-top:5px">Récupérer</button>':'')+'</div>';
   }).join(''):'';
  }
  function openCustom(){
   const input=' style="min-height:44px;width:100%;max-width:100%;font-size:16px;padding:8px;box-sizing:border-box"';
   const field=(title,body)=>'<label style="display:grid;gap:4px;min-width:0">'+title+body+'</label>';
   showPanel('<div id="srPracticeCustom331" style="display:grid;gap:9px">'+
    field('Nom du succès','<input id="srCustomTitle331" maxlength="48"'+input+' placeholder="Ex. Apprenti forgeron">')+
    field('Objectif','<select id="srCustomMetric331"'+input+'>'+Object.keys(metricNames).map(k=>'<option value="'+k+'">'+metricNames[k]+'</option>').join('')+'</select>')+
    field('Cible','<input id="srCustomTarget331"'+input+' inputmode="numeric" placeholder="Ex. 10">')+
    field('Ressource','<select id="srCustomResource331"'+input+'>'+Object.keys(labels).map(k=>'<option value="'+k+'">'+labels[k]+'</option>').join('')+'</select>')+
    field('Montant','<input id="srCustomAmount331"'+input+' inputmode="numeric" placeholder="Ex. 100">')+
    '<p style="font-size:12px;margin:0">Les éclosions, les pièces forgées et les raids comptent à partir de la création du succès.</p><p id="srCustomError331" role="status" style="margin:0;color:#ffd69c"></p>'+
    '<button type="button" class="btn" data-custom-save style="min-height:44px">Créer le succès</button><button type="button" class="btn ghost" data-practice-back style="min-height:44px">Retour</button></div>','Créer un succès');
   bind();
  }
  function showPanel(html,title){
   const current=document.querySelector("#overlay #srPracticeSuccess331,#overlay #srPracticeCustom331");
   if(current){
    const template=document.createElement("template");template.innerHTML=html;
    const next=template.content.firstElementChild;
    if(next){
     const overlay=current.closest("#overlay");
     current.replaceWith(next);const head=overlay?.querySelector(".mhead .mt");if(head)head.textContent=title;
     next.closest(".mbody")?.scrollTo(0,0);
    }
   }else openModal(html,title);
  }
  function open(){
   if(!window.ShadowreachPractice317?.valid(S))return;
   showPanel('<div id="srPracticeSuccess331"><button type="button" class="btn" data-custom-create style="min-height:44px;width:100%">Créer un succès</button>'+(personalRows()||'<p style="font-size:13px">Crée ton premier défi. Par exemple : éclore 2 œufs.</p>')+'</div>','Succès');
   bind();
  }
  ACT.practiceSuccess331=open;
  function bind(){
   const panel=document.querySelector("#srPracticeSuccess331,#srPracticeCustom331");
   if(panel)panel.querySelectorAll("button").forEach(button=>button.onclick=handle);
  }
  function handle(e){
   const b=e.currentTarget;
   e.preventDefault();e.stopImmediatePropagation();
   if(b.hasAttribute("data-custom-create")){openCustom();return;}
   if(b.hasAttribute("data-custom-save")){
    const val=k=>document.getElementById("srCustom"+k+"331")?.value?.trim()||"";
    const target=val("Target"),amount=val("Amount");
    if(/^\d+$/.test(target)&&/^\d+$/.test(amount)&&createGoal(val("Title"),val("Metric"),Number(target),val("Resource"),Number(amount))){open();return;}
    document.getElementById("srCustomError331").textContent="Vérifie le nom, la cible et le montant. Maximum : 100 succès.";return;
   }
   if(b.hasAttribute("data-practice-claim")){if(collect(b.dataset.practiceClaim)){open();toast("Récompense de test récupérée",true);}return;}
   if(b.hasAttribute("data-practice-back"))open();
  }
})();
