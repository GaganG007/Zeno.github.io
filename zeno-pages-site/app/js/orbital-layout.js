/* ZENO ORBITAL OS 2.0 — mission-control home composition. Existing data/render functions remain canonical. */
(function(){
'use strict';
if(window.ZENO_ALLOW_WORKSPACE!==true)return;
var doc=document;
function node(tag,cls,text){var el=doc.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;}
function move(parent,child){if(parent&&child)parent.appendChild(child);}
function label(parent,kicker,title,detail){var h=node('div','orbital-section-label'),c=node('div','orbital-section-copy');c.append(node('span','orbital-kicker',kicker),node('h2','',title));if(detail)c.append(node('p','',detail));h.append(c);parent.append(h);}

function setupHeader(){
var topbar=doc.querySelector('.topbar'),actions=topbar&&topbar.querySelector('.top-actions'),crumb=topbar&&topbar.querySelector('.crumb');if(!topbar||!actions||!crumb||topbar.querySelector('.orbital-dynamic-island'))return;
var status=topbar.querySelector('.orbital-status');if(status)status.remove();
var island=node('div','orbital-dynamic-island z-glass'),launch=doc.getElementById('commandBtn');
if(launch){launch.classList.add('orbital-command-launch');launch.innerHTML='<span class="orbital-command-shortcut">⌘K</span><span class="orbital-command-copy"><strong>Command Center</strong><small>Search actions &amp; orbital telemetry</small></span>';island.append(launch);}
var telemetry=node('div','orbital-island-telemetry'),focus=node('span','orbital-island-chip','25:00 FOCUS SESSION'),tasks=node('span','orbital-island-chip','0/0 TASKS');focus.id='orbitalIslandFocus';tasks.id='orbitalIslandTasks';telemetry.append(focus,tasks);island.append(telemetry);topbar.insertBefore(island,actions);
var backup=doc.getElementById('backupBtn');if(backup)backup.textContent='Backup';var restore=doc.getElementById('restoreBtn');if(restore)restore.textContent='↥';
var sidebar=doc.querySelector('.sidebar');if(sidebar&&!sidebar.querySelector('.orbital-profile-dock')){var profile=node('div','orbital-profile-dock'),mark=node('span','orbital-profile-mark','Z'),copy=node('div','orbital-profile-copy');copy.append(node('strong','','Local Profile'),node('span','','Active on this device'));profile.append(mark,copy);sidebar.append(profile);}
var brand=doc.querySelector('.brand');if(brand&&!brand.querySelector('.orbital-version-pill'))brand.append(node('span','orbital-version-pill','ORBITAL OS v2.0'));
function update(){var time=doc.getElementById('homeTimerTime'),mode=doc.getElementById('homeTimerMode'),summary=doc.getElementById('todaySummary');if(time)focus.textContent=time.textContent+' '+((mode&&mode.textContent)||'FOCUS').trim();var m=summary&&(summary.textContent||'').match(/(\d+)\s*\/\s*(\d+)/);if(m)tasks.textContent=m[1]+'/'+m[2]+' TASKS';}
update();var observer=new MutationObserver(update);['homeTimerTime','homeTimerMode','todaySummary'].forEach(function(id){var el=doc.getElementById(id);if(el)observer.observe(el,{childList:true,characterData:true,subtree:true});});
}
function setupToggles(host){if(!host||host.dataset.ready==='true')return;host.dataset.ready='true';host.querySelectorAll('.orbital-switch').forEach(function(button){var kind=button.dataset.setting,key='zeno.orbital.'+kind,bodyKey=kind==='motion'?'orbitalMotion':'orbitalHud',enabled=true;try{enabled=localStorage.getItem(key)!=='false';}catch(_){}function set(v){enabled=v;button.setAttribute('aria-checked',String(v));doc.body.dataset[bodyKey]=v?'on':'off';try{localStorage.setItem(key,String(v));}catch(_){}}set(enabled);button.addEventListener('click',function(){set(button.getAttribute('aria-checked')!=='true');});});}
function renderWeek(source,preview){if(!source||!preview)return;var count={};source.querySelectorAll('[data-date]').forEach(function(el){var k=el.getAttribute('data-date');if(k)count[k]=(count[k]||0)+1;});var base=new Date();base.setHours(12,0,0,0);var days=[];for(var i=0;i<7;i++){var d=new Date(base);d.setDate(base.getDate()+i);var key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');days.push({date:d,key:key,count:count[key]||0});}preview.textContent='';var strip=node('div','orbital-week-days');days.forEach(function(day,i){var b=node('button','orbital-week-day'+(day.count?' has-tasks':'')+(i===0?' today':''));b.type='button';b.dataset.action='open-date';b.dataset.date=day.key;b.setAttribute('aria-label',day.date.toDateString()+', '+day.count+' tasks');b.append(node('span','',day.date.toLocaleDateString(undefined,{weekday:'short'})),node('strong','',String(day.date.getDate())));strip.append(b);});var svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 300 74');svg.setAttribute('class','orbital-week-chart');var max=Math.max(1,...days.map(function(d){return d.count;})),pts=days.map(function(d,i){return{x:10+i*46.6,y:58-d.count/max*38};}),line=doc.createElementNS('http://www.w3.org/2000/svg','path'),area=doc.createElementNS('http://www.w3.org/2000/svg','path');line.setAttribute('class','chart-line');line.setAttribute('d',pts.map(function(p,i){return(i?'L':'M')+p.x+' '+p.y;}).join(' '));area.setAttribute('class','chart-area');area.setAttribute('d','M10 68 '+pts.map(function(p){return'L'+p.x+' '+p.y;}).join(' ')+' L289 68 Z');svg.append(area,line);pts.forEach(function(p){var c=doc.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',p.x);c.setAttribute('cy',p.y);c.setAttribute('r',3);svg.append(c);});preview.append(strip,svg);}
function buildHome(){
var home=doc.getElementById('view-home');if(!home||home.dataset.orbitalLayout==='ready')return;var hero=home.querySelector('.hero'),command=home.querySelector('.command-row'),grid=home.querySelector('.home-grid-v10'),quick=home.querySelector('.home-quick-panel');if(!hero||!command||!grid||!quick)return;
var priority=command.children[0],upcoming=command.children[1],work=grid.querySelector('.home-column-work'),focus=grid.querySelector('.home-column-focus'),insight=grid.querySelector('.home-column-insight');if(!priority||!upcoming||!work||!focus||!insight)return;
var wc=Array.from(work.querySelectorAll(':scope > .card')),fc=Array.from(focus.querySelectorAll(':scope > .card')),ic=Array.from(insight.querySelectorAll(':scope > .card'));if(wc.length<2||fc.length<2||ic.length<3)return;
hero.classList.add('orbital-mission-hero');
var scene=hero.querySelector('.orbital-hero-scene')||node('div','orbital-hero-scene');
scene.className='orbital-hero-scene';
scene.setAttribute('aria-hidden','true');
scene.innerHTML='<div class="orbital-earth-starlight"></div><div class="orbital-earth-atmosphere"></div><div class="orbital-earth-orbit orbital-earth-orbit--secondary"><span class="orbital-earth-satellite orbital-earth-satellite--second"></span></div><div class="orbital-earth-orbit orbital-earth-orbit--tertiary"></div><div class="orbital-earth-sphere"></div><div class="orbital-earth-orbit"><span class="orbital-earth-satellite"></span></div><div class="orbital-scene-label">EARTH / LOW ORBIT</div>';
if(!scene.parentNode)hero.append(scene);var dashboard=node('div','orbital-home-dashboard'),cmd=node('div','orbital-home-command-grid'),deck=node('section','orbital-priority-deck orbital-glass'),flight=node('section','orbital-flight-console orbital-glass'),mast=node('div','orbital-flight-mast');mast.append(node('span','','02 / FLIGHT SYSTEMS — MISSION TELEMETRY'),node('strong','','System overview'));
var week=node('div','orbital-week-console'),upList=upcoming.querySelector('#homeUpcomingList'),preview=node('div','orbital-week-preview');upcoming.classList.add('orbital-glass');if(upList){upList.classList.add('orbital-upcoming-source');upcoming.insertBefore(preview,upList);}move(week,upcoming);
var focusPanel=fc[0];focusPanel.classList.add('orbital-focus-tile');var title=focusPanel.querySelector('.panel-title');if(title)title.textContent='Focus telemetry';
var system=node('section','orbital-telemetry-tile orbital-system-telemetry'),head=node('div','orbital-telemetry-heading');head.append(node('i','orbital-live-dot'),node('span','','SYS TELEMETRY'));var local=node('div','orbital-local-status');local.append(node('strong','','LOCAL DATABASE'),node('span','','Auto-save enabled on this device'));
function toggle(label,kind){var row=node('div','orbital-setting-row'),text=node('span','',label),b=node('button','orbital-switch');b.type='button';b.dataset.setting=kind;b.setAttribute('role','switch');b.setAttribute('aria-label',label);row.append(text,b);return row;}
system.append(head,local,toggle('Micro-Animations','motion'),toggle('Interactive HUD','hud'));setupToggles(system);
var telemetry=node('div','orbital-telemetry-grid');move(telemetry,week);move(telemetry,focusPanel);move(telemetry,system);flight.append(mast,telemetry);move(deck,priority);cmd.append(deck,flight);
var support=node('section','orbital-home-secondary');[wc[0],wc[1],fc[1],ic[0],ic[1],ic[2],quick].forEach(function(card){move(support,card);});dashboard.append(hero,cmd,support);move(home,dashboard);command.remove();grid.remove();
if(upList){renderWeek(upList,preview);new MutationObserver(function(){renderWeek(upList,preview);}).observe(upList,{childList:true,subtree:true});}home.dataset.orbitalLayout='ready';
}
function buildProjects(){
var view=doc.getElementById('view-projects');if(!view||view.dataset.orbitalLayout==='ready')return;
var list=doc.getElementById('projectList'),detail=doc.getElementById('projectDetail');if(!list||!detail)return;
var shell=node('div','orbital-project-system'),catalogue=node('section','orbital-project-catalog'),top=node('div','orbital-catalogue-top'),title=node('div','orbital-catalogue-title'),count=node('div','orbital-project-count');
title.append(node('span','orbital-kicker','MISSION INDEX'),node('h2','','Active systems'));count.innerHTML='<strong>—</strong><span>MISSIONS</span>';top.append(title,count);move(catalogue,top);move(catalogue,list);
var workspace=node('aside','orbital-project-workspace'),head=node('div','orbital-workspace-top'),placeholder=node('div','orbital-project-placeholder'),detailWrap=node('div','orbital-project-detail-wrap');
head.append(node('span','orbital-kicker','MISSION BRIEF'),node('h2','','Project trajectory'));
placeholder.innerHTML='<div class="orbital-target-mark" aria-hidden="true"><i></i><i></i><b></b></div><span class="orbital-kicker">AWAITING SELECTION</span><h3>Select a mission</h3><p>Choose a project from the catalogue to open its goals, milestones, workflow board and supporting notes here.</p>';
move(detailWrap,detail);workspace.append(head,placeholder,detailWrap);shell.append(catalogue,workspace);view.append(shell);
function update(){var cards=list.querySelectorAll('.project-card'),selected=!!list.querySelector('.project-card.selected');count.querySelector('strong').textContent=String(cards.length).padStart(2,'0');placeholder.hidden=!detail.classList.contains('hidden')||selected;workspace.classList.toggle('has-selection',!detail.classList.contains('hidden'));catalogue.classList.toggle('has-selection',selected||!detail.classList.contains('hidden'));catalogue.classList.toggle('is-empty',!!list.querySelector('.empty'));}
new MutationObserver(update).observe(list,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});new MutationObserver(update).observe(detail,{attributes:true,attributeFilter:['class']});update();view.dataset.orbitalLayout='ready';
}
function buildPlanner(){
var view=doc.getElementById('view-planner');if(!view||view.dataset.orbitalLayout==='ready')return;
var filters=view.querySelector('.planner-filters'),calendar=view.querySelector('.calendar-layout');if(!filters||!calendar)return;
var shell=node('div','orbital-planner-console'),filterHead=node('div','orbital-planner-filter-head');
filterHead.append(node('span','orbital-kicker','ROUTE FILTERS'),node('span','orbital-status-inline','FLIGHT PLAN / LOCAL TIME'));filters.prepend(filterHead);move(shell,filters);move(shell,calendar);view.append(shell);
var calendarPanel=calendar.querySelector('.calendar-panel'),selected=calendar.children[1];if(calendarPanel)calendarPanel.classList.add('orbital-navigation-chart');if(selected)selected.classList.add('orbital-selected-day');view.dataset.orbitalLayout='ready';
}
function buildFocus(){
var view=doc.getElementById('view-focus');if(!view||view.dataset.orbitalLayout==='ready')return;
var layout=view.querySelector('.focus-layout'),timer=view.querySelector('.timer-card');if(!layout||!timer)return;
var atmosphere=node('div','orbital-focus-atmosphere');atmosphere.setAttribute('aria-hidden','true');timer.prepend(atmosphere);timer.classList.add('orbital-focus-instrument');
var timerLabel=node('div','orbital-focus-label');timerLabel.append(node('span','orbital-kicker','ATTENTION CONTROL'),node('span','orbital-status-inline','SESSION SYSTEM / READY'));timer.prepend(timerLabel);
var details=layout.querySelector('.stack');if(details)details.classList.add('orbital-focus-telemetry');view.dataset.orbitalLayout='ready';
}
function enhanceHeaders(){doc.querySelectorAll('.view .page-head').forEach(function(h){if(h.dataset.orbitalHead==='ready')return;h.dataset.orbitalHead='ready';h.classList.add('orbital-page-heading');var e=h.querySelector('.eyebrow');if(e)e.setAttribute('data-orbital-heading','true');});}
function run(){buildHome();setupHeader();buildProjects();buildPlanner();buildFocus();enhanceHeaders();}
// Compose the screen structure once. The existing app renders into the same IDs,
// so a page-wide observer is unnecessary and can create avoidable main-thread work.
run();
})();