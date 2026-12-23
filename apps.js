(() => {
  "use strict";
  const A = window.ARCHIVE, P = A.profile;
  const main = document.getElementById("main");
  const posts = () => A.posts.filter(x=>!x.sample).slice().sort((a,b) => b.date.localeCompare(a.date));
  const projects = () => A.projects.filter(x=>!x.sample);
  const all = () => [...posts(), ...projects()];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const routeFor = item => "#post/" + encodeURIComponent(item.id);
  const formatDate = d => d ? new Intl.DateTimeFormat("en-GB",{day:"2-digit",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(d+"T00:00:00Z")) : "";
  const safeURL = s => {
    const value=String(s||"").trim();
    if (/^https?:\/\//i.test(value)) return value;
    if (/^(\.\/|assets\/)/.test(value) && !value.includes("..")) return value;
    return "";
  };
  const contact = () => {
    const result=[];
    if(P.instagram && safeURL(P.instagram))result.push('<a href="'+esc(P.instagram)+'" target="_blank" rel="noopener noreferrer">Instagram<span class="sr-only"> (opens in a new tab)</span></a>');
    if(P.email && /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(P.email))result.push('<a href="mailto:'+esc(P.email)+'">'+esc(P.email)+'</a>');
    return result.join("") || '<span class="small-meta">Contact details coming soon.</span>';
  };
  const entry = item => '<a class="entry" href="'+routeFor(item)+'"><div><div class="category">'+esc(item.category)+'</div><h3 lang="ko">'+esc(item.title)+'</h3><p lang="ko">'+esc(item.summary)+'</p></div>'+(item.date?'<time class="date" datetime="'+esc(item.date)+'">'+formatDate(item.date)+'</time>':'')+'</a>';
  const workCard = item => '<a class="work-card" href="'+routeFor(item)+'"><div class="kicker">'+esc(item.category)+'</div><h3>'+esc(item.title)+'</h3><p lang="ko">'+esc(item.summary)+'</p></a>';
  const empty = msg => '<p class="no-results">'+esc(msg)+'</p>';
  const head = (title,description) => '<div class="page-head"><h1>'+esc(title)+'</h1><p>'+esc(description)+'</p></div>';
  const folderLink = (route,label) => '<a href="#'+route+'" class="folder-link"><span class="folder-icon" aria-hidden="true"><span></span></span><span class="folder-name">'+esc(label)+'</span></a>';
  function home(){
    const list=posts().slice(0,5);
    const photo=safeURL(P.photo);
    const rows=list.map(x=>'<a class="recent-link" href="'+routeFor(x)+'"><time datetime="'+esc(x.date)+'">'+formatDate(x.date)+'</time><span class="recent-title" lang="ko">'+esc(x.title)+'</span><span class="recent-category">'+esc(x.category)+'</span></a>').join("");
    main.innerHTML='<div class="home"><section class="home-top"><div class="home-intro">'+(P.tagline||P.role?'<h1 lang="ko">'+esc(P.tagline||P.role)+'</h1>':'')+(P.introduction?'<p lang="ko">'+esc(P.introduction)+'</p>':'')+'<div class="home-contact">' +contact()+'</div>'+(photo?'<img class="home-photo" src="'+esc(photo)+'" alt="'+esc(P.photoAlt||"Profile image")+'">':'')+'</div><nav class="directory" aria-label="Explore the archive">'+folderLink("writing","Writing")+folderLink("work","Work")+folderLink("research","Notebook")+'</nav></section><section class="home-recent"><div class="recent-header"><h2>Recently added</h2><a class="subtle-link" href="#search">All entries</a></div><div class="recent-list">'+(rows||empty("New entries will appear here."))+'</div>'+'</section></div>';
  }
  function about(){
    const photo=safeURL(P.photo);
    main.innerHTML=head("About","")+'<div class="about-layout"><div class="bio">'+P.about.map(p=>'<p lang="ko">'+esc(p)+'</p>').join("")+'<div class="inline-links">'+contact()+'</div>'+(photo?'<img class="profile-photo" src="'+esc(photo)+'" alt="'+esc(P.photoAlt||"Portrait")+'">':'')+'</div>'+((P.education.length||P.interests.length)?'<aside class="about-side">'+(P.education.length?'<details open><summary>Education</summary><ul>'+P.education.map(x=>'<li><strong>'+esc(x.school)+'</strong><span>'+esc(x.detail)+'</span></li>').join("")+'</ul></details>':'')+(P.interests.length?'<details><summary>Interests</summary><ul>'+P.interests.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></details>':'')+'</aside>':'')+'</div>';
  }
  function archive(section){
    const research=section==="research", data=posts().filter(x=>x.section===section);
    const categories=["All",...new Set(data.map(x=>x.category))];
    main.innerHTML=head(research?"Notebook":"Writing","")+'<div class="archive-tools"><div class="filters" role="group" aria-label="Filter by category">'+categories.map((c,i)=>'<button type="button" class="filter" data-category="'+esc(c)+'" aria-pressed="'+(i===0)+'">'+esc(c)+'</button>').join("")+'</div><input class="search-input" id="archive-search" type="search" aria-label="Search this section" placeholder="Search this section…"></div><div id="archive-results" class="archive-list" aria-live="polite"></div>';
    let filter="All";
    const input=document.getElementById("archive-search"), results=document.getElementById("archive-results");
    function apply(){
      const matches=data.filter(x=>(filter==="All"||x.category===filter)&&match(x,input.value));
      results.innerHTML=matches.length?matches.map(entry).join(""):empty(input.value.trim()?"No matching entries. Try another keyword.":"No entries in this section yet.");
    }
    main.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{filter=btn.dataset.category;main.querySelectorAll(".filter").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));apply();}));
    input.addEventListener("input",apply);apply();
  }
  function match(item,q){return [item.title,item.subtitle,item.summary,item.category,item.body,...(item.tags||[])].join(" ").toLocaleLowerCase().includes(q.trim().toLocaleLowerCase());}
  function work(){
    main.innerHTML=head("Work","")+'<div class="work-list">'+(projects().length?projects().map(x=>'<a class="project-row" href="'+routeFor(x)+'"><div class="small-meta">'+esc(x.category)+'</div><div><h2>'+esc(x.title)+'</h2><p lang="ko">'+esc(x.summary)+'</p></div><div class="small-meta">'+esc(x.date?formatDate(x.date):"View project")+'</div></a>').join(""):empty("No selected work yet."))+'</div>';
  }
  // Small, escaped Markdown subset: paragraphs, headings, bullet lists, blockquotes, bold, italic and links.
  function inline(s){
    const escaped=esc(s);
    return escaped.replace(/\[([^\]]+)\]\(([^)]+)\)/g,(m,label,url)=>{
      const ok=safeURL(url.replace(/&amp;/g,"&"));return ok?'<a href="'+esc(ok)+'"'+(/^https?:/.test(ok)?' target="_blank" rel="noopener noreferrer"':'')+'>'+label+'</a>':label;
    }).replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/(^|\s)\*([^*]+)\*(?=\s|[.,!?]|$)/g,"$1<em>$2</em>");
  }
  function markdown(text){
    const lines=String(text||"").replace(/\r/g,"").split("\n");
    let out="", para=[], list=[], quote=[];
    const flush=()=>{if(para.length){out+="<p>"+inline(para.join(" "))+"</p>";para=[];}if(list.length){out+="<ul>"+list.map(s=>"<li>"+inline(s)+"</li>").join("")+"</ul>";list=[];}if(quote.length){out+="<blockquote>"+inline(quote.join(" "))+"</blockquote>";quote=[];}};
    for(const line of lines){
      const s=line.trim();
      if(!s){flush();continue;}
      const heading=s.match(/^(#{1,3})\s+(.+)$/);
      const img=s.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if(heading){flush();const n=heading[1].length===3?3:2;out+="<h"+n+">"+inline(heading[2])+"</h"+n+">";continue;}
      if(img){flush();const url=safeURL(img[2]);if(url)out+='<img src="'+esc(url)+'" alt="'+esc(img[1])+'" loading="lazy">';continue;}
      if(/^[-*]\s/.test(s)){if(para.length||quote.length)flush();list.push(s.slice(2));continue;}
      if(s.startsWith("> ")){if(para.length||list.length)flush();quote.push(s.slice(2));continue;}
      if(list.length||quote.length)flush();para.push(s);
    }
    flush();return out;
  }
  function article(item){
    if(!item){main.innerHTML=head("Not found","This entry could not be found.")+'<p><a class="underline-link" href="#home">Return home</a></p>';return;}
    const label={writing:"Writing",research:"Notebook",work:"Work"}[item.section] || "Archive";
    const cover=safeURL(item.image);
    main.innerHTML='<article class="article"><a class="back" href="#'+esc(item.section)+'">Back to '+esc(label)+'</a><header class="article-header"><div class="kicker">'+esc(item.category)+'</div><h1 lang="ko">'+esc(item.title)+'</h1>'+(item.subtitle?'<p class="article-subtitle">'+esc(item.subtitle)+'</p>':'')+'<div class="article-meta">'+(item.date?'<time datetime="'+esc(item.date)+'">'+formatDate(item.date)+'</time>':'')+'<span>'+esc(P.name)+'</span></div></header>'+(cover?'<img class="article-cover" src="'+esc(cover)+'" alt="'+esc(item.imageAlt||"")+'">':'')+'<div class="article-body" lang="ko">'+markdown(item.body)+'</div>'+(safeURL(item.url)?'<p><a class="project-link" href="'+esc(safeURL(item.url))+'" target="_blank" rel="noopener noreferrer">View full work</a></p>':'')+'<div class="tags">'+(item.tags||[]).map(t=>'<span class="tag">'+esc(t)+'</span>').join("")+'</div></article>';
  }
  function search(){
    main.innerHTML=head("Search","")+'<div class="search-page"><input type="search" id="global-search" class="search-input" placeholder="Search keywords…" aria-label="Search all entries"><p class="search-status" id="search-status" aria-live="polite"></p><div class="archive-list" id="global-results"></div></div>';
    const input=document.getElementById("global-search"), results=document.getElementById("global-results"), status=document.getElementById("search-status");
    const apply=()=>{const q=input.value.trim(), matches=all().filter(x=>match(x,q));status.textContent=q?matches.length+" result"+(matches.length===1?"":"s"): "Browse all entries";results.innerHTML=matches.length?matches.map(entry).join(""):empty("No matching entries. Try another keyword.");};
    input.addEventListener("input",apply);apply();
  }
  function render(){
    const raw=location.hash.slice(1)||"home";
    const [page,id]=raw.split("/");
    let item, active=page;
    if(page==="post"){try{item=all().find(x=>x.id===decodeURIComponent(id||""));}catch{} active=item?.section||"";article(item);}
    else if(page==="about")about();
    else if(page==="writing"||page==="research")archive(page);
    else if(page==="work")work();
    else if(page==="search")search();
    else if(page==="home"||page==="main")home();
    else {main.innerHTML=head("Not found","This page could not be found.")+'<p><a class="underline-link" href="#home">Return home</a></p>';}
    document.querySelectorAll("[data-route]").forEach(a=>{if(a.dataset.route===active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
    const titles={home:"Personal Archive",about:"About",writing:"Writing",research:"Notebook",work:"Work",search:"Search"};
    document.title=(item?.title||titles[page]||"Archive")+" — "+P.name;
    window.scrollTo(0,0);
  }
  document.querySelector(".brand").textContent=P.name;
  document.getElementById("footer-name").textContent=P.name;
  document.getElementById("footer-contact").innerHTML=contact();
  document.getElementById("copyright").textContent="© "+new Date().getFullYear()+" "+P.name;
  document.querySelector(".skip").addEventListener("click",e=>{e.preventDefault();main.focus();});
  window.addEventListener("hashchange",()=>{render();main.focus({preventScroll:true});});
  render();
})();
