(function(){
  'use strict';
  function clean(value){return String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
  function track(name,params){if(typeof window.deTrack==='function')window.deTrack(name,params||{});}
  function safeSearch(value){return window.deMeasurement&&window.deMeasurement.safeSearchTerm?window.deMeasurement.safeSearchTerm(value):clean(value).slice(0,64);}
  function updateUrl(values){
    if(!history.replaceState)return;
    var url=new URL(location.href);
    Object.keys(values).forEach(function(key){if(values[key]&&values[key]!=='all')url.searchParams.set(key,values[key]);else url.searchParams.delete(key);});
    history.replaceState({},'',url.pathname+(url.searchParams.toString()?'?'+url.searchParams.toString():'')+url.hash);
  }

  function installProgramExplorer(){
    var explorer=document.querySelector('[data-program-explorer]');
    if(!explorer)return;
    var categories=['servicenow','salesforce','ai','application','workday','sap'];
    var sections=categories.map(function(key){return document.querySelector('.r-section-head#'+key)?.closest('section');}).filter(Boolean);
    var records=[];
    sections.forEach(function(section){
      var category=section.querySelector('.r-section-head').id;
      section.dataset.programCategory=category;
      section.querySelectorAll('.r-grid>.r-card').forEach(function(card){
        var title=card.querySelector('h3')?.textContent.trim()||'';
        var description=card.querySelector('p')?.textContent.trim()||'';
        var focus=card.querySelector('.r-pill')?.textContent.trim()||'';
        var link=card.querySelector('.r-card-link')?.getAttribute('href')||'#';
        var record={card:card,section:section,category:category,title:title,description:description,focus:focus,link:link,search:clean(title+' '+description+' '+focus+' '+category)};
        records.push(record);
        var body=card.querySelector('.r-card-body');
        var control=document.createElement('label');
        control.className='r-compare-control';
        control.innerHTML='<input type="checkbox" aria-label="Compare '+title+'"><span>Compare</span>';
        body.appendChild(control);
        record.checkbox=control.querySelector('input');
      });
    });
    var search=explorer.querySelector('[data-program-search]');
    var count=explorer.querySelector('[data-program-count]');
    var category='all';
    var selected=[];
    var summary=explorer.querySelector('[data-compare-summary]');
    var openButton=explorer.querySelector('[data-open-comparison]');
    var status=explorer.querySelector('[data-compare-status]');
    var dialog=document.querySelector('[data-program-dialog]');
    var dialogBody=dialog?.querySelector('[data-comparison-body]');
    function renderFilters(){
      var query=clean(search.value);
      var visible=0;
      records.forEach(function(record){
        var show=(category==='all'||record.category===category)&&(!query||record.search.indexOf(query)>-1);
        record.card.hidden=!show;
        if(show)visible++;
      });
      sections.forEach(function(section){section.hidden=!Array.from(section.querySelectorAll('.r-grid>.r-card')).some(function(card){return !card.hidden;});});
      count.textContent=visible+' program'+(visible===1?'':'s')+' found';
      explorer.querySelector('[data-program-empty]').hidden=visible!==0;
      updateUrl({category:category,q:search.value.trim()});
      return visible;
    }
    function renderSelection(message){
      summary.innerHTML=selected.length?selected.map(function(record){return '<button type="button" data-remove-program="'+records.indexOf(record)+'" aria-label="Remove '+record.title+'">'+record.title+' <span aria-hidden="true">×</span></button>';}).join(''):'<span>Select up to three programs to compare.</span>';
      openButton.disabled=selected.length<2;
      openButton.textContent='Compare selected'+(selected.length?' ('+selected.length+')':'');
      records.forEach(function(record){record.checkbox.checked=selected.indexOf(record)>-1;record.checkbox.disabled=selected.length>=3&&selected.indexOf(record)===-1;});
      status.textContent=message||selected.length+' of 3 selected';
    }
    records.forEach(function(record){record.checkbox.addEventListener('change',function(){
      if(record.checkbox.checked){if(selected.length>=3){record.checkbox.checked=false;renderSelection('Choose no more than three programs.');return;}selected.push(record);}else selected=selected.filter(function(item){return item!==record;});
      track('program_compare_select',{program_id:record.link,selection_action:record.checkbox.checked?'select':'remove',selection_count:selected.length});
      renderSelection();
    });});
    explorer.addEventListener('click',function(event){
      var categoryButton=event.target.closest('[data-program-category]');
      if(categoryButton){category=categoryButton.dataset.programCategory;explorer.querySelectorAll('[data-program-category]').forEach(function(button){var active=button===categoryButton;button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));});var filteredCount=renderFilters();if(event.isTrusted)track('program_directory_filter',{filter_category:category,result_count:filteredCount});return;}
      var remove=event.target.closest('[data-remove-program]');
      if(remove){var removed=records[Number(remove.dataset.removeProgram)];selected=selected.filter(function(record){return records.indexOf(record)!==Number(remove.dataset.removeProgram);});track('program_compare_select',{program_id:removed?removed.link:'',selection_action:'remove',selection_count:selected.length});renderSelection();return;}
      if(event.target.closest('[data-reset-programs]')){search.value='';category='all';explorer.querySelectorAll('[data-program-category]').forEach(function(button){var active=button.dataset.programCategory==='all';button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));});var resetCount=renderFilters();track('program_directory_filter',{filter_category:'reset',result_count:resetCount});}
    });
    var searchTimer;var lastSearch='';
    search.addEventListener('input',function(){var visible=renderFilters();clearTimeout(searchTimer);searchTimer=setTimeout(function(){var term=safeSearch(search.value);if(!term||term===lastSearch)return;lastSearch=term;track('view_search_results',{search_term:term,search_surface:'program_directory',result_count:visible,zero_results:visible===0,filter_category:category});},700);});
    openButton.addEventListener('click',function(){
      if(selected.length<2)return;
      track('program_compare_open',{selection_count:selected.length,program_ids:selected.map(function(record){return record.link;}).join('|')});
      var labels={servicenow:'ServiceNow',salesforce:'Salesforce',ai:'AI & Data',application:'Application Stack',workday:'Workday',sap:'SAP'};
      dialogBody.innerHTML='<table class="r-comparison-table"><thead><tr><th scope="col">Compare</th>'+selected.map(function(record){return '<th scope="col">'+record.title+'</th>';}).join('')+'</tr></thead><tbody>'+
        '<tr><th scope="row">Category</th>'+selected.map(function(record){return '<td>'+labels[record.category]+'</td>';}).join('')+'</tr>'+
        '<tr><th scope="row">Primary focus</th>'+selected.map(function(record){return '<td>'+record.focus+'</td>';}).join('')+'</tr>'+
        '<tr><th scope="row">What it develops</th>'+selected.map(function(record){return '<td>'+record.description+'</td>';}).join('')+'</tr>'+
        '<tr><th scope="row">Next step</th>'+selected.map(function(record){return '<td><a href="'+record.link+'">View program →</a></td>';}).join('')+'</tr></tbody></table>';
      if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');
    });
    dialog?.addEventListener('click',function(event){if(event.target.closest('[data-close-comparison]')||event.target===dialog){if(dialog.close)dialog.close();else dialog.removeAttribute('open');}});
    var params=new URLSearchParams(location.search);var initial=params.get('category');if(categories.indexOf(initial)>-1){category=initial;var button=explorer.querySelector('[data-program-category="'+initial+'"]');if(button)button.click();}
    if(params.get('q'))search.value=params.get('q');
    renderFilters();renderSelection();
  }

  function installResourceExplorer(){
    var explorer=document.querySelector('[data-resource-explorer]');
    if(!explorer)return;
    var items=Array.from(explorer.querySelectorAll('[data-resource-item]'));
    var search=explorer.querySelector('[data-resource-search]');
    var count=explorer.querySelector('[data-resource-count]');
    var topic='all';
    var type='all';
    var aliases={'ai-engineering':'ai','servicenow':'servicenow','salesforce':'salesforce','data':'data','fde':'fde','careers':'careers'};
    function render(){
      var query=clean(search.value);var visible=0;
      items.forEach(function(item){var matchTopic=topic==='all'||item.dataset.topic.split(' ').indexOf(topic)>-1;var matchType=type==='all'||item.dataset.type===type;var matchQuery=!query||clean(item.textContent).indexOf(query)>-1;item.hidden=!(matchTopic&&matchType&&matchQuery);if(!item.hidden)visible++;});
      count.textContent=visible+' resource'+(visible===1?'':'s')+' found';
      explorer.querySelector('[data-resource-empty]').hidden=visible!==0;
      updateUrl({topic:topic,type:type,q:search.value.trim()});
      return visible;
    }
    explorer.addEventListener('click',function(event){var button=event.target.closest('[data-resource-topic]');if(!button)return;topic=button.dataset.resourceTopic;explorer.querySelectorAll('[data-resource-topic]').forEach(function(item){var active=item===button;item.classList.toggle('is-active',active);item.setAttribute('aria-pressed',String(active));});var visible=render();if(event.isTrusted)track('resource_topic_filter',{filter_topic:topic,filter_type:type,result_count:visible});});
    explorer.querySelector('[data-resource-type]').addEventListener('change',function(event){type=event.target.value;var visible=render();track('resource_type_filter',{filter_topic:topic,filter_type:type,result_count:visible});});
    var searchTimer;var lastSearch='';
    search.addEventListener('input',function(){var visible=render();clearTimeout(searchTimer);searchTimer=setTimeout(function(){var term=safeSearch(search.value);if(!term||term===lastSearch)return;lastSearch=term;track('view_search_results',{search_term:term,search_surface:'resources',result_count:visible,zero_results:visible===0,filter_topic:topic,filter_type:type});},700);});
    var params=new URLSearchParams(location.search);var requested=aliases[params.get('topic')]||params.get('topic');if(requested&&explorer.querySelector('[data-resource-topic="'+requested+'"]')){topic=requested;explorer.querySelector('[data-resource-topic="'+requested+'"]').click();}
    if(params.get('type')){type=params.get('type');explorer.querySelector('[data-resource-type]').value=type;}
    if(params.get('q'))search.value=params.get('q');render();
  }
  installProgramExplorer();
  installResourceExplorer();
})();
