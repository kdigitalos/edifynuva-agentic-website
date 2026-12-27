(function(){
  'use strict';
  var body=document.body;
  var base=body.dataset.base||'';
  var active=body.dataset.resource||'';
  var path=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'');
  var activePage=body.dataset.page||path;
  var isProgramPage=activePage==='programs'||location.pathname.indexOf('/programs/')>-1||location.pathname.indexOf('/courses/')>-1;
  function url(path){return base+path;}
  var programIcons={
    grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    cube:'<path d="M12 2 4 6v8l8 4 8-4V6z"/><path d="M12 2v20"/><path d="m4 6 8 4 8-4"/>',
    bars:'<line x1="6" y1="20" x2="6" y2="13"/><line x1="12" y1="20" x2="12" y2="8"/><line x1="18" y1="20" x2="18" y2="4"/>',
    person:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    panel:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>',
    code:'<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    layers:'<path d="m12 2 10 6-10 6L2 8z"/><path d="m2 12 10 6 10-6"/><path d="m2 16 10 6 10-6"/>',
    bolt:'<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    ai:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3"/>',
    trend:'<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    smallbars:'<line x1="6" y1="20" x2="6" y2="13"/><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="16"/>',
    database:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>',
    article:'<path d="M4 3h16v18H4z"/><path d="M8 7h8M8 11h8M8 15h5"/>',
    book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M8 7h8M8 11h6"/>',
    play:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/><path d="M8 14h3v3H8z"/>',
    role:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5h8v2M3 12h18M10 12v2h4v-2"/>',
    questions:'<path d="M21 15a4 4 0 0 1-4 4H8l-5 3 1.7-5.1A7 7 0 0 1 3 12a7 7 0 0 1 7-7h7a4 4 0 0 1 4 4z"/><path d="M10 10a2 2 0 1 1 3.4 1.4c-.9.8-1.4 1.1-1.4 2.1M12 16h.01"/>'
  };
  var programGroups=[
    ['ai','AI & Data',[
      ['AI Engineer · GenAI & Agentic','RAG · agents · MCP · evaluation','programs/ai-agentic-engineer-course.html','ai','Flagship'],
      ['Forward Deployed AI Engineer','Discovery · deployment · adoption','programs/forward-deployed-ai-engineer-course.html','role','Advanced'],
      ['AI & Data Science','ML · DL · NLP · deployment','programs/datascience-ai-course.html','trend',''],
      ['Data Analyst & AI','SQL · Python · dashboards · AI','programs/data-analyst-course.html','smallbars',''],
      ['Data Engineering & AI','Spark · Airflow · dbt · Snowflake','programs/ai-data-engineering-course.html','database',''],
      ['Power BI & AI Agents','DAX · Fabric · Copilot','programs/power-bi-course.html','bars',''],
      ['AI Product Manager','Discovery · market choice · strategy · launch','programs/ai-product-manager-course.html','article',''],
      ['AI Product Owner','Product Goal · backlog · evaluation · release','programs/ai-product-owner-course.html','panel','']
    ]],
    ['application','Application Stack',[
      ['Modern Business Analyst with GenAI','Discovery · agent specs · UAT','programs/business-analyst-course.html','panel',''],
      ['Python & AI Agents','Python · FastAPI · LangGraph · MCP','programs/python-ai-agents-course.html','code',''],
      ['FullStack & AI Agents','Frontend · APIs · agents','programs/fullstack-ai-agents-course.html','layers',''],
      ['Full Stack Java','Java · Spring · applications','programs/full-stack-java-course.html','code',''],
      ['Multi Cloud DevOps & AI','Cloud · Kubernetes · AI Ops','programs/multicloud-devops-ai-agents-course.html','bolt',''],
      ['Cyber Security & AI Agents','SOC · detection · response','programs/ai-cybersecurity-course.html','bolt',''],
      ['Quality Engineering & AI Evaluation','Playwright · API · AI evaluation','programs/quality-engineering-course.html','questions','']
    ]],
    ['servicenow','ServiceNow',[
      ['ServiceNow AI Platform Admin (ITSM)','Administration · ITSM · platform operations','programs/servicenow-admin-course.html','grid',''],
      ['ServiceNow AI Platform Developer (ITSM)','Scripting · apps · integrations','programs/servicenow-development-course.html','code',''],
      ['ServiceNow Platform Owner & Business Analyst','Strategy · requirements · platform governance','programs/servicenow-platform-owner-course.html','person',''],
      ['ServiceNow CRM Masters','Sales CRM · Service CRM · CSM','programs/servicenow-csm-course.html','cube',''],
      ['ServiceNow IT Masters','ITSM · ITOM · ITAM','programs/servicenow-itsm-course.html','layers',''],
      ['ServiceNow Masters','All applications · IT · CRM · HR · GRC · SPM','programs/servicenow-masters-course.html','layers',''],
      ['ServiceNow HRSD','Employee workflows · HR delivery','programs/servicenow-hrsd-course.html','role',''],
      ['ServiceNow GRC','IRM · risk · compliance','programs/servicenow-grc-course.html','questions',''],
      ['ServiceNow SPM','Strategy · demand · portfolio · value','programs/servicenow-spm-course.html','trend',''],
      ['ServiceNow Solution Architect','Architecture · CSDM · governance','programs/servicenow-solution-architect-course.html','layers','Advanced'],
      ['ServiceNow Forward Deployed AI Engineer','Customer-embedded delivery · adoption','programs/servicenow-forward-deployed-ai-engineer-course.html','ai','Advanced']
    ]],
    ['salesforce','Salesforce',[
      ['Salesforce Masters','All clouds · admin · dev · Agentforce','programs/salesforce-all-clouds-masters-course.html','layers',''],
      ['Salesforce Admin & Agentforce','Platform admin · Flow · Agentforce','programs/salesforce-agentforce-course.html','grid',''],
      ['Salesforce Dev (Apex & LWC)','Apex · LWC · integrations','programs/salesforce-development-course.html','code',''],
      ['Salesforce BA / Consultant','Discovery · process · consulting','programs/salesforce-masters-course.html','person',''],
      ['Salesforce Data 360','Unified data · activation · governance','programs/salesforce-data-cloud-course.html','database',''],
      ['Salesforce Platform Owner','Governance · roadmap · AI governance','programs/salesforce-platform-owner-course.html','person',''],
      ['Salesforce Solution / Technical Architect','Data · integration · Agentforce · AIforce design','programs/salesforce-solution-architect-course.html','grid','Advanced'],
      ['Salesforce Marketing Cloud','Journeys · Data 360 · Agentforce for Marketing','programs/salesforce-marketing-cloud-course.html','grid',''],
      ['Salesforce Revenue Cloud','CPQ · billing · revenue recognition · quoting agents','programs/salesforce-revenue-cloud-course.html','grid',''],
      ['Salesforce Forward Deployed AI Engineer','Agentforce · Data 360 · customer-embedded delivery','programs/salesforce-forward-deployed-ai-engineer-course.html','ai','Advanced']
    ]],
    ['workday','Workday',[
      ['Workday Techno-Functional HCM','HCM configuration · business processes · security','programs/workday-hcm-course.html','grid',''],
      ['Workday Finance','FDM · accounting · finance processes','programs/workday-finance-course.html','grid',''],
      ['Workday Integrations','EIB · Core Connectors · Studio · APIs','programs/workday-integrations-course.html','grid',''],
      ['Workday Analytics','Report Writer · dashboards · Prism Analytics','programs/workday-analytics-course.html','grid',''],
      ['Workday Adaptive Planning','Models · forecasts · workforce planning','programs/workday-adaptive-planning-course.html','grid',''],
      ['Workday AI','Illuminate · agents · evaluation · governance','programs/workday-ai-agents-course.html','ai',''],
      ['Workday Recruiting','Requisitions · candidates · interviews · offers','programs/workday-recruiting-course.html','grid',''],
      ['Workday Payroll','Pay groups · calculations · settlement · audits','programs/workday-payroll-course.html','grid',''],
      ['Workday Time Tracking & Absence','Time entry · schedules · absence plans','programs/workday-time-absence-course.html','grid',''],
      ['Workday AI Masters','HCM · Finance · integrations · analytics · AI','programs/workday-ai-masters-course.html','ai','']
    ]],
    ['sap','SAP',[
      ['SAP S/4HANA Finance (FICO)','G/L · AP · AR · Assets · Controlling','programs/sap-s4hana-finance-course.html','grid',''],
      ['SAP S/4HANA Sourcing & Procurement (MM)','Purchasing · Inventory · Valuation · Invoices','programs/sap-s4hana-sourcing-procurement-course.html','grid',''],
      ['SAP S/4HANA Sales (SD)','Sales orders · Pricing · Delivery · Billing','programs/sap-s4hana-sales-course.html','grid',''],
      ['SAP ABAP Cloud & BTP Development','ABAP · CDS · RAP · Fiori elements · BTP','programs/sap-abap-cloud-btp-course.html','grid',''],
      ['SAP SuccessFactors Employee Central','HR data · Permissions · Workflows · Positions','programs/sap-successfactors-employee-central-course.html','grid',''],
      ['SAP EWM & Transportation Management','Warehouse execution · Freight planning · Settlement','programs/sap-ewm-transportation-management-course.html','grid',''],
      ['SAP Analytics Cloud & Datasphere','Data modelling · Stories · Planning · Governance','programs/sap-analytics-cloud-datasphere-course.html','grid',''],
      ['SAP Ariba & Integrated Business Planning','Sourcing · Buying · Demand · Supply planning','programs/sap-ariba-ibp-course.html','grid',''],
      ['SAP Business AI — Joule, AI Core & Agents','Joule · AI Core · Retrieval · Agent evaluation','programs/sap-business-ai-joule-course.html','ai',''],
      ['SAP ECC to S/4HANA Migration Essentials','Readiness · Functional changes · Data · Cutover','programs/sap-ecc-s4hana-migration-course.html','grid','']
    ]]
  ];
  var specializationGroups=[
    ['ServiceNow',[
      ['IT Asset Management (ITAM)','courses/servicenow-itam-course.html'],
      ['IT Operations Management (ITOM)','courses/servicenow-itom-course.html']
    ]],
    ['Salesforce',[
      ['Salesforce Administrator','courses/salesforce-admin-course.html'],
      ['Salesforce Marketing Cloud','courses/salesforce-marketing-cloud-course.html'],
      ['Salesforce Revenue Cloud','courses/salesforce-revenue-cloud-course.html']
    ]]
  ];
  var revampNavigation=body.dataset.revampNavigation==='true';
  var revampMenus={"learning":[{"href":"/fde-course-hyderabad","label":"In person in Hyderabad","description":"Meenakshi Tech Park, Gachibowli","icon":"<svg class=\"fi\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M128,24a80,80,0,0,0-80,80c0,72,80,128,80,128s80-56,80-128A80,80,0,0,0,128,24Zm0,112a32,32,0,1,1,32-32A32,32,0,0,1,128,136Z\" class=\"t\"></path><path d=\"M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z\"></path></svg>"},{"href":"/online-fde-course","label":"Live online","description":"India, USA, UK and the Gulf","icon":"<svg class=\"fi\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M200,72V184a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V72a8,8,0,0,1,8-8H192A8,8,0,0,1,200,72Z\" class=\"t\"></path><path d=\"M251.77,73a8,8,0,0,0-8.21.39L208,97.05V72a16,16,0,0,0-16-16H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V159l35.56,23.71A8,8,0,0,0,248,184a8,8,0,0,0,8-8V80A8,8,0,0,0,251.77,73ZM192,184H32V72H192V184Zm48-22.95-32-21.33V116.28L240,95Z\"></path></svg>"},{"href":"/free-fde-class-hyderabad","label":"Free Saturday class","description":"On campus, every Saturday afternoon","icon":"<svg class=\"fi\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M216,48V88H40V48a8,8,0,0,1,8-8H208A8,8,0,0,1,216,48Z\" class=\"t\"></path><path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z\"></path></svg>"},{"href":"/fde-course-for-students","label":"For students","description":"Final year and fresh graduates","icon":"<svg class=\"fi\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M216,113.07v53.22a8,8,0,0,1-2,5.31c-11.3,12.59-38.9,36.4-86,36.4s-74.68-23.81-86-36.4a8,8,0,0,1-2-5.31V113.07L128,160Z\" class=\"t\"></path><path d=\"M251.76,88.94l-120-64a8,8,0,0,0-7.52,0l-120,64a8,8,0,0,0,0,14.12L32,117.87v48.42a15.91,15.91,0,0,0,4.06,10.65C49.16,191.53,78.51,216,128,216a130,130,0,0,0,48-8.76V240a8,8,0,0,0,16,0V199.51a115.63,115.63,0,0,0,27.94-22.57A15.91,15.91,0,0,0,224,166.29V117.87l27.76-14.81a8,8,0,0,0,0-14.12ZM128,200c-43.27,0-68.72-21.14-80-33.71V126.4l76.24,40.66a8,8,0,0,0,7.52,0L176,143.47v46.34C163.4,195.69,147.52,200,128,200Zm80-33.75a97.83,97.83,0,0,1-16,14.25V134.93l16-8.53ZM188,118.94l-.22-.13-56-29.87a8,8,0,0,0-7.52,14.12L171,128l-43,22.93L25,96,128,41.07,231,96Z\"></path></svg>"},{"href":"/fde-course-for-career-switchers","label":"For career switchers","description":"From support, testing or non-IT","icon":"<svg class=\"fi\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M208,80v96H48V80Z\" class=\"t\"></path><path d=\"M213.66,181.66l-32,32a8,8,0,0,1-11.32-11.32L188.69,184H48a8,8,0,0,1,0-16H188.69l-18.35-18.34a8,8,0,0,1,11.32-11.32l32,32A8,8,0,0,1,213.66,181.66Zm-139.32-64a8,8,0,0,0,11.32-11.32L67.31,88H208a8,8,0,0,0,0-16H67.31L85.66,53.66A8,8,0,0,0,74.34,42.34l-32,32a8,8,0,0,0,0,11.32Z\"></path></svg>"},{"href":"/fde-course-for-working-professionals","label":"For working professionals","description":"Evening and weekend batches","icon":"<svg class=\"fi\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M224,118.31V200a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V118.31h0A191.14,191.14,0,0,0,128,144,191.08,191.08,0,0,0,224,118.31Z\" class=\"t\"></path><path d=\"M104,112a8,8,0,0,1,8-8h32a8,8,0,0,1,0,16H112A8,8,0,0,1,104,112ZM232,72V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V72A16,16,0,0,1,40,56H80V48a24,24,0,0,1,24-24h48a24,24,0,0,1,24,24v8h40A16,16,0,0,1,232,72ZM96,56h64V48a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8ZM40,72v41.62A184.07,184.07,0,0,0,128,136a184,184,0,0,0,88-22.39V72ZM216,200V131.63A200.25,200.25,0,0,1,128,152a200.19,200.19,0,0,1-88-20.36V200H216Z\"></path></svg>"}],"resources":[{"href":"/what-is-a-forward-deployed-ai-engineer","label":"What is an FDE?","description":"The role explained","icon":"<svg class=\"fi\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" class=\"t\"></path><path d=\"M140,180a12,12,0,1,1-12-12A12,12,0,0,1,140,180ZM128,72c-22.06,0-40,16.15-40,36v4a8,8,0,0,0,16,0v-4c0-11,10.77-20,24-20s24,9,24,20-10.77,20-24,20a8,8,0,0,0-8,8v8a8,8,0,0,0,16,0v-.72c18.24-3.35,32-17.9,32-35.28C168,88.15,150.06,72,128,72Zm104,56A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z\"></path></svg>"},{"href":"/career-guidance","label":"Career guidance","description":"Roadmaps by background","icon":"<svg class=\"fi\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M128,32a96,96,0,1,0,96,96A96,96,0,0,0,128,32Zm16,112L80,176l32-64,64-32Z\" class=\"t\"></path><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM172.42,72.84l-64,32a8.05,8.05,0,0,0-3.58,3.58l-32,64A8,8,0,0,0,80,184a8.1,8.1,0,0,0,3.58-.84l64-32a8.05,8.05,0,0,0,3.58-3.58l32-64a8,8,0,0,0-10.74-10.74ZM138,138,97.89,158.11,118,118l40.15-20.07Z\"></path></svg>"},{"href":"/forward-deployed-engineer-salary","label":"Salary guide","description":"India and global ranges, sourced","icon":"<svg class=\"fi\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z\" class=\"t\"></path><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm40-68a28,28,0,0,1-28,28h-4v8a8,8,0,0,1-16,0v-8H104a8,8,0,0,1,0-16h36a12,12,0,0,0,0-24H116a28,28,0,0,1,0-56h4V72a8,8,0,0,1,16,0v8h16a8,8,0,0,1,0,16H116a12,12,0,0,0,0,24h24A28,28,0,0,1,168,148Z\"></path></svg>"},{"href":"/fde-interview-questions","label":"Interview questions","description":"With model answers","icon":"<svg class=\"fi\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M231.66,213.73a8,8,0,0,1-9.93,9.93L194,215.5A72.05,72.05,0,0,1,92.06,175.89h0c1.31.07,2.62.11,3.94.11a72,72,0,0,0,67.93-95.88h0A72,72,0,0,1,223.5,186Z\" class=\"t\"></path><path d=\"M232.07,186.76a80,80,0,0,0-62.5-114.17A80,80,0,1,0,23.93,138.76l-7.27,24.71a16,16,0,0,0,19.87,19.87l24.71-7.27a80.39,80.39,0,0,0,25.18,7.35,80,80,0,0,0,108.34,40.65l24.71,7.27a16,16,0,0,0,19.87-19.86ZM62,159.5a8.28,8.28,0,0,0-2.26.32L32,168l8.17-27.76a8,8,0,0,0-.63-6,64,64,0,1,1,26.26,26.26A8,8,0,0,0,62,159.5Zm153.79,28.73L224,216l-27.76-8.17a8,8,0,0,0-6,.63,64.05,64.05,0,0,1-85.87-24.88A79.93,79.93,0,0,0,174.7,89.71a64,64,0,0,1,41.75,92.48A8,8,0,0,0,215.82,188.23Z\"></path></svg>"},{"href":"/blog","label":"Blog","description":"Practice, platforms and careers","icon":"<svg class=\"fi\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M232,56V200H160a32,32,0,0,0-32,32V88a32,32,0,0,1,32-32Z\" class=\"t\"></path><path d=\"M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64ZM160,88h40a8,8,0,0,1,0,16H160a8,8,0,0,1,0-16Zm48,40a8,8,0,0,1-8,8H160a8,8,0,0,1,0-16h40A8,8,0,0,1,208,128Zm0,32a8,8,0,0,1-8,8H160a8,8,0,0,1,0-16h40A8,8,0,0,1,208,160Z\"></path></svg>"},{"href":"/fde-news","label":"FDE news","description":"What changed this year","icon":"<svg class=\"fi\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M224,64V184a16,16,0,0,1-16,16H32a16,16,0,0,0,16-16V64a8,8,0,0,1,8-8H216A8,8,0,0,1,224,64Z\" class=\"t\"></path><path d=\"M88,112a8,8,0,0,1,8-8h80a8,8,0,0,1,0,16H96A8,8,0,0,1,88,112Zm8,40h80a8,8,0,0,0,0-16H96a8,8,0,0,0,0,16ZM232,64V184a24,24,0,0,1-24,24H32A24,24,0,0,1,8,184.11V88a8,8,0,0,1,16,0v96a8,8,0,0,0,16,0V64A16,16,0,0,1,56,48H216A16,16,0,0,1,232,64Zm-16,0H56V184a23.84,23.84,0,0,1-1.37,8H208a8,8,0,0,0,8-8Z\"></path></svg>"}]};
  revampMenus.fde=[{"href":"/fde-ai-engineer","label":"Forward Deployed AI Engineer","description":"Cloud, DevOps and security engineers","icon":"","image":"/images/logo.webp"},{"href":"/fde-salesforce","label":"Salesforce FDE","description":"Admins, developers and consultants","icon":"","image":"/images/revamp/images/logos/salesforce.webp"},{"href":"/fde-servicenow","label":"ServiceNow FDE","description":"Admins, developers and implementers","icon":"","image":"/images/revamp/images/logos/servicenow.webp"},{"href":"/fde-workday","label":"Workday FDE","description":"HRIS admins and integrators","icon":"","image":"/images/revamp/images/logos/workday.svg"},{"href":"/fde-snowflake","label":"Snowflake FDE","description":"Data engineers","icon":"","image":"/images/revamp/images/logos/snowflake.svg"},{"href":"/fde-databricks","label":"Databricks FDE","description":"Data engineers","icon":"","image":"/images/revamp/images/logos/databricks.svg"},{"href":"/fde-microsoft-fabric","label":"Microsoft Fabric FDE","description":"Data and BI engineers","icon":"","image":"/images/revamp/images/logos/fabric.svg"},{"href":"/fde-syllabus","label":"Compare all seven","description":"What is shared and what changes","icon":"<svg class=\"fi\" viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M112,48V208a8,8,0,0,1-8,8H64a8,8,0,0,1-8-8V48a8,8,0,0,1,8-8h40A8,8,0,0,1,112,48Zm80-8H152a8,8,0,0,0-8,8V208a8,8,0,0,0,8,8h40a8,8,0,0,0,8-8V48A8,8,0,0,0,192,40Z\" class=\"t\"></path><path d=\"M104,32H64A16,16,0,0,0,48,48V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,104,32Zm0,176H64V48h40ZM192,32H152a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,192,32Zm0,176H152V48h40Z\"></path></svg>","image":""}];
  function revampMenu(key){return '<ul class="r-revamp-menu-list">'+revampMenus[key].map(function(item){
    var current=routeKey(item.href)===routeKey(location.pathname);
    var icon=item.image?'<img src="'+item.image+'" alt="" width="26" height="26">':item.icon;
    return '<li><a href="'+item.href+'"'+(current?' aria-current="page"':'')+'>'+icon+'<b>'+item.label+'</b><span>'+item.description+'</span></a></li>';
  }).join('')+'</ul>';}

  var navAreas=[
    ['learning','Ways to learn',[
      ['Explore learning',[
        ['Learning Experience overview','How concepts become reviewed evidence','learning-experience.html','book'],
        ['Project gallery','Inspect practical learner work','projects.html','layers'],
        ['Free demos','Watch a real class before choosing','demos.html','play'],
        ['Events and free classes','Join workshops and weekly sessions','events.html','calendar']
      ]],
      ['Study options',[
        ['Hyderabad campus','Classroom learning and advisor support','index.html#locations','role'],
        ['Live online learning','Instructor-led cohorts with recordings','contact.html','panel'],
        ['Credentials and assessment','Evidence-led program completion','programs.html#program-list','article']
      ]],
      ['Careers and outcomes',[
        ['Placement support','Career preparation and hiring access','placement.html','trend'],
        ['Alumni','Meet Edify Nuva graduates','alumni.html','person'],
        ['Job role guides','Understand roles, skills and pathways','job-roles.html','role'],
        ['Interview guides','Prepare with practical rubrics','interview-guides.html','questions'],
        ['FDE Hub','Role, skills, pay, programs and roadmap','fde-hub.html','ai'],
        ['Talk to a career advisor','Map your next credible step','contact.html','person']
      ]]
    ]],
    ['resources','Resources',[
      ['Learn and research',[
        ['Journal and blog','Research, curriculum notes and guidance','blog.html','article'],
        ['Ebooks','Practical AI-native career handbooks','ebooks.html','book'],
        ['FDE Hub','Roles, skills, interviews and comparisons','fde-hub.html','ai']
      ]],
      ['Browse by topic',[
        ['AI engineering research','Applied AI and agent lifecycle articles','blog.html?topic=ai-engineering','ai'],
        ['ServiceNow resources','Platform, workflows and AI agents','blog.html?topic=servicenow','grid'],
        ['Salesforce resources','Agentforce, Data Cloud and delivery','blog.html?topic=salesforce','cube'],
        ['Browse all resources','View every learning resource','blog.html','article']
      ]]
    ]],
    ['organizations','For Organizations',[
      ['Build capability',[
        ['For Organizations overview','Training, talent and partnership pathways','for-organizations.html','role'],
        ['Agentic COE','Operating model for enterprise AI','agentic-coe.html','ai'],
        ['Corporate training','Role-based private cohorts','contact.html','book'],
        ['Hire Edify Nuva talent','Connect with trained learners','placement.html','person']
      ]],
      ['Partnerships',[
        ['Organization desk','Discuss training, talent or partnerships','contact.html','role']
      ]]
    ]],
    ['about','About',[
      ['Edify Nuva',[
        ['About Edify Nuva','Our story, model and mission','about.html','article'],
        ['Hyderabad campus and contact','Visit or speak with the team','contact.html','role'],
        ['Facts and content standards','Claims, evidence and review practices','website-facts.html','questions']
      ]],
      ['Support',[
        ['Privacy','How personal information is handled','privacy.html','panel'],
        ['Terms','Learning and website terms','terms.html','book'],
        ['Pay course fee','Secure learner payment options','payment.html','grid']
      ]]
    ]]
  ];
  function programMenu(){
    var activeGroup=0;
    programGroups.forEach(function(group,index){
      group[2].forEach(function(item){
        if(location.pathname.indexOf('/'+item[2].replace('.html',''))>-1||location.pathname.endsWith('/'+item[2]))activeGroup=index;
      });
    });
    var rail='<div class="r-program-rail" role="tablist" aria-label="Browse programs by platform"><span class="r-rail-label">Browse by platform</span>'+programGroups.map(function(group,index){
      return '<button type="button" role="tab" id="r-program-tab-'+group[0]+'" aria-controls="r-program-panel-'+group[0]+'" aria-selected="'+String(index===activeGroup)+'" class="r-rail-item'+(index===activeGroup?' is-active':'')+'" data-group="'+group[0]+'"><i aria-hidden="true"></i><span>'+group[1]+'</span><em>'+String(group[2].length).padStart(2,'0')+'</em></button>';
    }).join('')+'<div class="r-rail-actions"><a class="r-program-all" href="'+url('programs.html')+'">Compare all '+programGroups.reduce(function(total,group){return total+group[2].length;},0)+' programs →</a><a href="'+url('programs.html#program-list')+'">Browse by program family →</a><button type="button" data-advisor>Not sure? Find my program</button></div></div>';
    function programLink(item){
      var current=location.pathname.indexOf('/'+item[2].replace('.html',''))>-1||location.pathname.endsWith('/'+item[2]);
      return '<a '+(current?'aria-current="page" ':'')+'href="'+url(item[2])+'"><i class="r-program-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+programIcons[item[3]]+'</svg></i><span class="r-program-body"><strong>'+item[0]+'</strong>'+(item[4]?'<em>'+item[4]+'</em>':'')+'<small>'+item[1]+'</small></span></a>';
    }
    return rail+programGroups.map(function(group,index){
      var list;
      if(group[0]==='servicenow'){
        var columns=[
          ['Roles','Choose by the role you want to grow into',[0,1,2,9,10]],
          ['Applications','Choose by the workflow or platform domain',[3,4,5,6,7,8]]
        ];
        list='<div class="r-program-list r-program-columns">'+columns.map(function(column){
          return '<section class="r-program-column"><div class="r-program-column-head"><span>'+column[0]+'</span><small>'+column[1]+'</small></div><div class="r-program-column-list">'+column[2].map(function(itemIndex){return programLink(group[2][itemIndex]);}).join('')+'</div></section>';
        }).join('')+'</div>';
      }else{
        list='<div class="r-program-list">'+group[2].map(programLink).join('')+'</div>';
      }
      return '<details class="r-program-group r-program-'+group[0]+(index===activeGroup?' is-active':'')+'" id="r-program-panel-'+group[0]+'" role="tabpanel" aria-labelledby="r-program-tab-'+group[0]+'" open><summary class="r-program-head"><h3><i></i>'+group[1]+'</h3><span>'+String(group[2].length).padStart(2,'0')+' programs</span></summary>'+list+'</details>';
    }).join('');
  }
  function navAreaMenu(groups){
    return groups.map(function(group){
      return '<section class="r-nav-area-group"><div class="r-program-head"><h3><i></i>'+group[0]+'</h3></div><div class="r-program-list">'+group[1].map(function(item){
        return '<a href="'+url(item[2])+'"><i class="r-program-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+programIcons[item[3]]+'</svg></i><span class="r-program-body"><strong>'+item[0]+'</strong><small>'+item[1]+'</small></span></a>';
      }).join('')+'</div></section>';
    }).join('');
  }
  var fdePrograms=[["Forward Deployed AI Engineer","30 modules · Business, AI and Platform Engineering","fde-ai-engineer.html"],["Salesforce FDE","85 modules · Business, AI and Salesforce","fde-salesforce.html"],["ServiceNow FDE","173 modules · Business, AI and ServiceNow","fde-servicenow.html"],["Workday FDE","32 modules · Business, AI and Workday","fde-workday.html"],["Snowflake FDE","30 modules · Business, AI and Snowflake","fde-snowflake.html"],["Databricks FDE","30 modules · Business, AI and Databricks","fde-databricks.html"],["Microsoft Fabric FDE","30 modules · Business, AI and Microsoft Fabric","fde-microsoft-fabric.html"]];
  var fdePreviews=[];
  var currentFdeRoute=routeKey(location.pathname);
  var isFdeProgramPage=fdePrograms.concat(fdePreviews).some(function(item){return routeKey(item[2])===currentFdeRoute;});
  // Reviewed FDE design pages are part of the approved website release.
  // Unknown deployment hosts still require the explicit build marker.
  function showFdePreviews(){
    if(body.dataset.fdePreviews==='false')return false;
    if(body.dataset.fdePreviews==='true')return true;
    return ['localhost','127.0.0.1','[::1]','www.edifynuva.com','edifynuva.com','edifynuva-admissions-website-dev.vercel.app','edifynuva-admissions-website-dev-kd-igital-os.vercel.app'].indexOf(location.hostname)>-1;
  }
  function fdeMenu(){
    function links(items){return items.map(function(item){
      var current=routeKey(item[2])===currentFdeRoute;
      return '<a href="'+url(item[2])+'"'+(current?' aria-current="page"':'')+'><span class="r-fde-program-title">'+item[0]+'</span><small>'+item[1]+'</small><span class="r-fde-link-arrow" aria-hidden="true">↗</span></a>';
    }).join('');}
    return '<div class="r-fde-intro"><span class="r-fde-eyebrow">FORWARD DEPLOYED ENGINEERING</span><h2>Build with customers.<br>Deliver working AI.</h2><p>Choose your platform and build practical AI delivery skills.</p><a href="'+url('fde-hub.html')+'"'+(currentFdeRoute==='fde-hub'?' aria-current="page"':'')+'>Explore FDE Hub <span aria-hidden="true">→</span></a></div>'+
      '<section class="r-fde-group"><h3>FDE Programs</h3><div class="r-fde-programs">'+links(fdePrograms.concat(showFdePreviews()?fdePreviews:[]))+'</div></section>';
  }
  function openAdvisor(){
    if(!body.dataset.intakeThankyou)body.dataset.intakeThankyou=url('thankyou.html');
    if(!body.dataset.intakeSource)body.dataset.intakeSource='Resources · '+(active||'general');
    window.__deIntakeOpenRequested=true;
    if(typeof window.openFreshworksPopup==='function'){window.openFreshworksPopup();return;}
    if(window.__deResourcesIntakeLoading)return;
    window.__deResourcesIntakeLoading=true;
    var script=document.createElement('script');
    script.src=url('js/de-intake-form.js?v=20260923-site-fixes-v2');
    script.async=true;
    document.head.appendChild(script);
  }
  function areaIsActive(key){
    var route=location.pathname.replace(/^\//,'').replace(/\.html$/,'');
    if(key==='programs')return isProgramPage&&!isFdeProgramPage;
    if(key==='fde')return isFdeProgramPage||currentFdeRoute==='fde-hub'||(revampNavigation&&currentFdeRoute==='fde-syllabus');
    if(key==='learning'&&revampNavigation)return /^(fde-course-|online-fde-course|free-fde-class-)/.test(route);
    if(key==='resources'&&revampNavigation)return ['resources','career-guidance','forward-deployed-engineer-salary','fde-interview-questions','blog','fde-news','what-is-a-forward-deployed-ai-engineer'].some(function(p){return route===p||route.indexOf(p+'/')===0;});
    if(key==='learning')return ['learning-experience','projects','demos','events','placement','job-roles','interview-guides'].indexOf(activePage)>-1||/^resources\/(demos|events|job-roles|interview-guides)\//.test(route);
    if(key==='resources')return activePage!=='fde-hub'&&(active==='blog'||active==='ebooks'||/^resources\/(blog|ebooks)\//.test(route)||/^(what-is|how-to-become|fde-)/.test(path));
    if(key==='organizations')return ['for-organizations','agentic-coe'].indexOf(activePage)>-1;
    if(key==='about')return ['about','contact','website-facts','privacy','terms','payment'].indexOf(activePage)>-1;
    return false;
  }
  function navArea(key,label,content,extraClass){
    var id='r-nav-'+key;
    return '<div class="r-program-menu r-nav-area r-'+key+'-menu '+(extraClass||'')+'"><button type="button" aria-expanded="false" aria-controls="'+id+'" '+(areaIsActive(key)?'aria-current="page" ':'')+'>'+label+' <span class="r-nav-chevron" aria-hidden="true"><svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m3 6 5 5 5-5"/></svg></span></button><div class="r-program-dropdown" id="'+id+'">'+content+'</div></div>';
  }
  class ResourceHeader extends HTMLElement{
    connectedCallback(){
      var learning=navAreas.find(function(area){return area[0]==='learning';});
      var resources=navAreas.find(function(area){return area[0]==='resources';});
      var primaryNavigation=navArea('fde','FDE programs',revampNavigation?revampMenu('fde'):fdeMenu(),'r-secondary-menu r-fde-menu'+(revampNavigation?' r-revamp-menu':''))+
        navArea('learning','Ways to learn',revampNavigation?revampMenu('learning'):navAreaMenu(learning[2]),'r-secondary-menu'+(revampNavigation?' r-revamp-menu':''))+
        navArea('programs','All courses',programMenu(),'r-programs-menu')+
        navArea('resources','Resources',revampNavigation?revampMenu('resources'):navAreaMenu(resources[2]),'r-secondary-menu'+(revampNavigation?' r-revamp-menu':''))+
        '<a class="r-alumni-link" href="'+url('alumni.html')+'"'+(activePage==='alumni'?' aria-current="page"':'')+'>Alumni</a>'+
        '<a class="r-about-link" href="'+url('about.html')+'"'+(activePage==='about'?' aria-current="page"':'')+'>About</a>';
      var phoneLink='<a class="r-phone" href="tel:+919963571616" aria-label="Call Edify Nuva: +91 99635 71616" data-track="phone_click"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M6.7 2.3a1.8 1.8 0 0 0-2.1-.4L2.4 3a2.5 2.5 0 0 0-1.3 2.6c1.6 8.9 8.4 15.7 17.3 17.3a2.5 2.5 0 0 0 2.6-1.3l1.1-2.2a1.8 1.8 0 0 0-.4-2.1l-3-2.7a1.8 1.8 0 0 0-2.1-.2l-2.2 1.4a14.2 14.2 0 0 1-6.3-6.3l1.4-2.2a1.8 1.8 0 0 0-.2-2.1z"/></svg><span>+91 99635 71616</span></a>';
      this.innerHTML='<header class="r-site-header"><div class="r-wrap r-nav">'+
        '<a class="r-brand" href="'+url('index.html')+'" aria-label="Edify Nuva home"><img src="'+url('images/logo.webp')+'" width="40" height="40" alt="" aria-hidden="true"><span><strong>Edify Nuva</strong></span></a>'+
        '<nav class="r-links" aria-label="Primary navigation">'+primaryNavigation+'<div class="r-mobile-actions">'+phoneLink+'<a class="r-signin" href="'+url('signin.html')+'">Sign in</a></div></nav>'+
        '<div class="r-nav-actions">'+phoneLink+'<button class="r-btn r-btn-primary r-header-apply" type="button" data-advisor data-track="advisor_click">Apply</button><button class="r-menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="r-primary-navigation"><span class="r-menu-icon" aria-hidden="true"></span></button></div></div></header>';
      var nav=this.querySelector('.r-links');
      nav.id='r-primary-navigation';
      var toggle=this.querySelector('.r-menu-toggle');
      var header=this.querySelector('.r-site-header');
      var fdeArea=this.querySelector('.r-fde-menu');
      var fdeHoverOpen=false;
      var secondaryHoverOpen=null;
      function positionFdeMenu(){
        if(!matchMedia('(max-width:1100px)').matches){var top=Math.max(0,header.getBoundingClientRect().bottom)+'px';header.style.setProperty('--r-header-menu-top',top);fdeArea.style.setProperty('--r-fde-menu-top',top);}
      }
      function closeAreaMenus(){
        fdeHoverOpen=false;secondaryHoverOpen=null;
        nav.querySelectorAll('.r-nav-area.open').forEach(function(item){item.classList.remove('open');item.querySelector('button').setAttribute('aria-expanded','false');});
      }
      function setMobileNav(open){
        nav.classList.toggle('is-open',open);
        toggle.classList.toggle('is-open',open);
        toggle.setAttribute('aria-expanded',String(open));
        toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
        body.classList.toggle('r-mobile-nav-open',open);
      }
      toggle.addEventListener('click',function(){setMobileNav(!nav.classList.contains('is-open'));});
      this.querySelector('.r-header-apply').addEventListener('click',function(){closeAreaMenus();setMobileNav(false);});
      this.querySelectorAll('.r-nav-area>button').forEach(function(button){
        button.addEventListener('click',function(){
          var menu=button.parentElement;
          var open=(menu===fdeArea&&fdeHoverOpen)||menu===secondaryHoverOpen?true:!menu.classList.contains('open');
          fdeHoverOpen=false;secondaryHoverOpen=null;
          if(open)positionFdeMenu();
          menu.parentElement.querySelectorAll('.r-nav-area.open').forEach(function(item){item.classList.remove('open');item.querySelector('button').setAttribute('aria-expanded','false');});
          menu.classList.toggle('open',open);
          button.setAttribute('aria-expanded',String(open));
          if(open&&matchMedia('(max-width:1100px)').matches){menu.querySelectorAll('.r-program-group').forEach(function(group){group.removeAttribute('open');});}
        });
      });
      fdeArea.addEventListener('mouseenter',function(){
        if(matchMedia('(max-width:1100px)').matches)return;
        closeAreaMenus();positionFdeMenu();fdeHoverOpen=true;fdeArea.classList.add('open');fdeArea.querySelector('button').setAttribute('aria-expanded','true');
      });
      fdeArea.addEventListener('mouseleave',function(){
        fdeHoverOpen=false;
        if(matchMedia('(max-width:1100px)').matches||fdeArea.contains(document.activeElement))return;
        fdeArea.classList.remove('open');fdeArea.querySelector('button').setAttribute('aria-expanded','false');
      });
      fdeArea.addEventListener('focusout',function(event){
        if(!fdeArea.contains(event.relatedTarget)){fdeHoverOpen=false;fdeArea.classList.remove('open');fdeArea.querySelector('button').setAttribute('aria-expanded','false');}
      });
      this.querySelectorAll('.r-nav-area:not(.r-fde-menu)').forEach(function(area){
        var button=area.querySelector('button');
        area.addEventListener('mouseenter',function(){
          if(matchMedia('(max-width:1100px)').matches)return;
          closeAreaMenus();positionFdeMenu();secondaryHoverOpen=area;area.classList.add('open');button.setAttribute('aria-expanded','true');
        });
        area.addEventListener('mouseleave',function(){
          secondaryHoverOpen=null;
          if(matchMedia('(max-width:1100px)').matches||area.contains(document.activeElement))return;
          area.classList.remove('open');button.setAttribute('aria-expanded','false');
        });
        area.addEventListener('focusout',function(event){
          if(!area.contains(event.relatedTarget)){secondaryHoverOpen=null;area.classList.remove('open');button.setAttribute('aria-expanded','false');}
        });
      });
      this.querySelectorAll('.r-rail-item').forEach(function(item){
        function activate(){
          var dropdown=item.closest('.r-program-dropdown');
          dropdown.querySelectorAll('.r-rail-item').forEach(function(button){
            var active=button===item;
            button.classList.toggle('is-active',active);
            button.setAttribute('aria-selected',String(active));
          });
          dropdown.querySelectorAll('.r-program-group').forEach(function(group){group.classList.toggle('is-active',group.classList.contains('r-program-'+item.dataset.group));});
        }
        item.addEventListener('mouseenter',activate);
        item.addEventListener('click',activate);
        item.addEventListener('focus',activate);
      });
      nav.addEventListener('click',function(event){if(event.target.closest('a')){closeAreaMenus();if(matchMedia('(max-width:1100px)').matches)setMobileNav(false);}});
      document.addEventListener('pointerdown',function(event){if(!header.contains(event.target)){closeAreaMenus();if(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('.r-site-header'))document.activeElement.blur();}});
      this.addEventListener('keydown',function(event){if(event.key==='Escape'){
        var openMenu=nav.querySelector('.r-nav-area.open');
        var returnFocus=nav.classList.contains('is-open')?toggle:openMenu&&openMenu.querySelector('button');
        closeAreaMenus();setMobileNav(false);if(returnFocus)returnFocus.focus();
      }});
      function updateHeaderElevation(){header.classList.toggle('is-scrolled',scrollY>8);if(nav.querySelector('.r-nav-area.open'))positionFdeMenu();}
      updateHeaderElevation();
      window.addEventListener('scroll',updateHeaderElevation,{passive:true});
      window.addEventListener('resize',function(){if(innerWidth>1100&&nav.classList.contains('is-open'))setMobileNav(false);if(nav.querySelector('.r-nav-area.open'))positionFdeMenu();});
    }
  }
  function routeKey(route){return String(route||'').replace(/^https?:\/\/[^/]+\//,'').replace(/^\//,'').replace(/\.html(?=($|[?#]))/,'').split(/[?#]/)[0].replace(/\/$/,'');}
  function currentCanonical(){var link=document.querySelector('link[rel="canonical"]');return link?link.href:'https://www.edifynuva.com/'+routeKey(location.pathname);}
  var pageLabels={'learning-experience':'Learning Experience','for-organizations':'For Organizations','fde-hub':'FDE Hub','fde-knowledge-hub':'FDE Knowledge Hub',projects:'Project Gallery',demos:'Free Demos',events:'Events and Free Classes',placement:'Placement Support',alumni:'Alumni','job-roles':'Job Role Guides','interview-guides':'Interview Guides',blog:'Journal and Blog',ebooks:'Ebooks','agentic-coe':'Agentic COE',about:'About Edify Nuva',contact:'Contact','website-facts':'Website Facts and Content Standards',privacy:'Privacy',terms:'Terms',payment:'Course Fee Payment',thankyou:'Thank You'};
  function currentTitle(){var key=routeKey(location.pathname);if(pageLabels[key])return pageLabels[key];var override=document.querySelector('[data-breadcrumb-label]');if(override)return override.getAttribute('data-breadcrumb-label');var heading=document.querySelector('h1');return heading?heading.textContent.replace(/\s+/g,' ').trim():document.title.split('|')[0].trim();}
  function programRecord(){
    var current=routeKey(location.pathname);
    for(var g=0;g<programGroups.length;g++)for(var i=0;i<programGroups[g][2].length;i++)if(routeKey(programGroups[g][2][i][2])===current)return {category:programGroups[g][1],categoryKey:programGroups[g][0],title:programGroups[g][2][i][0]};
    return null;
  }
  function specializationRecord(){
    var current=routeKey(location.pathname);
    for(var g=0;g<specializationGroups.length;g++)for(var i=0;i<specializationGroups[g][1].length;i++)if(routeKey(specializationGroups[g][1][i][1])===current)return {platform:specializationGroups[g][0],title:specializationGroups[g][1][i][0]};
    return null;
  }
  function breadcrumbItems(){
    var current=routeKey(location.pathname);
    if(!current||current==='index'||activePage==='index'||/(^|\/)index$/.test(current))return [];
    var home=['Home',url('index.html')];
    var program=programRecord();
    if(program)return [home,['Programs',url('programs.html')],[program.category,url('programs.html#'+program.categoryKey)], [program.title,currentCanonical()]];
    var specialization=specializationRecord();
    if(specialization)return [home,['Programs',url('programs.html')],[specialization.platform,url('programs.html#'+specialization.platform.toLowerCase()+'-specializations')],[specialization.title,currentCanonical()]];
    if(current==='programs')return [home,['Programs',currentCanonical()]];
    if(current==='learning-experience')return [home,['Learning Experience',currentCanonical()]];
    if(current==='for-organizations')return [home,['For Organizations',currentCanonical()]];
    if(current==='fde-hub')return [home,['FDE Hub',currentCanonical()]];
    if(current==='fde-knowledge-hub')return [home,['Resources',url('blog.html')],['FDE Knowledge Hub',currentCanonical()]];
    var detailMatch=current.match(/^resources\/(blog|ebooks|demos|events|job-roles|interview-guides)\//);
    if(detailMatch){
      var detailLabels={blog:'Journal',ebooks:'Ebooks',demos:'Free Demos',events:'Events','job-roles':'Job Roles','interview-guides':'Interview Guides'};
      var careerDetail=detailMatch[1]==='job-roles'||detailMatch[1]==='interview-guides';
      var learningDetail=detailMatch[1]==='demos'||detailMatch[1]==='events';
      var parent=(careerDetail||learningDetail)?['Learning Experience',url(detailMatch[1]+'.html')]:['Resources',url('blog.html')];
      return [home,parent,[detailLabels[detailMatch[1]],url(detailMatch[1]+'.html')],[currentTitle(),currentCanonical()]];
    }
    if(/^(what-is-a-forward-deployed|how-to-become-fde|fde-)/.test(current))return [home,['Resources',url('blog.html')],['FDE Hub',url('fde-hub.html')],[currentTitle(),currentCanonical()]];
    var pageGroups=[
      [['projects','demos','events','placement','alumni','job-roles','interview-guides'],['Learning Experience',url('learning-experience.html')]],
      [['blog','ebooks'],['Resources',url('blog.html')]],
      [['agentic-coe'],['For Organizations',url('for-organizations.html')]],
      [['about','contact','website-facts','privacy','terms'],['About',url('about.html')]],
      [['payment','thankyou'],['Support',url('contact.html')]]
    ];
    for(var p=0;p<pageGroups.length;p++)if(pageGroups[p][0].indexOf(current)>-1)return [home,pageGroups[p][1],[currentTitle(),currentCanonical()]];
    return [home,[currentTitle(),currentCanonical()]];
  }
  function updateBreadcrumbData(items){
    if(items.length<2)return;
    var canonical=currentCanonical();
    var schemaItems=items.map(function(item,index){var target=new URL(item[1]||canonical,'https://www.edifynuva.com/');target.pathname=target.pathname.replace(/\/index\.html$/,'/').replace(/\.html$/,'');return {'@type':'ListItem',position:index+1,name:item[0],item:item[0]==='Home'?'https://www.edifynuva.com/':target.href};});
    var found=false;
    function visit(value){
      if(!value||typeof value!=='object')return;
      if(value['@type']==='BreadcrumbList'){value['@id']=canonical+'#breadcrumb';value.itemListElement=schemaItems;found=true;}
      Object.keys(value).forEach(function(key){visit(value[key]);});
    }
    document.querySelectorAll('script[type="application/ld+json"]').forEach(function(script){
      try{var data=JSON.parse(script.textContent);visit(data);script.textContent=JSON.stringify(data);}catch(error){}
    });
    if(!found){var script=document.createElement('script');script.type='application/ld+json';script.dataset.deBreadcrumb='true';script.textContent=JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:schemaItems});document.head.appendChild(script);}
  }
  function installBreadcrumbs(){
    if(body.hasAttribute('data-no-breadcrumbs'))return;
    var items=breadcrumbItems();
    var main=document.querySelector('main');
    if(items.length<2)return;
    document.querySelectorAll('.r-standard-breadcrumbs,.r-crumb,.crumb,.crumbs,.f-crumb,.pm-breadcrumb,.wd-crumb,[aria-label="Breadcrumb"],[role="navigation"][aria-label="Breadcrumb"]').forEach(function(legacy){legacy.remove();});
    var nav=document.createElement('nav');nav.className='r-standard-breadcrumbs';nav.setAttribute('aria-label','Breadcrumb');
    nav.innerHTML='<div class="r-wrap">'+items.map(function(item,index){var last=index===items.length-1;return (index?'<span aria-hidden="true">/</span>':'')+(last?'<span aria-current="page">'+item[0]+'</span>':'<a href="'+item[1]+'">'+item[0]+'</a>');}).join('')+'</div>';
    if(main)main.insertBefore(nav,main.firstChild);else{var header=document.querySelector('de-resource-header,.r-site-header,header');if(header)header.insertAdjacentElement('afterend',nav);else document.body.insertBefore(nav,document.body.firstChild);}
    updateBreadcrumbData(items);
  }
  class ResourceFooter extends HTMLElement{
    connectedCallback(){
      if(!document.querySelector('link[data-de-site-footer]')){
        var footerStyles=document.createElement('link');
        footerStyles.rel='stylesheet';
        footerStyles.href=url('css/site-footer.css?v=20260927-social-links');
        footerStyles.dataset.deSiteFooter='true';
        document.head.appendChild(footerStyles);
      }
      this.innerHTML='<footer class="r-site-footer r-home-footer"><div class="r-wrap">'+
        '<div class="r-home-footer-grid">'+
          '<div class="r-footer-brand"><a class="r-footer-logo" href="'+url('index.html')+'"><img src="'+url('images/logo.webp')+'" alt="" width="140" height="128" loading="lazy" decoding="async"><span>Edify Nuva</span></a><p>AI-native, mentor-led training from Hyderabad, built around practical projects and evidence learners can explain.</p><div class="r-footer-proof" aria-label="Edify Nuva highlights"><span>Established 2016</span><span>56 programs</span><span>Hyderabad · India</span></div></div>'+
          '<nav class="r-footer-col" aria-label="Program categories"><h3>Programs</h3><a href="'+url('programs.html?category=servicenow')+'">ServiceNow</a><a href="'+url('programs.html?category=salesforce')+'">Salesforce</a><a href="'+url('programs.html?category=ai')+'">AI &amp; Data</a><a href="'+url('programs.html?category=application')+'">Application Stack</a><a href="'+url('programs.html?category=workday')+'">Workday</a><a href="'+url('programs.html?category=sap')+'">SAP</a><a class="r-footer-feature-link" href="'+url('programs.html')+'">Explore all 56 →</a></nav>'+
          '<nav class="r-footer-col" aria-label="Learning links"><h3>Learn</h3><a href="'+url('learning-experience.html')+'">Learning Experience</a><a href="'+url('projects.html')+'">Project Gallery</a><a href="'+url('demos.html')+'">Free Demos</a><a href="'+url('events.html')+'">Events</a><a href="'+url('placement.html')+'">Placement Support</a></nav>'+
          '<nav class="r-footer-col" aria-label="Resource links"><h3>Resources</h3><a href="'+url('fde-hub.html')+'">FDE Hub</a><a href="'+url('blog.html')+'">Journal</a><a href="'+url('job-roles.html')+'">Job Roles</a><a href="'+url('interview-guides.html')+'">Interview Guides</a><a href="'+url('ebooks.html')+'">Ebooks</a></nav>'+
          '<nav class="r-footer-col" aria-label="Organization and company links"><h3>Organizations &amp; Company</h3><a href="'+url('for-organizations.html')+'">For Organizations</a><a href="'+url('agentic-coe.html')+'">Agentic COE</a><a href="'+url('about.html')+'">About</a><a href="'+url('alumni.html')+'">Alumni</a><a href="'+url('contact.html')+'">Contact</a></nav>'+
        '</div>'+
        '<div class="r-footer-contact" aria-label="Contact Edify Nuva"><div><span>India desk</span><a href="tel:+919963571616">+91 99635 71616</a></div><div><span>US desk</span><a href="tel:+12563887766">+1 256 388 7766</a></div><div><span>Email</span><a href="mailto:hello@edifynuva.com">hello@edifynuva.com</a></div><div><span>Campus &amp; advisor support</span><strong>Mon–Sun · 7 AM–9 PM IST</strong></div><a class="r-footer-whatsapp" href="https://wa.me/919515175554" aria-label="Chat with Edify Nuva on WhatsApp" rel="noopener" target="_blank">WhatsApp +91 9515175554 →</a></div>'+
        '<nav class="r-footer-social" aria-label="Edify Nuva social media"><span>Follow Edify Nuva</span><a href="https://www.facebook.com/edifynuva" target="_blank" rel="noopener noreferrer" aria-label="Edify Nuva on Facebook (opens in a new tab)">Facebook</a><a href="https://www.instagram.com/edifynuva/" target="_blank" rel="noopener noreferrer" aria-label="Edify Nuva on Instagram (opens in a new tab)">Instagram</a><a href="https://www.linkedin.com/company/edifyainuva/" target="_blank" rel="noopener noreferrer" aria-label="Edify Nuva on LinkedIn (opens in a new tab)">LinkedIn</a><a href="https://www.youtube.com/@edifynuva" target="_blank" rel="noopener noreferrer" aria-label="Edify Nuva on YouTube (opens in a new tab)">YouTube</a><a href="https://x.com/edifynuva" target="_blank" rel="noopener noreferrer" aria-label="Edify Nuva on X (opens in a new tab)">X</a></nav>'+
        '<div class="r-footer-bottom"><span>© 2016–2026 Edify Nuva · Hyderabad, Telangana · India</span><nav class="r-footer-legal" aria-label="Legal links"><a href="'+url('privacy.html')+'">Privacy</a><a href="'+url('terms.html')+'">Terms</a><a href="'+url('website-facts.html')+'">Content standards</a></nav></div>'+
      '</div></footer>';
    }
  }
  if(!customElements.get('de-resource-header'))customElements.define('de-resource-header',ResourceHeader);
  if(!customElements.get('de-resource-footer'))customElements.define('de-resource-footer',ResourceFooter);
  installBreadcrumbs();
  document.addEventListener('click',function(e){
    var advisor=e.target.closest('[data-advisor]');
    if(advisor){e.preventDefault();openAdvisor();}
    var unavailable=e.target.closest('[data-coming-soon]');
    if(unavailable){e.preventDefault();unavailable.setAttribute('aria-disabled','true');unavailable.textContent='Coming soon';}
    var filter=e.target.closest('[data-filter]');
    if(filter&&filter.closest('[data-filter-group]')){var value=filter.dataset.filter;var group=filter.closest('[data-filter-group]');group.querySelectorAll('[data-filter]').forEach(function(b){b.classList.toggle('is-active',b===filter);b.setAttribute('aria-pressed',String(b===filter));});document.querySelectorAll('[data-category]').forEach(function(card){card.hidden=value!=='all'&&card.dataset.category!==value;});}
  });
})();
