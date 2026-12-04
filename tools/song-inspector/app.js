'use strict';
let data = null, tab = 'Overview', page = 0, busy = false;
const $ = id => document.getElementById(id);
const el = (tag, text, cls) => {const n = document.createElement(tag); if(text !== undefined)n.textContent = text; if(cls)n.className=cls; return n;};
const add = (p,...children) => {p.append(...children);return p;};
const button = (text, fn) => {const b=el('button',text);b.type='button';b.onclick=fn;return b;};
const tabs=['Overview','Words','Morphology','Lemmas','Sentences','Passages','Work plan','Grammar topics','Raw data','Database tools'];
for(const t of tabs){const b=button(t,()=>{tab=t;page=0;$('search').value='';$('detail').hidden=true;render();});b.dataset.tab=t;$('tabs').append(b);}
const query = () => $('search').value.toLocaleLowerCase();
const contains = x => JSON.stringify(x).toLocaleLowerCase().includes(query());
const panel = (title,...nodes) => add(el('section',undefined,'panel'),el('h2',title),...nodes);
const json = value => el('pre',JSON.stringify(value,null,2));
async function process(options={}){
 if(busy)return;busy=true;$('load').disabled=true;$('clear').disabled=true;$('status').textContent='Preparing source and work plans…';
 try{const response=await fetch('/api/process',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','X-Song-Inspector':'1'},body:JSON.stringify(options)});const result=await response.json();if(!response.ok)throw new Error(result.error);data=result;page=0;$('detail').hidden=true;$('identity').textContent=`${data.record.trackName} · ${data.record.artistName} · ${Math.floor(data.record.duration/60)}:${String(Math.round(data.record.duration%60)).padStart(2,'0')}`;$('status').textContent=data.morphology?'Preparation complete. Available grammar alternatives collected; coverage may be incomplete.':'Preparation complete. Morphology has not run.';render();}
 catch(error){$('status').textContent=error.message==='SOURCE_UNAVAILABLE'?'LRCLIB could not be reached. Try Load song again.':'Preparation failed: check the annotation boundaries or limits.';}
 finally{busy=false;$('load').disabled=false;$('clear').disabled=false;}
}
$('load').onclick=()=>process();
$('clear').onclick=async()=>{if(busy)return;const r=await fetch('/api/clear',{method:'POST',headers:{'X-Song-Inspector':'1'}});if(!r.ok){$('status').textContent='Could not clear server memory.';return;}data=null;$('detail').replaceChildren();$('detail').hidden=true;$('status').textContent='Memory cleared. Load song to start again.';render();};
$('search').oninput=()=>{page=0;render();};$('filter').onchange=()=>{page=0;render();};$('morph-filter').onchange=()=>{page=0;render();};
window.addEventListener('pagehide',()=>{data=null;$('view').replaceChildren();$('detail').replaceChildren();});
function table(headers, rows, cells, select){
 const wrap=el('div',undefined,'scroll'),table=el('table'),head=el('thead'),tr=el('tr');headers.forEach(h=>tr.append(el('th',h)));head.append(tr);table.append(head);const body=el('tbody');
 const max=Math.max(0,Math.ceil(rows.length/60)-1);page=Math.min(page,max);rows.slice(page*60,page*60+60).forEach((r,i)=>{const row=el('tr');if(select)row.dataset.click='true';cells(r,i+page*60).forEach((value,j)=>{const td=el('td');if(j===0&&select)td.append(button(String(value),()=>select(r)));else if(value instanceof Node)td.append(value);else td.textContent=value??'—';row.append(td);});body.append(row);});table.append(body);wrap.append(table);
 const prev=button('Previous',()=>{page--;render();}),next=button('Next',()=>{page++;render();});prev.disabled=page===0;next.disabled=page>=max;return add(el('div'),el('p',`${rows.length} rows`,'muted'),wrap,add(el('div',undefined,'pager'),prev,el('span',`${page+1} / ${max+1}`),next));
}
function bars(rows){const p=el('div'),max=Math.max(1,...rows.map(r=>r[1]));for(const [label,count]of rows){const meter=el('meter');meter.min=0;meter.max=max;meter.value=count;meter.setAttribute('aria-label',`${label}: ${count} occurrences`);add(p,add(el('div',undefined,'barrow'),button(label,()=>{tab='Words';$('search').value=label;$('filter').value='all';page=0;render();}),meter,el('span',count)));}return p;}
function overview(){
 const flow=el('div',undefined,'flow');['Source ✓','Boundaries ✓','Tokenization ✓',data.morphology?'Morphology ✓':'Morphology: pending','Dictionary: empty','Grammar: pending','Translation: pending'].forEach((s,i)=>flow.append(el('span',s,i>2?'pending':'')));
 const freq=new Map();for(const o of data.source.occurrences){const k=o.surface.toLocaleLowerCase();freq.set(k,(freq.get(k)||0)+1);}const top=[...freq].sort((a,b)=>b[1]-a[1]).slice(0,12);
 const flags=['APOSTROPHE','TRAILING_HYPHEN','NUMERIC','PARENTHETICAL'].map(f=>[f,data.source.occurrences.filter(o=>o.orthography.includes(f)).length]);
 const chart=panel('Written features',el('p','Categories overlap; these are written marks, not grammatical conclusions.','muted'));for(const [f,n]of flags){chart.append(button(`${f}: ${n}`,()=>{tab='Words';$('filter').value=f;$('search').value='';page=0;render();}));chart.append(document.createTextNode(' '));}
 const counts=panel('Counting and readiness',el('p',`${data.source.fullSongWordCount-data.source.countedWordCount} repeated-block occurrences excluded from the counting denominator.`),el('p',`${data.source.passages.filter(p=>!p.retained).length} duplicate passage blocks. Original occurrences remain inspectable.`),el('p',data.dictionaryNote),el('p','Contextual grammar-topic counts are unknown. Morphology candidates are available separately; English meanings and sentence translations have not been produced.'));
 const morphSummary=data.morphology?el('p',Object.entries(data.morphology.summary).map(([k,v])=>`${k}: ${v}`).join(' · ')):el('p','Morphology has not run.');
 const candidates=data.morphologyCandidates?el('p',`${data.morphologyCandidates.candidates.length} lexical candidates passed the conservative mapping filter; still unaccepted. Excluded readings: ${Object.entries(data.morphologyCandidates.excluded).map(([k,v])=>`${k}: ${v}`).join(' · ')}. See Raw data → morphologyCandidates.`):el('p','Lexical candidate projection has not run.');
 return add(el('div'),panel('Processing path',flow,morphSummary,candidates),add(el('div',undefined,'grid'),panel('Most frequent written forms',el('p','Click a form to inspect its occurrences.','muted'),bars(top)),counts),chart);
}
function wordDetail(o){const d=$('detail');d.classList.remove('grammar-wide');d.hidden=false;d.replaceChildren(button('Close',()=>{d.hidden=true;}),el('h2',o.surface));const s=data.source.sentences.find(s=>s.sentenceId===o.sentenceId);const context=el('pre',undefined,'source');add(context,document.createTextNode(s.content.slice(0,o.start)),el('mark',s.content.slice(o.start,o.end)),document.createTextNode(s.content.slice(o.end)));d.append(context,el('p',`Source offsets ${o.sourceStart}–${o.sourceEnd}; sentence offsets ${o.start}–${o.end}.`,'muted'),el('p','Accepted dictionary meanings: missing. See non-AI grammar candidates below.'));
 const select=el('select');select.setAttribute('aria-label','Spanish enrichment routing');for(const [v,label]of [['','Analyze as eligible'],['FOREIGN_LANGUAGE','Foreign language: skip Spanish'],['VOCALIZATION','Vocal sound: skip Spanish']]){const option=el('option',label);option.value=v;select.append(option);}select.value=o.displayOnlyReason||'';
 const morph=data.morphology?.forms.find(r=>r.occurrenceIds.includes(o.occurrenceId));if(morph)d.append(morphDetails(morph));
 d.append(el('h3','Try a reviewed annotation'),select,button('Apply in memory',()=>{const spans=data.annotations.filter(a=>a.end<=o.sourceStart||a.start>=o.sourceEnd);if(select.value)spans.push({start:o.sourceStart,end:o.sourceEnd,reason:select.value});spans.sort((a,b)=>a.start-b.start);process({...data.settings,annotations:spans});}),el('p','This changes routing only. It does not recognize language or invent a meaning.','muted'),json({...o,lookup:data.lookups.find(x=>x.occurrenceId===o.occurrenceId)}));}
// Source tag labels are a display glossary, not a new grammar conversion.
// UniMorph schema: https://unimorph.github.io/doc/unimorph-schema.pdf
// Spanish LGSPEC labels: https://github.com/unimorph/spa
const unimorphLabels={V:'Verb',N:'Noun',ADJ:'Adjective',PRO:'Pronoun',IMP:'Imperative',IND:'Indicative',SBJV:'Subjunctive',COND:'Conditional',PRS:'Present',PST:'Past',FUT:'Future',IPFV:'Imperfective',PFV:'Perfective',SG:'Singular',PL:'Plural','1':'First person','2':'Second person','3':'Third person',INFM:'Informal',FORM:'Formal',ACC:'Accusative',DAT:'Dative',MASC:'Masculine',FEM:'Feminine',NEG:'Negative',POS:'Positive',NFIN:'Nonfinite','V.CVB':'Converb (Spanish gerund)','V.PTCP':'Participle',LGSPEC1:'Spanish imperfect -ra form',LGSPEC2:'Spanish imperfect -se form'};
const nativeLabel=tag=>unimorphLabels[tag]||(tag.includes('+')?tag.split('+').map(t=>unimorphLabels[t]||t).join(' + '):'Label not in display glossary');
function plainTable(headers,rows){const t=el('table',undefined,'grammar-table'),head=el('thead'),tr=el('tr');for(const h of headers){const th=el('th',h);th.scope='col';tr.append(th);}head.append(tr);t.append(head);const body=el('tbody');for(const values of rows){const row=el('tr');for(const v of values){const cell=el('td');cell.append(v instanceof Node?v:document.createTextNode(String(v??'—')));row.append(cell);}body.append(row);}t.append(body);return t;}
function sourceAnalysis(native,tool){
 const cell=el('div');cell.append(el('code',native, 'native-analysis'));
 if(tool==='UNIMORPH'){
  const [lemma,...rest]=native.split('\t');const tags=rest.join('\t').split(';');
  cell.append(el('p',`Source lemma: ${lemma}`),plainTable(['Order','Original tag','Meaning'],tags.map((tag,i)=>[i+1,tag,nativeLabel(tag)])));
 }else{
  const components=native.split('+');
  cell.append(plainTable(['Component','Source lemma','Original tags'],components.map((part,i)=>[i+1,part.split('<')[0],Array.from(part.matchAll(/<([^<>]+)>/g),m=>m[1]).join(' · ')||part])));
 }return cell;
}
function convertedAnalysis(analysis){
 const cell=el('div');
 if(!analysis){cell.append(el('p','Conversion not implemented'),el('p','All source tags are shown alongside. This reading has no converted grammar fields yet.','muted'));return cell;}
 for(const c of analysis.components){
  cell.append(el('strong',`${c.lemma} · ${c.grammar.partOfSpeech}`));
  cell.append(plainTable(['Field','Value','State'],Object.entries(c.grammar).map(([field,v])=>[field,typeof v==='object'?(v.value===undefined?'—':JSON.stringify(v.value)):v,typeof v==='object'?v.state:'KNOWN'])));
  if(c.unmappedTags.length)cell.append(el('p',`Tags outside our conversion: ${c.unmappedTags.join(' · ')}`));
 }return cell;
}
function morphDetails(row){
 const result=el('section');result.append(el('h3',`${row.form} · ${row.state}`),el('p',`${row.candidateCount} distinct mapped candidates. Alternatives and source differences are not a contextual decision.`,'muted'));
 for(const source of row.sources){
  const records=[...source.analyses.map(analysis=>({native:analysis.native,analysis})),...source.unmappedAnalyses.map(native=>({native}))];
  result.append(el('h3',`${source.tool}: ${source.state}`),el('p',`Source version: ${source.version}`,'muted'),plainTable(['Reading','Complete source analysis','Our converted fields'],records.map((r,i)=>[i+1,sourceAnalysis(r.native,source.tool),convertedAnalysis(r.analysis)])));
  if(source.ignoredDatasetRows)result.append(el('p',`${source.ignoredDatasetRows} malformed rows excluded from this source dataset.`,'muted'));
  if(source.reason)result.append(el('p',source.reason));
 }
 if(row.lemmaKeys?.length){result.append(el('h3','Available forms for every lemma'),el('p','Independent dictionary forms, not additional occurrences in this song.','muted'));
  for(const key of row.lemmaKeys){const p=data.morphology.paradigms.find(p=>p.key===key);if(p)result.append(button(`${p.lemma} · ${p.partOfSpeech} · ${p.forms.length} forms · ${p.state}`,()=>lemmaDetail(p)));}
 }return result;
}
function lemmaDetail(p){
 const d=$('detail');d.classList.add('grammar-wide');d.hidden=false;d.replaceChildren(button('Close',()=>{d.hidden=true;}),el('h2',`${p.lemma} · ${p.partOfSpeech}`),el('p',`${p.state} · ${p.forms.length} available written forms · UniMorph ${p.version}`));
 d.append(el('p','These are all rows for this lemma and part of speech in the pinned dataset. Coverage may be incomplete; these forms are not added to song occurrences.','muted'));
 if(p.state==='MISSING')d.append(el('p','No matching lemma/POS rows in this UniMorph snapshot. Apertium’s observed reading is retained.'));
 if(p.state==='UNSUPPORTED_POS')d.append(el('p','This dataset supports nouns, verbs and adjectives. This part of speech is not covered.'));
 if(p.reason)d.append(el('p',p.reason));
 const records=p.forms.flatMap(f=>[...f.analyses.map(a=>({form:f.form,analysis:a})),...f.unmappedAnalyses.map(native=>({form:f.form,native}))]);
 const model=grammarView.matrix(records);
 d.append(el('p','Pronombres en las filas; tiempos en las columnas. Cada celda contiene únicamente formas presentes en UniMorph. Pulsa una forma para ver su análisis.','muted'));
 const evidence=el('section',undefined,'matrix-evidence');evidence.hidden=true;
 const formCell=rows=>{
  if(!rows.length)return el('span','—','muted');
  const box=el('div',undefined,'matrix-forms');
  for(const form of [...new Set(rows.map(r=>r.form))]){
   const b=button(form,()=>{evidence.hidden=false;evidence.replaceChildren(button('Cerrar análisis',()=>{evidence.hidden=true;}),el('h3',form));for(const r of rows.filter(r=>r.form===form))evidence.append(sourceAnalysis(r.native,'UNIMORPH'),convertedAnalysis(r.analysis));evidence.scrollIntoView({block:'nearest'});});b.className='conjugated-form';box.append(b);
  }return box;
 };
 const basics=el('div',undefined,'nonfinite-summary');
 for(const name of ['Infinitivo','Gerundio','Participio']){const rows=model.nonfinite.filter(r=>r.section===name);if(rows.length)basics.append(add(el('div'),el('span',name,'nonfinite-label'),formCell(rows)));}
 if(basics.childNodes.length)d.append(basics);
 d.append(el('p','“—” = sin dato en esta fuente. Tú/vos comparten fila porque estos registros no distinguen el voseo. Las variantes de usted/ustedes se reúnen con la tercera persona sin eliminar su evidencia.','muted'));
 const renderMatrix=(matrix,parent,title,rowHeader='Pronombre')=>{const block=el('section',undefined,'conjugation-section');block.append(el('h3',title));
  const labels={'Pretérito perfecto simple':'Pretérito','Pretérito imperfecto':'Imperfecto','Pretérito imperfecto · -ra':'Imperfecto (-ra)','Pretérito imperfecto · -se':'Imperfecto (-se)','No indicado':'Polaridad no indicada'};
  const table=plainTable([rowHeader,...matrix.columns.map(c=>labels[c]||c)],matrix.rows.map(r=>[r.subject,...r.cells.map(formCell)]));table.classList.add('conjugation-matrix');block.append(add(el('div',undefined,'conjugation-scroll'),table));parent.append(block);
 };
 for(const matrix of model.tables)renderMatrix(matrix,d,`${matrix.title} de «${p.lemma}»`);
 if(model.attached.length){
  const section=el('section',undefined,'attached-conjugations');section.append(el('h2','Formas con pronombres adjuntos'),el('p','Misma disposición: sujetos en las filas y tiempos en las columnas. Filtra el pronombre adjunto para comparar sus formas.','muted'));
  const filter=el('select');filter.setAttribute('aria-label','Filtrar pronombre adjunto');const all=el('option','Todos los pronombres adjuntos');all.value='all';filter.append(all);
  const choices=new Map(model.attached.map(row=>[grammarView.pronounKey(row),grammarView.pronounLabel(row)]));
  for(const [key,label]of choices){const option=el('option',label);option.value=key;filter.append(option);}
  const host=el('div');
  const draw=()=>{const rows=model.attached.filter(row=>filter.value==='all'||grammarView.pronounKey(row)===filter.value);const grids=grammarView.attachedMatrices(rows);host.replaceChildren(el('p',`${rows.length} análisis · ${new Set(rows.map(r=>r.form)).size} formas escritas`,'muted'));
   for(const grid of grids.tables)renderMatrix(grid,host,`${grid.title} con pronombres adjuntos`,'Pronombre sujeto');
   if(grids.impersonal.rows.length){host.append(el('p','Infinitivos, gerundios y participios no tienen persona verbal: aquí las filas identifican el pronombre adjunto. Los registros que no indican la forma verbal quedan en su propia columna.','muted'));renderMatrix(grids.impersonal,host,'Formas sin persona verbal','Pronombre adjunto');}
  };filter.onchange=draw;section.append(filter,host);draw();d.append(section);
 }
 const extra=(title,rows)=>{
  if(!rows.length)return;
  const section=el('section',undefined,'conjugation-section');section.append(el('h3',title));
  const search=el('input');search.type='search';search.placeholder='Buscar forma o características…';search.setAttribute('aria-label',title);const host=el('div');
  const draw=()=>{const found=rows.filter(r=>JSON.stringify(r).toLocaleLowerCase().includes(search.value.toLocaleLowerCase()));host.replaceChildren(el('p',`${found.length} análisis`,'muted'),add(el('div',undefined,'conjugation-scroll'),plainTable(['Forma','Forma verbal / modo','Tiempo','Persona del verbo','Número del verbo','Pronombre adjunto'],found.map(r=>[formCell([r]),r.section,r.subtitle||'No indicado',r.person,r.number,r.pronouns.map(p=>[p.person,p.number,p.grammaticalCase,p.gender==='No indicado'?'':p.gender].filter(Boolean).join(' · ')).join(' + ')||'—']))));};search.oninput=draw;section.append(search,host);draw();d.append(section);
 };
 extra('Otros datos de la fuente',model.other);
 d.append(evidence,el('p',`${records.length} análisis conservados. Las formas repetidas se muestran una vez por celda; sus análisis originales siguen disponibles. No se marca la irregularidad: la fuente no aporta ese detalle.`, 'muted'));
}

function lemmas(){
 const list=data.morphology?.paradigms||[];
 return add(el('div'),panel('Lemma forms',el('p','Apertium discovers every supported lemma/POS. UniMorph supplies its available forms and configurations; reverse lookup is used when Apertium has no reading.'),el('p',`${list.length} lemma/POS entries · ${list.filter(p=>p.state==='AVAILABLE').length} with forms · ${list.filter(p=>p.state==='MISSING').length} missing · ${list.filter(p=>p.state==='UNSUPPORTED_POS').length} outside dataset POS coverage · ${list.filter(p=>p.state==='FAILED').length} failed.`),el('p','Choose an entry to inspect all configurations. English meanings are still pending.','muted')),
 table(['Lemma','Part of speech','Coverage','Written forms','Configurations'],list.filter(p=>p.lemma.toLocaleLowerCase().includes(query())),p=>[p.lemma,p.partOfSpeech,p.state,p.forms.length,p.forms.reduce((n,f)=>n+f.analyses.length+f.unmappedAnalyses.length,0)],lemmaDetail));
}
function morphology(){
 if(!data.morphology)return panel('Morphology not run',el('p','Start the updated inspector server and load the song.'));
 const m=data.morphology,filter=$('morph-filter').value,rows=m.forms.filter(r=>contains(r)&&(filter==='all'||r.state===filter));
 return add(el('div'),panel('Non-AI morphology',el('p','Apertium analyzes standalone forms first; UniMorph expands discovered lemmas and supplies reverse lookup for unrecognized forms. No tool chooses a sentence meaning. Unknown is not a spelling verdict.'),el('p',`${m.requests.apertiumBatches} Apertium requests · ${m.requests.unimorphScans} local scans · ${m.requests.reusedForms} observed forms reused · ${m.requests.reusedLemmas} lemmas reused · ${m.requests.fallbackForms} reverse lookups this run.`,'muted'),el('p','Marked forms are kept intact for review. Tool candidates do not create dictionary meanings or certify grammar-topic counts.','muted')),
 table(['Form','Candidate lemmas','Parts of speech','Status','Candidates','Sources'],rows,r=>[r.form,r.lemmas.join(', ')||'—',[...new Set(r.sources.flatMap(s=>s.analyses.flatMap(a=>a.components.map(c=>c.grammar.partOfSpeech))))].join(', ')||'—',r.state,r.candidateCount,r.sources.map(s=>`${s.tool}: ${s.state}`).join('; ')],r=>{$('detail').classList.add('grammar-wide');$('detail').hidden=false;$('detail').replaceChildren(button('Close',()=>{$('detail').hidden=true;}),morphDetails(r));}));
}
function words(){const f=$('filter').value;const rows=data.source.occurrences.filter(o=>contains(o)&&(f==='all'||f==='marked'&&o.orthography.length||f==='skipped'&&o.displayOnlyReason||f==='eligible'&&!o.displayOnlyReason||o.orthography.includes(f)));
 return table(['Written form','Sentence','Source span','Written features','Routing'],rows,o=>[o.surface,data.source.sentences.findIndex(s=>s.sentenceId===o.sentenceId)+1,`${o.sourceStart}–${o.sourceEnd}`,o.orthography.join(', ')||'—',o.displayOnlyReason||(data.morphology?.forms.find(r=>r.occurrenceIds.includes(o.occurrenceId))?.state||'Not analyzed')],wordDetail);}
function work(){const w=data.catalogue.work;const options=el('div',undefined,'controls');const words=el('input');words.type='number';words.min=1;words.max=1000;words.value=data.settings.maxWords;const sentences=el('input');sentences.type='number';sentences.min=1;sentences.max=20;sentences.value=data.settings.maxSentences;add(options,add(el('label','Max words'),words),add(el('label','Max sentences'),sentences),button('Replan in memory',()=>process({...data.settings,annotations:data.annotations,maxWords:Number(words.value),maxSentences:Number(sentences.value)})));
 const section=add(el('div'),panel('Lesson planning experiment',el('p',`State: ${data.lesson.state}. Selection is mechanical; these limits are experimental.`),options,el('p',data.settings.focus?`Topic focus: ${data.settings.focus.topicCodes.join(', ')}`:'No topic focus. Translation and insights still pending.'),button('Clear topic focus',()=>process({...data.settings,annotations:data.annotations,focus:null}))));
 const selected=data.lesson.work?.input.sentences||[];const preview=el('details');preview.append(el('summary',data.lesson.state==='NEEDS_TOPIC_ANALYSIS'?'Full-source recognition handoff (not an excerpt)':'Selected lesson input'));preview.append(json(selected));section.append(panel('Current handoff',preview));section.append(panel('Forms missing accepted dictionary entries',el('p',`${w.contextualOccurrenceIds.length} contextual occurrences; ${w.unresolvedForms.length} forms without accepted entries. Grammar candidates are in Morphology; these still need dictionary meanings.`),table(['Form','Occurrences'],w.unresolvedForms.filter(contains),r=>[r.surface,r.occurrenceIds.length],r=>{tab='Words';$('search').value=r.surface;$('filter').value='all';page=0;render();})));return section;}
function database(){return panel('Database tools',el('p','This run produced no database rows. Its source, occurrences and plans exist only in memory. The older JSON files are not the replacement dictionary.'),el('h3','DBeaver Community — database exploration'),el('p','Recommended when PostgreSQL exists: browse/edit records, run SQL and inspect relationship diagrams. Those diagrams show table relationships; this inspector shows preparation counts.'),link('DBeaver Community','https://dbeaver.io/'),el('h3','Prisma Studio — simpler row editing'),el('p','A browser-based data editor. It needs an actual database connection; a draft Prisma schema alone has no rows to browse.'),link('Prisma Studio documentation','https://www.prisma.io/docs/studio'),el('p','No database application or database server has been installed by this inspector.'));}
function link(label,url){const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function render(){
 for(const b of $('tabs').children)b.setAttribute('aria-current',String(b.dataset.tab===tab));$('controls').hidden=!data||['Overview','Raw data','Database tools'].includes(tab);$('filter').parentElement.hidden=tab!=='Words';$('morph-filter-label').hidden=tab!=='Morphology';$('metrics').replaceChildren();$('view').replaceChildren();
 if(!data){$('view').append(tab==='Database tools'?database():panel('Ready to inspect',el('p','Load Pedro Navajas from LRCLIB. The server fetches it into memory and runs the current non-AI preparation.')));return;}
 const metrics=[['Occurrences',data.source.fullSongWordCount],['Counted words',data.source.countedWordCount],['Sentence units',data.source.sentences.length],['Passage blocks',data.source.passages.length],['Display only',data.catalogue.work.displayOnlyOccurrenceIds.length],['AI calls',0]];for(const [name,n]of metrics)$('metrics').append(add(el('div',undefined,'metric'),el('strong',n),el('span',name)));
 let view;if(tab==='Overview')view=overview();else if(tab==='Words')view=words();else if(tab==='Morphology')view=morphology();else if(tab==='Lemmas')view=lemmas();else if(tab==='Sentences')view=table(['Unit','Original text','Words','Source span'],data.source.sentences.filter(contains),(s)=>[data.source.sentences.indexOf(s)+1,el('pre',s.content),data.source.occurrences.filter(o=>o.sentenceId===s.sentenceId).length,`${s.start}–${s.end}`],s=>{$('detail').hidden=false;$('detail').replaceChildren(el('h2','Sentence unit'),json(s));});
 else if(tab==='Passages')view=table(['Block','Original text','Words','Counted?'],data.source.passages.filter(p=>contains({...p,text:data.source.text.slice(p.start,p.end)})),p=>[data.source.passages.indexOf(p)+1,el('pre',data.source.text.slice(p.start,p.end)),p.wordCount,p.retained?'Yes':'Duplicate excluded'],p=>{$('detail').hidden=false;$('detail').replaceChildren(el('h2','Passage'),json(p));});
 else if(tab==='Work plan')view=work();else if(tab==='Grammar topics'){const rows=data.completion.result.grammar.topics.map(t=>({...t,...data.topicDefinitions[t.topicCode]})).filter(contains);view=table(['Topic','Family','Status','Count','Needs meaning?'],rows,t=>[t.label,t.family,t.state,'Unknown',t.requiresSemanticInterpretation?'Yes':'No'],t=>{$('detail').hidden=false;$('detail').replaceChildren(el('h2',t.label),el('p',t.predicate),button('Try this topic focus',()=>{tab='Work plan';$('search').value='';page=0;process({...data.settings,annotations:data.annotations,focus:{topicCodes:[t.topicCode],match:'ANY'}});}),json(t));});}
 else if(tab==='Raw data'){const options=['morphology','morphologyCandidates','record','source','annotations','lookups','catalogue','completion','lesson','dictionaryEntries','topicDefinitions'];const select=el('select',undefined,'raw-select');select.setAttribute('aria-label','Raw output section');options.forEach(v=>{const o=el('option',v);o.value=v;select.append(o);});const output=json(data.morphology);select.onchange=()=>output.textContent=JSON.stringify(data[select.value],null,2);view=panel('Complete current output',el('p','Read-only JSON; all original source fields and preparation objects are available here. Nothing is exported or saved.','muted'),select,output);}
 else view=database();$('view').append(view);
}
render();process();
