"use strict";

const app = document.querySelector("#app");
const nav = document.querySelector("#step-nav");
const footer = document.querySelector("#footer-status");
const STORE = "raetselabend-v1";
// Optional overrides in raetsel.js: GAME.points.wallPerGroup / wallPerTheme / consonantPerWord.
const WALL_GROUP_POINTS = GAME.points.wallPerGroup ?? 1;
const WALL_THEME_POINTS = GAME.points.wallPerTheme ?? 1;
const CONSONANT_WORD_POINTS = GAME.points.consonantPerWord ?? 1;
const MODES = ["connection","fourth","wall","consonants","finale"];
const TITLES = {
  connection:"Was verbindet die 4 Begriffe?",
  fourth:"Wie lautet der vierte Begriff?",
  wall:"Die Wand",
  consonants:"Konsonantenchaos",
  finale:"Das Finale"
};
const NAV_LABELS = ["Verbindungen","Vierter Begriff","Wand","Konsonantenchaos","Finale"];
const letters = Array.from(GAME.finale.sentence);
const isLetter = s => /\p{L}/u.test(s);
const normalLetter = s => s.toLocaleLowerCase("de-DE");
const displayLetter = s => s === "ß" ? "ß" : s.toLocaleUpperCase("de-DE");
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function shuffle(items) {
  const values = [...items];
  for(let i=values.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [values[i],values[j]] = [values[j],values[i]];
  }
  return values;
}
function makeMask() {
  const provided = Array.from(GAME.finale.mask || "");
  if(provided.length === letters.length && provided.every((ch,i)=>ch==="_" ? isLetter(letters[i]) : ch===letters[i])) {
    return letters.map((ch,i)=>!isLetter(ch)||provided[i]!=="_");
  }
  // Fallback for an edited sentence: deterministically keep approximately half
  // of each word visible, including at least one letter of every word.
  const mask = letters.map(ch=>!isLetter(ch));
  let i=0;
  while(i<letters.length) {
    if(!isLetter(letters[i])){i++;continue}
    const start=i;
    while(i<letters.length&&isLetter(letters[i]))i++;
    const indices = Array.from({length:i-start},(_,j)=>start+j);
    indices.sort((a,b)=>((a*97+53)%137)-((b*97+53)%137));
    indices.slice(0,Math.ceil(indices.length*.47)).forEach(j=>mask[j]=true);
  }
  return mask;
}
const initialMask = makeMask();
function newState(){
  return {
    version:1,page:"welcome",mode:"connection",
    done:{connection:[],fourth:[]}, active:0, revealed:1, locked:false, solution:false, consonantWordIndex:0,
    wallOrder:shuffle(GAME.wall.flatMap((group,g)=>group.words.map((word,w)=>({id:g+"-"+w,group:g,word})))),
    wallSelected:[],wallFound:[],wallDeadline:0,wallStopped:false,wallRemaining:GAME.wallSeconds,wallRevealed:false,wallThemesRevealed:false,wallThemeCount:null,
    awards:{}, scoreMayBeIncomplete:false, points:null, purchasedPositions:[],frequencyLetters:[], purchasedHints:0, guesses:{}, sentenceSolved:false, objectSolved:false
  };
}
function loadState(){
  try{
    const old = JSON.parse(localStorage.getItem(STORE));
    if(old && old.version===1 && ["welcome","board","question","wallIntro","wall","score","finale"].includes(old.page)){
      if(old.wallSelected?.length>3)old.wallSelected=[];
      // Migrate saved games from the previous group-based consonants round.
      if(!Number.isInteger(old.consonantWordIndex)||old.consonantWordIndex<0){
        old.consonantWordIndex=0;
        if(old.page==="question"&&old.mode==="consonants"){
          old.locked=false;old.solution=false;old.revealed=1;
        }
      }
      // Older versions did not record individual right/wrong decisions.
      // Keep the game playable and flag a potentially incomplete total.
      if(!old.awards||typeof old.awards!=="object"||Array.isArray(old.awards)){
        old.awards={};
        old.scoreMayBeIncomplete=!!(old.done?.connection?.length||old.done?.fourth?.length||
          (old.mode==="consonants"&&(old.active>0||old.consonantWordIndex>0))||
          old.page==="score"||old.page==="finale");
      }
      // Old games did not have a separate wall-theme round.
      if(old.wallThemeCount===undefined){
        old.wallThemeCount=null;old.wallThemesRevealed=false;
        if(old.mode==="consonants"||old.mode==="finale")old.scoreMayBeIncomplete=true;
      }
      return old;
    }
  }catch(err){}
  return newState();
}
let state=loadState();
let wallShaking=false;
let flashTimer=null;
function save(){
  try{localStorage.setItem(STORE,JSON.stringify(state))}catch(err){}
}
function go(page,mode=state.mode){
  state.page=page;state.mode=mode;save();render();
  window.scrollTo({top:0,behavior:"instant"});
}
function actionButton(label,action,style="primary",extra="",disabled=false){
  return `<button type="button" class="button ${style}" data-action="${action}" ${disabled?"disabled":""} ${extra}>${label}</button>`;
}
function arrow(){return '<span class="arrow" aria-hidden="true">→</span>'}
function gradeButtons(points){
  return `<div class="actions">
    ${actionButton("Falsch (+0)","grade-answer","secondary",'data-correct="false"')}
    ${actionButton("Richtig (+"+points+")","grade-answer","primary",'data-correct="true"')}
  </div>`;
}
function totalEarned(){
  const judged=Object.values(state.awards).reduce((sum,points)=>sum+points,0);
  // Only previously found groups count; showing the wall solution does not award points.
  return judged+new Set(state.wallFound).size*WALL_GROUP_POINTS+(state.wallThemeCount??0)*WALL_THEME_POINTS;
}
function gradeAnswer(correct){
  if(state.page!=="question"||!state.solution)return;
  const consonants=state.mode==="consonants";
  if(!consonants&&state.mode!=="connection"&&state.mode!=="fourth")return;
  const key=consonants?`consonants:${state.active}:${state.consonantWordIndex}`:`${state.mode}:${state.active}`;
  if(Object.prototype.hasOwnProperty.call(state.awards,key))return;
  const possible=consonants?CONSONANT_WORD_POINTS:GAME.points[state.mode][state.revealed-1];
  state.awards[key]=correct?possible:0;
  // Advance and save in the same step, so an answer cannot be scored twice.
  if(consonants)nextConsonant();
  else finishQuestion();
}
function progress(done,total,active=false){
  return `<div class="round-progress" aria-label="${done} von ${total} abgeschlossen">${Array.from({length:total},(_,i)=>`<span class="progress-dot ${i<done?'done':i===done&&active?'active':''}"></span>`).join("")}<span>${done} / ${total}</span></div>`;
}
function section(title,sub="",right="",eyebrow=""){
  return `<div class="section-header"><div>${eyebrow?`<p class="eyebrow">${escapeHTML(eyebrow)}</p>`:""}<h1>${escapeHTML(title)}</h1>${sub?`<p class="lede">${escapeHTML(sub)}</p>`:""}</div>${right}</div>`;
}
function renderNav(){
  const current=state.page==="welcome"?-1:MODES.indexOf(state.mode);
  nav.innerHTML=NAV_LABELS.map((label,i)=>`<span class="step ${i===current?'current':i<current?'done':''}" ${i===current?'aria-current="step"':''}>${escapeHTML(label)}</span>`).join("");
  document.querySelector("#restart").hidden=state.page==="welcome";
  footer.textContent=state.page==="welcome"?"":"Spielstand wird lokal gespeichert.";
}
function render(){
  const scrollY=window.scrollY;
  const activeAction=document.activeElement instanceof HTMLElement
    ?document.activeElement.closest("#app [data-action]")
    :null;
  const activeData=activeAction?{...activeAction.dataset}:null;
  renderNav();
  if(state.page==="welcome")renderWelcome();
  else if(state.page==="board")renderBoard();
  else if(state.page==="question")renderQuestion();
  else if(state.page==="wallIntro")renderWall(true);
  else if(state.page==="wall")renderWall(false);
  else if(state.page==="score")renderScore();
  else if(state.page==="finale")renderFinale();
  if(activeData){
    const nextAction={lock:"solution",solution:"grade-answer","wall-solution":"wall-themes","wall-themes":"grade-wall-themes"}[activeData.action]||activeData.action;
    const focusTarget=Array.from(app.querySelectorAll("[data-action]")).find(element=>
      !element.disabled&&element.dataset.action===nextAction&&
      (nextAction!==activeData.action||Object.entries(activeData).every(([key,value])=>key==="action"||element.dataset[key]===value))
    );
    focusTarget?.focus({preventScroll:true});
  }
  window.scrollTo({top:scrollY,behavior:"instant"});
}
function renderWelcome(){
  app.innerHTML=`<section class="hero">
    <div><p class="eyebrow">Das Knobelspiel</p><h1>Na<span class="brand-dot">,</span><br>was denn<span class="brand-dot">?</span></h1>
    <p>Vier Knobelrunden. Ein letztes Geheimnis. Wie viele Hinweise brauchst du?</p>
    ${actionButton("Spiel starten "+arrow(),"start","primary large")}
    <div class="hero-rounds"><span>Verbindungen</span><span>Vierter Begriff</span><span>Die Wand</span><span>Konsonantenchaos</span></div></div>
    <div class="hero-photo"><img src="assets/hunde.jpeg" alt="Sechs Hundeporträts im Vintage-Stil"></div>
  </section>`;
}
function dogPhoto(i,extra=""){
  const dog=GAME.dogs[i];
  const [x,y]=dog.position.split(" ").map(Number.parseFloat);
  return `<span class="dog-photo ${extra}" style="--dog-left:${-2*x}%;--dog-top:${-y}%" aria-hidden="true"><img src="assets/hunde.jpeg" alt=""></span>`;
}
function renderBoard(){
  const {mode}=state;
  const done=state.done[mode];
  const total=GAME[mode].length;
  const allDone=done.length===total;
  app.innerHTML=section(TITLES[mode],allDone?"Alle Motive sind gespielt.":"Wähle ein Motiv, um ein Rätsel zu öffnen.",progress(done.length,total),mode==="connection"?"Runde 1":"Runde 2")+
  `<div class="dog-grid">
    ${GAME.dogs.map((dog,i)=>`<button type="button" data-action="choose" data-index="${i}" class="dog-card ${done.includes(i)?'done':''}" ${done.includes(i)?'disabled':''} aria-label="${escapeHTML(dog.name)}${done.includes(i)?', gespielt':''}">
      ${dogPhoto(i)}
      <span class="dog-caption"><strong>${escapeHTML(dog.name)}</strong><span class="arrow" aria-hidden="true">${done.includes(i)?'✓':'→'}</span></span>
    </button>`).join("")}
  </div>
  <div class="board-bottom"><p>${done.length} von ${total} Rätseln gespielt</p>${allDone?actionButton("Zur nächsten Runde "+arrow(),"next-mode"):""}</div>`;
}
function selectQuestion(idx){
  if(state.done[state.mode]?.includes(idx))return;
  Object.assign(state,{active:idx,revealed:1,locked:false,solution:false});
  go("question");
}
function currentQuestion(){return GAME[state.mode][state.active]}
function visibleLimit(){return state.mode==="fourth"?3:4}
function consonantWord(word){return word.replace(/[aeiouäöüéèêáàâíìóòúù]/giu,"").toLocaleUpperCase("de-DE")}
function renderQuestion(){
  if(state.mode==="consonants"){renderConsonantQuestion();return}
  const m=state.mode, q=currentQuestion(), isFourth=m==="fourth";
  const imageQuestion=!!q.images, points=GAME.points[m][state.revealed-1];
  const done=state.done[m].length;
  const total=GAME[m].length;
  const max=visibleLimit();
  const shown=state.solution?4:state.revealed;
  app.innerHTML=section(TITLES[m],"",progress(done,total,true),m==="connection"?"Runde 1":"Runde 2")+
  `<div class="question-top">
    <div class="dog-identity">${dogPhoto(state.active)}<span>${escapeHTML(GAME.dogs[state.active].name)}</span></div>
    <div class="points-tag"><b>${points}</b> ${points===1?"Punkt":"Punkte"} ${state.locked?"beim Einloggen":"möglich"}</div>
  </div>
  <div class="clue-grid" aria-label="Hinweise">
    ${Array.from({length:4},(_,i)=>{
      const isMissing=isFourth&&i===3;
      const isOpen=i<shown&&(!isMissing||state.solution);
      if(isOpen){
        const special=isMissing?'fourth-answer':'';
        if(imageQuestion) return `<div class="clue image open ${special}"><img src="${escapeHTML(q.images[i])}" alt="${isMissing?"Vierter Begriff":"Hinweis "+(i+1)}"></div>`;
        const word=isMissing?q.fourth:q.clues[i];
        return `<div class="clue open ${special}"><span class="clue-word">${escapeHTML(word)}</span>${isMissing?'<span class="clue-small">Vierter Begriff</span>':""}</div>`;
      }
      if(isMissing)return `<div class="clue missing unavailable ${imageQuestion?'image':''}"><span class="placeholder">?</span><span class="clue-small">Vierter Begriff</span></div>`;
      return `<button type="button" class="clue hidden ${imageQuestion?'image':''}" data-action="clue" aria-label="Nächsten Hinweis aufdecken" ${state.locked?'disabled':''}><span class="placeholder">· · ·</span></button>`;
    }).join("")}
  </div>`;
  if(state.solution) {
    app.innerHTML+=`<div class="answer-panel"><p class="eyebrow">Auflösung</p><h2>${escapeHTML(q.answer)}</h2><p>${escapeHTML(q.explanation||"")}</p></div>
    <div class="question-actions"><span class="help">Bewerte die Antwort. Danach geht es zurück zur Motivwahl.</span>
    ${gradeButtons(points)}</div>`;
  } else if(state.locked) {
    app.innerHTML+=`<div class="locked-panel"><div><strong>Antwort eingeloggt.</strong><p>Die Hinweise sind gesperrt. Die Lösung wird erst mit dem nächsten Klick sichtbar.</p></div>${actionButton("Auflösung zeigen","solution","primary")}</div>`;
  } else {
    app.innerHTML+=`<div class="question-actions"><span class="help">${state.revealed<max?"Entdecke den nächsten Hinweis oder logge deine Antwort ein.":"Alle Hinweise sind aufgedeckt. Logge deine Antwort ein."}</span><div class="actions">
      ${actionButton("Nächster Hinweis "+arrow(),"clue","secondary","",state.revealed>=max)}
      ${actionButton("Antwort einloggen","lock","primary")}</div></div>`;
  }
}
function nextClue(){
  if(state.page!=="question"||state.mode==="consonants"||state.locked||state.revealed>=visibleLimit())return;
  state.revealed++;save();render();
}
function finishQuestion(){
  if(!state.solution||state.mode==="consonants")return;
  if(!state.done[state.mode].includes(state.active))state.done[state.mode].push(state.active);
  state.locked=false;state.solution=false;go("board");
}
function nextMode(){
  if(state.page!=="board"||state.done[state.mode].length!==GAME[state.mode].length)return;
  if(state.mode==="connection")go("board","fourth");
  else go("wallIntro","wall");
}
// ------- Wall -------
function secondsLeft(){
  if(state.wallStopped)return state.wallRemaining;
  if(!state.wallDeadline)return GAME.wallSeconds;
  return Math.max(0,Math.ceil((state.wallDeadline-Date.now())/1000));
}
function formatTime(s){return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function beginWall(){
  state.wallDeadline=Date.now()+GAME.wallSeconds*1000;
  state.wallRemaining=GAME.wallSeconds;state.wallStopped=false;state.wallFound=[];state.wallSelected=[];state.wallRevealed=false;
  state.wallThemesRevealed=false;state.wallThemeCount=null;
  go("wall","wall");
}
function renderWall(intro){
  const found=state.wallFound.length, ended=state.wallStopped;
  const total=GAME.wall.length;
  const showGroups=!intro&&state.wallRevealed;
  const showThemes=showGroups&&state.wallThemesRevealed;
  const time=intro?GAME.wallSeconds:secondsLeft();
  const progressValue=100*time/GAME.wallSeconds;
  // After the timer, arrange all four revealed groups in separate colored rows.
  // This includes groups the player did not find, without adding group points.
  const order=showGroups?[...state.wallOrder].sort((a,b)=>a.group-b.group||a.id.localeCompare(b.id)):state.wallOrder;
  const lines=order.map(x=>{
    const groupFound=state.wallFound.includes(x.group);
    const isColored=!intro&&(groupFound||showGroups);
    const selected=!intro&&state.wallSelected.includes(x.id);
    return `<button type="button" data-action="wall-tile" data-id="${x.id}" class="wall-tile ${intro?"blank":""} ${isColored?"group-"+x.group:""} ${selected?"selected":""} ${selected&&wallShaking?"shake":""}" ${intro||isColored||ended||wallShaking?'disabled':''} aria-pressed="${selected}">${intro?"":escapeHTML(x.word)}</button>`;
  }).join("");
  const subtitle=intro?"Finde vier Gruppen aus jeweils vier zusammengehörenden Begriffen. Die Uhr startet, sobald die Wand aufgedeckt wird.":
    showThemes?"Die Oberthemen sind aufgedeckt.":
    showGroups?"Alle Gruppen sind jetzt sichtbar. Benenne ihre vier Oberthemen – auch die der Gruppen, die du nicht selbst gefunden hast.":
    ended?"Deine gefundenen Gruppen stehen fest. Decke nun alle Gruppen auf, um die Oberthemen zu erraten.":
    "Wähle vier Begriffe aus, die zusammengehören.";
  const status=intro?"Bereit?":(showThemes||showGroups)?"":ended?(found===total?"Alle vier Gruppen gefunden!":"Die Zeit ist abgelaufen."):
    state.wallSelected.length+"/4 ausgewählt · "+found+"/"+total+" Gruppen gefunden";
  app.innerHTML=section(TITLES.wall,subtitle,progress(found,total),"Runde 3")+
    `<div class="wall-layout"><div><div class="wall-grid">${lines}</div>
    ${showThemes?`<div class="legend">${GAME.wall.map((g,i)=>`<div class="legend-item"><span class="legend-swatch group-${i}"></span><div><strong>${escapeHTML(g.title)}</strong><small>${escapeHTML(g.explanation||g.words.join(" · "))}</small></div></div>`).join("")}</div>`:""}
    </div><div class="wall-sidebar"><aside class="wall-side">
      <p class="eyebrow">Verbleibende Zeit</p><div id="timer" class="timer ${time<=30?"urgent":""}">${formatTime(time)}</div>
      <div class="timer-track"><div id="timer-fill" class="timer-fill" style="width:${progressValue}%"></div></div>
      ${status?`<p class="wall-status">${status}</p>`:""}
      ${ended?`<p class="wall-status"><strong>${found*WALL_GROUP_POINTS} ${found*WALL_GROUP_POINTS===1?"Punkt":"Punkte"}</strong> für gefundene Gruppen</p>`:""}
      ${intro?actionButton("Wand aufdecken","begin-wall"):showThemes?"":showGroups?actionButton("Oberthemen auflösen","wall-themes"):ended?actionButton("Alle Gruppen zeigen","wall-solution"):''}
    </aside>${showThemes?`<section class="wall-score">
      <p class="eyebrow">Punkte für Oberthemen</p>
      <p class="wall-score-help">Wie viele waren richtig? Je Thema: ${WALL_THEME_POINTS} ${WALL_THEME_POINTS===1?"Punkt":"Punkte"}.</p>
      <div class="wall-score-options">${Array.from({length:total+1},(_,n)=>actionButton(n+" richtig","grade-wall-themes","secondary",'data-count="'+n+'"')).join("")}</div>
    </section>`:""}</div></div>`;
}
function showWallGroups(){
  if(state.page!=="wall"||!state.wallStopped||state.wallRevealed)return;
  state.wallRevealed=true;save();render();
}
function showWallThemes(){
  if(state.page!=="wall"||!state.wallStopped||!state.wallRevealed||state.wallThemesRevealed)return;
  state.wallThemesRevealed=true;save();render();
}
function gradeWallThemes(count){
  if(state.page!=="wall"||!state.wallStopped||!state.wallRevealed||!state.wallThemesRevealed||
    state.wallThemeCount!==null||!Number.isInteger(count)||count<0||count>GAME.wall.length)return;
  state.wallThemeCount=count;
  // This transition also saves the group points and independently earned theme points.
  startConsonants();
}
function pickWall(id){
  if(state.page!=="wall"||state.wallStopped||wallShaking)return;
  if(secondsLeft()<=0){endWall();return}
  const tile=state.wallOrder.find(t=>t.id===id);
  if(!tile||state.wallFound.includes(tile.group))return;
  const selection=state.wallSelected;
  if(selection.includes(id)){state.wallSelected=selection.filter(x=>x!==id);save();render();return}
  selection.push(id);
  if(selection.length<4){save();render();return}
  const picked=selection.map(id=>state.wallOrder.find(t=>t.id===id));
  if(picked.every(t=>t.group===picked[0].group)){
    state.wallFound.push(picked[0].group);state.wallSelected=[];
    if(state.wallFound.length===GAME.wall.length){endWall();return}
    save();render();
  } else {
    wallShaking=true;render();
    clearTimeout(flashTimer);
    flashTimer=setTimeout(()=>{
      wallShaking=false;state.wallSelected=[];
      if(state.page==="wall"){save();render()}
    },440);
  }
}
function endWall(){
  state.wallRemaining=secondsLeft();state.wallStopped=true;state.wallSelected=[];
  wallShaking=false;clearTimeout(flashTimer);save();render();
}
function wallTick(){
  if(state.page!=="wall"||state.wallStopped)return;
  const seconds=secondsLeft();
  if(seconds<=0){endWall();return}
  const timer=document.getElementById("timer"), fill=document.getElementById("timer-fill");
  if(timer){timer.textContent=formatTime(seconds);timer.classList.toggle("urgent",seconds<=30)}
  if(fill)fill.style.width=100*seconds/GAME.wallSeconds+"%";
}
setInterval(wallTick,200);
// ------- Konsonantenchaos: category visible throughout, one word at a time -------
function startConsonants(){
  state.active=0;state.consonantWordIndex=0;state.revealed=1;state.locked=false;state.solution=false;
  go("question","consonants");
}
function renderConsonantQuestion(){
  const q=GAME.consonants[state.active];
  const total=GAME.consonants.length;
  const wordIndex=Math.min(state.consonantWordIndex,q.clues.length-1);
  const lastWord=wordIndex===q.clues.length-1;
  const lastCategory=state.active===total-1;
  // Optional "category" field can override the existing answer as the category heading.
  const category=q.category||q.answer;
  const label=lastWord?(lastCategory?"Zum Finale":"Nächste Kategorie"):"Nächstes Wort";
  app.innerHTML=section(TITLES.consonants,"Ergänze die fehlenden Vokale.","","Runde 4")+
    `<section class="consonant-round">
      <div class="section-header" style="align-items:center;margin-bottom:20px">
        <div>
          <p class="eyebrow" style="margin-bottom:7px">Kategorie ${state.active+1} von ${total}</p>
          <h2>${escapeHTML(category)}</h2>
          ${q.explanation?`<p class="lede" style="font-size:15px;margin-top:8px">${escapeHTML(q.explanation)}</p>`:""}
        </div>
        <div class="round-progress" aria-label="Wort ${wordIndex+1} von ${q.clues.length}">
          ${q.clues.map((_,i)=>`<span class="progress-dot ${i<wordIndex||(i===wordIndex&&state.solution)?'done':i===wordIndex?'active':''}"></span>`).join("")}
          <span>Wort ${wordIndex+1} / ${q.clues.length}</span>
        </div>
      </div>
      <div class="clue-grid" aria-label="Wörter dieser Kategorie">
        ${q.clues.slice(0,wordIndex+1).map((word,i)=>{
          const solved=i<wordIndex||(i===wordIndex&&state.solution);
          const current=i===wordIndex;
          return `<div class="clue ${current?'open ':''}${solved?'fourth-answer':'consonant'}" data-word-index="${i}"><span class="clue-word">${escapeHTML(solved?word:consonantWord(word))}</span></div>`;
        }).join("")}
      </div>
      <div class="question-actions" ${state.solution?"":'style="justify-content:flex-end"'}>
        ${state.solution?`<span class="help">Danach: ${escapeHTML(label)}.</span>${gradeButtons(CONSONANT_WORD_POINTS)}`:actionButton("Auflösung zeigen","consonant-solution")}
      </div>
    </section>`;
}
function showConsonantSolution(){
  if(state.page!=="question"||state.mode!=="consonants"||state.solution)return;
  state.solution=true;save();render();
}
function nextConsonant(){
  if(state.page!=="question"||state.mode!=="consonants"||!state.solution)return;
  const q=GAME.consonants[state.active];
  if(state.consonantWordIndex+1<q.clues.length){
    state.consonantWordIndex++;
  }else if(state.active+1<GAME.consonants.length){
    state.active++;state.consonantWordIndex=0;
  }else{
    go("score","finale");return;
  }
  state.solution=false;state.locked=false;state.revealed=1;
  save();render();
}
// ------- Finale -------
function renderScore(){
  app.innerHTML=`<section class="score-layout"><p class="eyebrow">Alle vier Runden abgeschlossen</p><h1>Danke fürs Spielen!</h1>
  <p>Jetzt wartet noch das letzte Geheimnis. Deine erspielten Punkte sind vorausgefüllt. Du kannst die Summe bei Bedarf korrigieren.</p>
  ${state.scoreMayBeIncomplete?'<p class="notice">Hinweis: Für Rätsel, die vor diesem Update gespielt wurden, fehlen möglicherweise Bewertungen. Bitte überprüfe den Punktestand.</p>':""}
  <form class="score-form" id="score-form"><label for="score-input">Siegpunkte</label><input id="score-input" type="number" inputmode="numeric" min="0" max="999" step="1" class="score-input" value="${totalEarned()}" required>
  <button type="submit" class="button primary large">Zum Finale ${arrow()}</button></form></section>`;
}
function isShown(i){return initialMask[i]||state.purchasedPositions.includes(i)||state.sentenceSolved}
function hiddenIndices(){return letters.map((c,i)=>i).filter(i=>isLetter(letters[i])&&!isShown(i))}
function frequencyOptions(){
  const counts={};
  hiddenIndices().forEach(i=>{let ch=normalLetter(letters[i]);counts[ch]=(counts[ch]||0)+1;});
  return Object.entries(counts).filter(([ch])=>!state.frequencyLetters.includes(ch)).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"de"));
}
function hiddenCount(letter){return hiddenIndices().filter(i=>normalLetter(letters[i])===letter).length}
function sentenceMarkup(){
  let result="",word="";
  const flush=()=>{if(word){result+='<span class="word">'+word+'</span>';word=""}};
  letters.forEach((c,i)=>{
    if(/\s/u.test(c)){flush();return}
    if(!isLetter(c)){word+=`<span class="punctuation">${escapeHTML(c)}</span>`;return}
    const purchased=state.purchasedPositions.includes(i);
    if(isShown(i)){word+=`<span class="letter ${purchased&&!state.sentenceSolved?'purchased':''}">${escapeHTML(c)}</span>`;return}
    word+=`<input type="text" inputmode="text" maxlength="1" autocomplete="off" spellcheck="false" class="letter blank" data-guess="${i}" aria-label="Verdeckter Buchstabe ${i+1}" value="${escapeHTML(state.guesses[i]||"")}">`;
  });
  flush();return result;
}
function buyButton(kind,title,sub,available){
  const price=GAME.finale.costs[kind];
  return `<button type="button" class="buy" data-action="buy" data-kind="${kind}" ${!available||state.points<price?'disabled':''}><div><strong>${escapeHTML(title)}</strong><small>${escapeHTML(sub)}</small></div><span class="price">${price} P.</span></button>`;
}
function renderFinale(){
  const frequencies=frequencyOptions();
  const hidden=hiddenIndices();
  app.innerHTML=section(TITLES.finale,state.sentenceSolved?"Welcher Gegenstand ist mit diesem Satz gemeint? Nutze deine übrigen Punkte für Tipps.":"Entschlüssle zuerst den geheimen Satz. Hebe bei Bedarf Punkte für Tipps zum Gegenstand auf.","",state.sentenceSolved?"Phase 2 · Gegenstand erraten":"Phase 1 · Satz entschlüsseln")+
  `<div class="finale-layout">
    <div class="sentence-card">
      <div class="puzzle-sentence">${sentenceMarkup()}</div>
      <p class="final-question">${escapeHTML(GAME.finale.question)}</p>
      ${state.objectSolved?`<div class="answer-panel"><p class="eyebrow">Die Lösung</p><h2>${escapeHTML(GAME.finale.answer)}</h2></div>`:""}
      ${!state.sentenceSolved&&state.frequencyLetters.length?`<div class="purchases"><h3>Gekaufte Buchstaben</h3><div class="frequency-list">${state.frequencyLetters.map(ch=>`<span class="freq"><b>${escapeHTML(displayLetter(ch))}</b> × ${hiddenCount(ch)}</span>`).join("")}</div><p class="notice">Anzahl der noch verdeckten Vorkommen im Satz (eingetippte Vermutungen zählen noch als verdeckt).</p></div>`:""}
      ${state.sentenceSolved&&state.purchasedHints?`<div class="purchases"><h3>Deine Tipps</h3><ol class="hint-list">${GAME.finale.hints.slice(0,state.purchasedHints).map(h=>`<li>${escapeHTML(h)}</li>`).join("")}</ol></div>`:""}
      ${!state.sentenceSolved?'<p class="notice">Du kannst die Lücken selbst ausfüllen oder den Satz mündlich lösen und anschließend bestätigen. Deine Vermutungen erscheinen in Braun; gekaufte Buchstaben in Grün.</p>':''}
      <div class="finale-controls">
      ${!state.sentenceSolved?actionButton("Eingabe überprüfen","check-sentence","secondary")+actionButton("Satz bestätigen","reveal-sentence","primary"):""}
      ${state.sentenceSolved&&!state.objectSolved?actionButton("Wer bin ich? – Lösung zeigen","reveal-object","primary"):""}
      </div>
      <p id="final-message" class="notice" role="status"></p>
    </div>
    <aside class="final-shop">
      <p class="eyebrow">${state.sentenceSolved?"Tipps zum Gegenstand":"Buchstaben kaufen"}</p><div class="balance"><b>${state.points}</b><span>verfügbare Punkte</span></div>
      ${!state.sentenceSolved?`
        ${buyButton("frequency","Buchstabe mit Anzahl","Ein noch unbekannter Buchstabe und seine Häufigkeit in den Lücken.",frequencies.length>0)}
        ${buyButton("position","Buchstabe mit Position","Ein fehlender Buchstabe wird an seiner Stelle ergänzt.",hidden.length>0)}
        ${buyButton("hint","Tipp zum Gegenstand","Erst nach Bestätigung des Satzes verfügbar.",false)}
      `:`
        ${buyButton("hint","Tipp zum Gegenstand","Ein Hinweis auf die gesuchte Antwort.",!state.objectSolved&&state.purchasedHints<GAME.finale.hints.length)}
        <p class="notice">${state.purchasedHints} von ${GAME.finale.hints.length} Tipps gekauft.</p>
      `}
    </aside>
  </div>`;
}
function buy(kind){
  if(state.page!=="finale")return;
  const price=GAME.finale.costs[kind];
  if(!price||state.points<price)return;
  if(kind==="frequency"){
    const option=frequencyOptions()[0];
    if(!option||state.sentenceSolved)return;
    state.frequencyLetters.push(option[0]);
  }else if(kind==="position"){
    const positions=hiddenIndices();
    if(!positions.length||state.sentenceSolved)return;
    // Spread revealed letters through different words instead of filling
    // the leftmost word first.
    const index=positions[Math.floor(Math.random()*positions.length)];
    state.purchasedPositions.push(index);delete state.guesses[index];
  }else if(kind==="hint"){
    if(!state.sentenceSolved||state.purchasedHints>=GAME.finale.hints.length||state.objectSolved)return;
    state.purchasedHints++;
  }else return;
  state.points-=price;save();render();
}
function checkSentence(){
  const hidden=hiddenIndices();
  const all=hidden.every(i=>normalLetter(state.guesses[i]||"")===normalLetter(letters[i]));
  if(all){state.sentenceSolved=true;save();render();document.getElementById("final-message").textContent="Richtig! Der Satz ist gelöst. Jetzt kannst du Tipps zum Gegenstand kaufen."}
  else {let message=document.getElementById("final-message");if(message)message.textContent="Noch nicht ganz richtig – prüfe die fehlenden oder eingetragenen Buchstaben."}
}
function confirmAction(title,message,callback){
  const dialog=document.getElementById("confirm-dialog");
  if(typeof dialog.showModal!=="function"){if(window.confirm(message))callback();return}
  document.getElementById("confirm-title").textContent=title;
  document.getElementById("confirm-message").textContent=message;
  dialog.returnValue="cancel";
  dialog.addEventListener("close",()=>{if(dialog.returnValue==="confirm")callback()},{once:true});
  dialog.showModal();
}
function reset(){
  confirmAction("Spiel neu starten?","Alle aufgedeckten Rätsel, der Punktestand und gekaufte Hinweise werden zurückgesetzt.",()=>{
    clearTimeout(flashTimer);wallShaking=false;state=newState();go("welcome","connection");
  });
}
document.getElementById("restart").addEventListener("click",reset);
document.getElementById("home-link").addEventListener("click",e=>{e.preventDefault();if(state.page!=="welcome")reset()});
app.addEventListener("click",e=>{
  const button=e.target.closest("button[data-action]");
  if(!button||button.disabled)return;
  switch(button.dataset.action){
    case "start":go("board","connection");break;
    case "choose":selectQuestion(Number(button.dataset.index));break;
    case "clue":nextClue();break;
    case "lock":if(!state.locked){state.locked=true;save();render()}break;
    case "solution":if(state.locked){state.solution=true;save();render()}break;
    case "grade-answer":gradeAnswer(button.dataset.correct==="true");break;
    case "next-mode":nextMode();break;
    case "begin-wall":beginWall();break;
    case "wall-tile":pickWall(button.dataset.id);break;
    case "wall-solution":showWallGroups();break;
    case "wall-themes":showWallThemes();break;
    case "grade-wall-themes":gradeWallThemes(Number(button.dataset.count));break;
    case "consonant-solution":showConsonantSolution();break;
    case "buy":buy(button.dataset.kind);break;
    case "check-sentence":checkSentence();break;
    case "reveal-sentence":confirmAction("Satz gelöst?","Bestätige die richtige Lösung des Satzes. Alle fehlenden Buchstaben werden angezeigt, und die Tipps zum Gegenstand werden freigeschaltet. Deine verbleibenden Punkte bleiben erhalten.",()=>{state.sentenceSolved=true;save();render()});break;
    case "reveal-object":confirmAction("Letzte Lösung zeigen?","Jetzt wird das gesuchte Geschenk enthüllt.",()=>{state.objectSolved=true;save();render()});break;
  }
});
app.addEventListener("submit",e=>{
  if(e.target.id!=="score-form")return;
  e.preventDefault();
  const value=Number(document.getElementById("score-input").value);
  if(!Number.isInteger(value)||value<0||value>999)return;
  state.points=value;go("finale","finale");
});
app.addEventListener("input",e=>{
  if(!e.target.matches("input[data-guess]"))return;
  const input=e.target,i=Number(input.dataset.guess);
  const c=Array.from(input.value).filter(isLetter).slice(-1)[0]||"";
  input.value=c;state.guesses[i]=c;save();
  if(c){const inputs=Array.from(app.querySelectorAll("input[data-guess]")),next=inputs[inputs.indexOf(input)+1];if(next)next.focus();}
});
document.addEventListener("keydown",e=>{
  const interactive=e.target.closest("button,input,textarea,select,a");
  if(e.key==="ArrowRight"&&!interactive&&state.page==="question"&&state.mode!=="consonants"&&!state.locked){e.preventDefault();nextClue();}
});
render();
wallTick();
