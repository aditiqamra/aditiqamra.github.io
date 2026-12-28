'use strict';
const $=s=>document.querySelector(s);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function url(s){if(typeof s!=='string')return '#';if(/^#(?:home|research|cv|writing|reading|elsewhere)(?:\/[a-z0-9-]+)?$/i.test(s)||/^\/media\/[a-f0-9-]+\.(?:jpg|png|webp|gif|avif)$/.test(s)||/^\/flower-\d+\.webp$/.test(s)||s==='/tissue.jpg')return s.startsWith('/')?s.slice(1):s;try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:'#'}catch{return '#'}}
let data={publications:[],entries:[],books:[],roles:[],likes:[],skills:[],topics:[],text:{},hero:{}},owner=false;
const preview=new URLSearchParams(location.search).get('preview')==='draft';
let pubFilter='all',writingFilter='all';
const label=p=>p.type==='essay'?(p.status==='draft'?'ESSAY DRAFT':'ESSAY'):(p.status==='draft'?'MUSING DRAFT':'MUSING');
const image=(src,alt,cls='')=>src&&url(src)!=='#'?'<img class="'+cls+'" src="'+E(url(src))+'" alt="'+E(alt)+'" loading="lazy">':'';
function entryCard(p){return '<a class="entry" href="#writing/'+E(p.id)+'">'+image(p.image,p.title,'entry-thumb')+'<div><span class="meta">'+label(p)+' · '+E(p.topic)+'</span><h3>'+E(p.title)+'</h3><p>'+E(p.desc)+'</p></div></a>';}
function renderPublications(filter=pubFilter){if(!$('#publications'))return;pubFilter=filter;$('#publications').innerHTML=data.publications.filter(p=>filter==='all'||p.tags.includes(filter)).map(p=>'<article class="publication"><div class="year">'+E(p.year)+'</div><div><span class="meta">'+E(p.journal)+'</span><h3>'+E(p.title)+'</h3><p>'+E(p.note)+'</p></div>'+(p.url?'<a class="text-link" target="_blank" rel="noopener" href="'+E(url(p.url))+'">Read paper</a>':'')+'</article>').join('')||'<p>No publications in this category.</p>';}
function renderEntries(filter=writingFilter){if(!$('#entries'))return;writingFilter=filter;const entries=data.entries.filter(p=>filter==='all'||p.type===filter);$('#entries').innerHTML=entries.map(entryCard).join('')||'<p class="entry-empty">No '+(filter==='all'?'posts':filter==='essay'?'essays':'musings')+' yet.</p>';}
function renderFeatured(){if(!$('#homeFeatures'))return;const featured=data.publications.filter(p=>Number(p.featureOrder)>0).sort((a,b)=>a.featureOrder-b.featureOrder);if($('.workIndex')){
 $('#homeFeatures').innerHTML=featured.map(p=>{
 const headline=E(p.featureTitle||p.title);
 const meta=E(p.featureMeta||[p.journal,p.year].filter(Boolean).join(' · '));
 const body='<span class="meta">'+meta+'</span><span class="workTitle">'+headline+'</span>';
 return p.url?'<a class="workRow" href="'+E(url(p.url))+'" target="_blank" rel="noopener" title="'+E(p.title)+'">'+body+'<span aria-hidden="true">↗</span></a>':'<div class="workRow">'+body+'</div>';
 }).join('');
 }else $('#homeFeatures').innerHTML=featured.map((p,i)=>'<article class="feature '+['feature-discovery','feature-green','feature-paper'][i%3]+'"><span class="meta">'+E(p.featureMeta||[p.journal,p.year].filter(Boolean).join(' · '))+'</span><h3>'+E(p.featureTitle||p.title)+'</h3><p>'+E(p.summary||p.note)+'</p>'+(p.url?'<a class="text-link" href="'+E(url(p.url))+'" target="_blank" rel="noopener">Read publication</a>':'')+'</article>').join('')||'<p>Selected publications will appear here.</p>';
if($('#homeWriting'))$('#homeWriting').innerHTML=data.entries.filter(p=>p.type==='essay'&&p.status==='published').slice(0,2).map(entryCard).join('')||'<p class="entry-empty">New essays will appear here.</p>';}
function roleDescription(description){const lines=String(description??'').split(/\r?\n/).filter(line=>line.trim());return lines.length&&lines.every(line=>line.startsWith('- '))?'<ul class="role-bullets">'+lines.map(line=>'<li>'+E(line.slice(2))+'</li>').join('')+'</ul>':'<p>'+E(description)+'</p>';}
function renderCV(){if(!$('#cvRoles')||!$('#cvSkills'))return; $('#cvSkills').innerHTML=data.skills.map(s=>'<li>'+E(s)+'</li>').join('');$('#cvRoles').innerHTML=['experience','education'].map(kind=>'<h2 class="'+(kind==='education'?'cv-section-title':'')+'">'+(kind==='experience'?'Experience':'Education')+'</h2>'+data.roles.filter(r=>r.kind===kind).map(r=>'<article class="role"><div class="role-date">'+E(r.dates)+'</div><h3>'+E(r.title)+'</h3><p class="organization">'+E(r.organization)+'</p>'+roleDescription(r.description)+(r.id==='techbio'?'<a class="text-link" href="https://www.linkedin.com/in/aditiq/">Connect on LinkedIn</a>':'')+'</article>').join('')).join('');}
function renderBooks(){ if(!$('#reading')||!$('#bookList'))return;const books=data.books;const shelf=$('#reading .bookshelf');shelf.hidden=books.length>0;$('#bookList').hidden=!books.length;$('#bookList').innerHTML='<div class="section-heading"><h2>My reading list</h2></div><div class="book-grid">'+books.map(b=>'<article class="book-record">'+(b.cover?image(b.cover,b.title,'book-cover'):'<div class="book-cover-placeholder" aria-hidden="true">'+E((b.title||'Book').slice(0,1))+'</div>')+'<div><span class="meta">'+E(b.status==='reading'?'Currently reading':b.status==='wishlist'?'Want to read':'Read')+(b.finished?' · '+E(b.finished):'')+'</span><h3>'+E(b.title)+'</h3><p class="book-author">'+E(b.author)+'</p><p class="book-notes">'+E(b.notes)+'</p>'+(b.url?'<a class="text-link" href="'+E(url(b.url))+'" target="_blank" rel="noopener">Book details</a>':'')+'</div></article>').join('')+'</div>';}
function renderLikes(){if(!$('#likesList'))return;$('#likesList').innerHTML=data.likes.map(l=>'<article class="like">'+image(l.image,l.title,'like-photo')+'<span class="like-label">'+E(l.category)+'</span><h2>'+E(l.title)+'</h2><p>'+E(l.description)+'</p></article>').join('')||'<p>More to come.</p>'}
function applyContent(){
 document.querySelectorAll('[data-edit]').forEach(el=>{const v=data.text[el.dataset.edit];if(typeof v==='string'&&el.textContent.trim()!==v.trim()){el.textContent=v;el.style.whiteSpace='pre-line';}});
 if($('.hero-art')){const img=$('.hero-art img');img.src=url(data.hero.src)||'/tissue.jpg';img.alt=data.hero.alt||'';$('.image-heading').textContent=data.hero.caption||'';$('.image-heading').hidden=!data.hero.caption;
 const credit=$('.image-credit');if(!data.hero.originalCredit){credit.textContent=data.hero.credit||'';}credit.hidden=!data.hero.credit;}
 if($('#homeTopics'))$('#homeTopics').innerHTML=data.topics.map(t=>{let link=url(t.url);if(link==='#writing'||link.startsWith('#writing/'))link='#research';return '<a href="'+E(link)+'">'+E(t.label)+'</a>'}).join('');
 if($('#dailyPiece')){
 const art=(data.art||[]).filter(a=>a.image||a.post);
 const box=$('#dailyPiece');
 const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Toronto'}).format(new Date());
 function show(){
 const today=day();if(box.dataset.day===today)return;box.dataset.day=today;
 if(!art.length){box.textContent='New artwork will appear here.';if(owner)box.insertAdjacentHTML('beforeend','<a class="text-link" href="/admin#art">Add artwork</a>');return;}
 const a=art[((Date.parse(today)-Date.parse('2026-12-24'))/86400000%art.length+art.length)%art.length];
 if(a){
 const code=a.post.split('/p/')[1]?.split(/[/?#]/)[0];
 box.innerHTML=(a.image?image(a.image,a.title||'Artwork by @createdbymom','dailyImage'):'<iframe loading="lazy" referrerpolicy="no-referrer" title="Artwork by createdbymom" src="https://www.instagram.com/p/'+E(code)+'/embed/"></iframe>')+(a.title?'<p>'+E(a.title)+'</p>':'');
 }
 if($('#artLink')){
 const link=$('#artLink');link.href=a?.post||'https://www.instagram.com/createdbymom/';
 const img=box.querySelector('img');if(img){const open=document.createElement('button');
 open.className='expandArt';open.setAttribute('aria-label','Enlarge '+img.alt);
 img.replaceWith(open);open.append(img);
 open.onclick=()=>{
 const d=document.createElement('dialog'),close=document.createElement('button');
 d.className='artView';d.setAttribute('aria-label',img.alt);close.textContent='Close ×';
 d.append(close,img.cloneNode());document.body.append(d);
 close.onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>{d.remove();open.focus()};d.showModal()
 }}
 }
 if(owner)box.insertAdjacentHTML('beforeend','<a class="text-link" href="/admin#art">Add artwork</a>');
 }
 show();setInterval(show,60000)
 }
 if($("#localNotes"))$("#localNotes").hidden=!data.entries.length;
 renderFeatured();renderPublications();renderEntries();renderCV();renderBooks();renderLikes();
 if($('.draft-notice'))$('.draft-notice').hidden=!owner||!data.entries.some(p=>p.status==='draft');if(owner&&$('.draft-notice'))$('.draft-notice').textContent='Draft posts are visible only to you. Published posts appear for visitors.';
 if($('#addBook'))$('#addBook').hidden=!owner;
 if($('.writing-preview'))$('.writing-preview').hidden=!data.entries.some(p=>p.type==='essay'&&p.status==='published');
 
}
function wireFilters(attr,render){document.querySelectorAll('[data-'+attr+']').forEach(b=>{b.setAttribute('aria-pressed',String(b.classList.contains('active')));b.addEventListener('click',()=>{document.querySelectorAll('[data-'+attr+']').forEach(btn=>{btn.classList.toggle('active',btn===b);btn.setAttribute('aria-pressed',String(btn===b))});render(b.dataset[attr])})})}
wireFilters('research',renderPublications);wireFilters('writing',renderEntries);
const nav=$('nav'),menu=$('.menu');menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
// Real page URLs, plus backward compatibility for previously shared fragment URLs.
function route(){
 const hash=location.hash.slice(1).split('/')[0];
 const routes={home:'/',research:'/research.html',cv:'/cv.html'};
 if(Object.prototype.hasOwnProperty.call(routes,hash)){
   const target=routes[hash];
   if(location.pathname!==target && !(target==='/'&&location.pathname==='/index.html')){location.replace(target);return;}
   history.replaceState(null,'',target+location.search);
 }
 const sections={createdbymom:'#dailyArt','art-of-the-day':'#dailyArt','beyond-work':'#beyondWork',elsewhere:'#beyondWork',reading:'#beyondWork',writing:'.home-writing'};
 if(Object.prototype.hasOwnProperty.call(sections,hash)){
   if(!$('#home')){location.replace('/#'+hash);return;}
   const target=$(sections[hash]);
   if(target)requestAnimationFrame(()=>target.scrollIntoView({block:'center'}));
 }
}
window.addEventListener('hashchange',route);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus()}});
route();
(async()=>{try{const response=await fetch('content.json',{cache:'no-cache'});if(!response.ok)throw Error('Unable to load content');const result=await response.json();data=result;owner=false;applyContent();route();}catch(e){console.warn('Could not refresh content; displaying the saved page.',e)}})();
