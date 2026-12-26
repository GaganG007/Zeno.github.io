(function(){
'use strict';
if(window.ZENO_ALLOW_WORKSPACE!==true)return;
const lightOverrides=`
body[data-theme="light"] .project-workspace-tab{color:#4b554f;border-color:#d6ddd7;background:#f7f9f7}
body[data-theme="light"] .project-workspace-tab:hover,body[data-theme="light"] .project-workspace-tab.active{color:#20382b;border-color:#8ba894;background:#e8f0ea}
body[data-theme="light"] .v12-section-heading h3,body[data-theme="light"] .v12-content-head h3,body[data-theme="light"] .v12-board-toolbar h3{color:#202a24}
body[data-theme="light"] .v12-content-head p,body[data-theme="light"] .v12-board-toolbar p,body[data-theme="light"] .v12-section-heading p,body[data-theme="light"] .v12-muted{color:#67736b}
body[data-theme="light"] .v12-stat{border-color:#dce4dd;background:#f5f8f5}
body[data-theme="light"] .v12-stat strong{color:#20372a}
body[data-theme="light"] .v12-stat span{color:#738078}
body[data-theme="light"] .v12-side-panel,body[data-theme="light"] .v12-knowledge-panel{border-color:#dce4dd;background:#f7f9f7}
body[data-theme="light"] .v12-side-panel h3{color:#29372e}
body[data-theme="light"] .v12-mini-row,body[data-theme="light"] .v12-event-mini,body[data-theme="light"] .v12-note-link,body[data-theme="light"] .v12-resource-row,body[data-theme="light"] .v12-activity-row{border-color:#e0e6e1}
body[data-theme="light"] .v12-mini-row strong,body[data-theme="light"] .v12-event-mini strong,body[data-theme="light"] .v12-note-link strong,body[data-theme="light"] .v12-resource-row a strong,body[data-theme="light"] .v12-activity-row strong{color:#27342c}
body[data-theme="light"] .v12-mini-row span,body[data-theme="light"] .v12-event-mini span,body[data-theme="light"] .v12-note-link span,body[data-theme="light"] .v12-note-link small,body[data-theme="light"] .v12-resource-row a span,body[data-theme="light"] .v12-activity-row p,body[data-theme="light"] .v12-activity-row time{color:#68756d}
body[data-theme="light"] .v12-kanban-column{border-color:#dce4dd;background:#f3f6f3}
body[data-theme="light"] .v12-kanban-head strong{color:#26372c}
body[data-theme="light"] .v12-kanban-head span{background:#e2eae3;color:#4b5e50}
body[data-theme="light"] .v12-work-card{border-color:#dce4dd;background:#fff}
body[data-theme="light"] .v12-work-card h4{color:#26342b}
body[data-theme="light"] .v12-work-meta,body[data-theme="light"] .v12-priority,body[data-theme="light"] .v12-status-label{color:#68756d}
body[data-theme="light"] .v12-blocked-note{background:#fff3df;color:#845c24}
body[data-theme="light"] .v12-checklist{border-color:#e3e9e4}
body[data-theme="light"] .v12-checklist-head{color:#66746a}
body[data-theme="light"] .v12-checklist-head strong{color:#3f5145}
body[data-theme="light"] .v12-check-item{color:#4e5e53}
body[data-theme="light"] .v12-check-item input{accent-color:#426f52}
body[data-theme="light"] .v12-check-item input:checked+span{color:#8a948d}
body[data-theme="light"] .v12-work-card-foot{border-color:#e3e9e4}
body[data-theme="light"] .v12-work-card-foot select{border-color:#d2ddd4;background:#f8faf8;color:#34443a}
body[data-theme="light"] .v12-column-empty{border-color:#d6dfd8;color:#78857c}
body[data-theme="light"] .v12-milestone{border-color:#dce4dd;background:#fff}
body[data-theme="light"] .v12-milestone-index{border-color:#d5dfd7;color:#3e5144}
body[data-theme="light"] .v12-milestone-copy strong{color:#2c3b31}
body[data-theme="light"] .v12-milestone-copy span{color:#718077}
body[data-theme="light"] .project-task-fields{border-color:#dce4dd;background:#f7f9f7}
body[data-theme="light"] .project-task-fields .form-help{color:#68756d}
body[data-theme="light"] .v12-activity-row>i{background:#5b8064;box-shadow:0 0 0 4px #e4eee6}
`;
async function inflate(path){
 const response=await fetch(path,{cache:'no-store'});
 if(!response.ok)throw new Error('Workspace asset request failed: '+path+' ('+response.status+')');
 if(typeof DecompressionStream!=='function'||!response.body)throw new Error('This browser does not support the compressed workspace assets.');
 const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
 return await new Response(stream).text();
}
(async()=>{
 try{
  await window.__ZENO_READY__;
  const [css,js]=await Promise.all([
   inflate('./css/project-workspace-v12.css.gz'),
   inflate('./js/project-workspace-v12.js.gz')
  ]);
  const style=document.createElement('style');style.id='project-workspace-v12-theme';style.textContent=css+lightOverrides;document.head.appendChild(style);
  const objectUrl=URL.createObjectURL(new Blob([js],{type:'text/javascript'}));
  const script=document.createElement('script');script.src=objectUrl;
  script.onload=async()=>{
   URL.revokeObjectURL(objectUrl);
   try{
    const state=window.data;
    const alreadyMigrated=!!state &&
     Array.isArray(state.milestones) &&
     Array.isArray(state.projects) &&
     state.projects.every(project=>Array.isArray(project.resources)&&Array.isArray(project.events)) &&
     Array.isArray(state.tasks) &&
     state.tasks.every(task=>
      ['backlog','todo','in-progress','review','done'].includes(task.boardStatus) &&
      Array.isArray(task.checklist) &&
      Array.isArray(task.dependsOn)
     );
    if(!alreadyMigrated){
     const normalized=window.cleanState(state);
     Object.assign(state,normalized);
     // Persist the V1.2 shape once, only when a real schema migration is needed.
     // commit() renders Projects after the successful write.
     await window.commit(()=>{},'',window.renderProjects);
    }else{
     // The current snapshot is already normalized; skip clone/diff/full write.
     window.renderProjects();
    }
    window.ZENO_V12_LOADED=true;
   }catch(error){console.error('ZENO V1.2 state migration did not complete.',error);}
  };
  script.onerror=()=>{URL.revokeObjectURL(objectUrl);console.error('ZENO V1.2 workspace module could not be executed.');};
  document.head.appendChild(script);
 }catch(error){console.error('ZENO V1.2 workspace loader failed.',error);}
})();
})();
