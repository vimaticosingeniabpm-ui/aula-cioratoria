    function renderAdmin(){
      if(state.firstScreen==="validations")state.firstScreen="reviews";
      if(state.adminTab==="validations")state.adminTab="reviews";
      const views={overview,users:userDirectory,grading:()=>learningDesk("grading"),forums:()=>learningDesk("forums"),certificates:()=>learningDesk("certificates"),enroll:enrollments,courses:renderAdminCourses,reviews:caseFiles,scores:scorePanel,
        studio:()=>`<section class="desk-box">${studio()}</section>`,agenda:eventAgenda,dimensions:preferences};
      if(!Object.hasOwn(views,state.adminTab))state.adminTab="overview";
      return wrapDesk(state.adminTab,views[state.adminTab]());
    }
    function bindDesk(){
      const root=document.querySelector(".ops:not(.school)");
      if(!root||!isStaff())return;
      const toggle=root.querySelector(".ops-toggle");
      for(const btn of root.querySelectorAll(".ci-fold")){
        const entries=[];
        for(let el=btn.nextElementSibling;el?.hasAttribute("data-admin-tab");el=el.nextElementSibling)entries.push(el);
        function expand(show){
          btn.setAttribute("aria-expanded",String(show));
          entries.forEach(el=>el.hidden=!show);
        }
        expand(entries.some(el=>el.getAttribute("aria-current")==="page")||storagePort.session.getItem("ci-fold-"+btn.dataset.group)!=="closed");
        btn.onclick=()=>{
          const show=btn.getAttribute("aria-expanded")!=="true";
          storagePort.session.setItem("ci-fold-"+btn.dataset.group,show?"open":"closed");expand(show)
        };
      }
      const current=root.querySelector("[data-admin-tab][aria-current=page]"),rail=root.querySelector(".team-nav");
      if(current&&rail&&current.getBoundingClientRect().bottom>rail.getBoundingClientRect().bottom)rail.scrollTop=current.offsetTop-rail.clientHeight/2;
      root.querySelector("#member-note")?.addEventListener("submit",e=>{
        e.preventDefault();const field=e.target.querySelector("textarea");
        if(!field.value.trim())return field.focus();
        staffUpdate(selectedRecord,field.value.trim());
      });
      toggle.onclick=()=>toggle.setAttribute("aria-expanded",String(toggle.getAttribute("aria-expanded")!=="true"));
      root.querySelectorAll("[data-jump]").forEach(b=>b.onclick=()=>goDesk(b.dataset.jump,{filter:b.dataset.filterKey}));
      root.querySelectorAll(".ops-file").forEach(node=>node.ontoggle=()=>{
        if(node.open)activeFile=node.dataset.owner;
        else if(activeFile===node.dataset.owner)activeFile="";
      });
      root.querySelector("#ops-prefs")?.addEventListener("submit",savePreferences);
      root.addEventListener("click",e=>{
        const button=e.target.closest("[data-do]");
        if(!button||!isStaff())return;
        const {do:task,key,app}=button.dataset;
        const course=state.courses.find(c=>c.id===key);
        const application=state.applications.find(a=>a.id===app);
        switch(task){
case "schedule":return scheduleInterview(state.applications.find(a=>a.id===key));
          case "member":
            if(state.adminTab!=="users"){deskQuery=deskStatus="";state.adminTab="users"}
            selectedRecord=key;render();window.scrollTo(0,0);return;
          case "back-members":{
            const previous=selectedRecord;selectedRecord="";render();
            Array.from(document.querySelectorAll('[data-do="member"]')).find(b=>b.dataset.key===previous)?.focus();return;
          }
          case "contact-member":return editStaffContact(key);
          case "track-member":return staffUpdate(key);
          case "member-answer":return reviewAnswers(course,selectedRecord);
          case "team-profile":state.activeView="profile";render();window.scrollTo(0,0);return;
          case "create":return buildCourse();
          case "template":return buildCourse(course,true);
          case "resume-draft":return buildCourse(state.courseDrafts.find(x=>x.id===key));
          case "discard":
            if(confirm("¿Descartar este borrador? No se podrá recuperar."))commitAdmin(()=>{state.courseDrafts=state.courseDrafts.filter(x=>x.id!==key);deskStatus=""},"Borrador descartado.");
            return;
          case "edit-course":return buildCourse(course);
          case "enrollment":return reviewEnrollment(course);
          case "answers":
            if(!canModerate())goDesk("grading");
            return reviewAnswers(course);
          case "report-forum":goDesk("forums");moderateForum(key);{const sel=document.querySelector(".mod-tools select");sel.selectedIndex=4;sel.onchange()}return;case "forum":return moderateForum(key);
          case "event":return editAgenda(key);
          case "check":return reviewCheck(key);
          case "review":
            if(!application)return reviewCheck(key);
            return resolveRequirement(requirements(application).find(r=>r.key===key),application);
          case "decide":return finalizeCase(state.applications.find(a=>a.id===key));
          case "archive":return archiveDialog(key);
          case "open-file":return goDesk("reviews",{file:key});
          case "score":return editScores(key);
          case "design":return goDesk("studio",{person:key});
          case "entry":return directoryEntry(key);
          case "directory":goDesk("reviews");return;
          default:goDesk(task);
        }
      });
      const bar=root.querySelector(".ops-tools");
      if(!bar)return;
      const search=bar.querySelector("input"),select=bar.querySelector("select");
      const rows=[...root.querySelectorAll("[data-row]")];
      const empty=document.createElement("div");
      empty.className="ops-empty";
      empty.innerHTML='<p>No hay coincidencias.</p><button class="ops-btn">Limpiar filtros</button>';
      bar.after(empty);
      const fold=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
      function filter(){
        deskQuery=search.value;
        deskStatus=select?.value||"";
        root.querySelectorAll("[data-slice]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.slice===deskStatus)));
        let count=0;
        for(const row of rows){
          const matches=fold(deskQuery).split(/\s+/).every(t=>fold(row.textContent).includes(t));
          row.hidden=!matches||!!deskStatus&&!row.dataset.row.split("|").includes(deskStatus);
          if(!row.hidden)count++;
        }
        empty.hidden=count>0||!rows.length;
        bar.querySelector(".result-count").textContent=count+" de "+rows.length;
      }
      root.querySelectorAll("[data-slice]").forEach(el=>el.onclick=()=>{select.value=el.dataset.slice;search.value="";filter()});
      search.oninput=filter;
      if(select)select.onchange=filter;
      empty.querySelector("button").onclick=()=>{search.value="";if(select)select.value="";filter();search.focus()};
      filter();
    }


