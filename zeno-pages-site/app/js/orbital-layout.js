/* ZENO ORBITAL 1.5.1 — structural screen composition. Existing data/render functions remain canonical. */
(function(){
'use strict';
if(window.ZENO_ALLOW_WORKSPACE!==true)return;
var doc=document;
function node(tag,cls,text){var el=doc.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;}
function move(parent,child){if(parent&&child)parent.appendChild(child);}
function label(parent,kicker,title,detail){var h=node('div','orbital-section-label'),c=node('div','orbital-section-copy');c.append(node('span','orbital-kicker',kicker),node('h2','',title));if(detail)c.append(node('p','',detail));h.append(c);parent.append(h);}
function buildHome(){
var home=doc.getElementById('view-home');if(!home||home.dataset.orbitalLayout==='ready')return;
var hero=home.querySelector('.hero'),command=home.querySelector('.command-row'),grid=home.querySelector('.home-grid-v10'),quick=home.querySelector('.home-quick-panel');
if(!hero||!command||!grid||!quick)return;
var priority=command.children[0],upcoming=command.children[1],work=grid.querySelector('.home-column-work'),focus=grid.querySelector('.home-column-focus'),insight=grid.querySelector('.home-column-insight');
if(!priority||!upcoming||!work||!focus||!insight)return;
var wc=Array.from(work.querySelectorAll(':scope > .card')),fc=Array.from(focus.querySelectorAll(':scope > .card')),ic=Array.from(insight.querySelectorAll(':scope > .card'));
if(wc.length<2||fc.length<2||ic.length<3)return;
var dash=node('div','orbital-dashboard-grid'),main=node('div','orbital-dashboard-primary'),aside=node('aside','orbital-dashboard-secondary'),support=node('section','orbital-support-deck');
label(main,'01 / PRIORITY DECK','Today’s mission','A clear sequence for the work that matters.');
label(aside,'02 / FLIGHT SYSTEMS','Mission telemetry','Your time, attention and next checkpoints.');
label(support,'03 / SHIP LOG','Signals & records','Recent movement, saved thoughts and quick launch points.');
move(main,priority);move(main,wc[0]);move(main,wc[1]);move(aside,upcoming);move(aside,fc[0]);move(aside,fc[1]);
var lower=node('div','orbital-support-grid');ic.forEach(function(x){move(lower,x);});move(lower,quick);
dash.append(main,aside);move(home,dash);move(support,lower);move(home,support);command.remove();grid.remove();hero.classList.add('orbital-mission-hero');home.dataset.orbitalLayout='ready';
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
function run(){buildHome();buildProjects();buildPlanner();buildFocus();enhanceHeaders();}
// Compose the screen structure once. The existing app renders into the same IDs,
// so a page-wide observer is unnecessary and can create avoidable main-thread work.
run();
})();