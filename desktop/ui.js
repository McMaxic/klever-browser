const $=id=>document.getElementById(id),bar=$('url'),f=$('find'),nav=document.querySelector('nav')
let p=Object.assign({wall:0,theme:0,engine:0,start:'',gx:false,marks:[],hist:[],files:[]},JSON.parse(localStorage.settings||'{}')),tabs=[],closed=[],cur,index=-1
const save=()=>localStorage.settings=JSON.stringify(p),colors=['71efbe','7ccaff','b19aff','ff94ce','ffa478','ffdf76','a6e677','96efff'],eng=['Google','Яндекс','DuckDuckGo','Bing'],base=['https://www.google.com/search?q=','https://yandex.ru/search/?text=','https://duckduckgo.com/?q=','https://www.bing.com/search?q=']
function el(a,t,s='',c=''){let e=document.createElement(t);e.textContent=s;e.className=c;a.append(e);return e}
function btn(a,s,fn,d){let e=el(a,'button',d?'':s,d?'icon':'');e.title=s;e.setAttribute('aria-label',s);e.onclick=ev=>{ev.stopPropagation();fn()};if(d)e.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';return e}
const cross='M5 5l14 14M19 5L5 19',star='M5 19.8V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v13.8q0 1.8-1.6.8L12 17l-5.4 3.6Q5 21.6 5 19.8Z',lens='M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',names=['Закладки','История','Загрузки','Инструменты','Настройки']
let icons=[star,'M3 10a9 9 0 1 1 1.6 7M3 5v5h5M12 7.5V12l3.5 2','M12 3v12m-4.5-4.5L12 15l4.5-4.5M3 15v2a4 4 0 0 0 4 4h10a4 4 0 0 0 4-4v-2','M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0','M10 2h4l.7 2.5 2 .9 2.4-1.2 2.3 3.7-1.8 2 .2 2.4 2 1.7-1.7 4-2.7-.4-1.8 1.5-.3 2.5h-6l-.4-2.5-1.9-1.5-2.6.4-1.8-4 2-1.7.1-2.4-1.9-2 2.4-3.7 2.4 1.2 1.8-.9ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0'].map((d,i)=>btn(rail,names[i],()=>panel(index==i?-1:i),d))
btn(document.querySelector('header'),'Новая вкладка · Ctrl+T',()=>action('T'),'M12 4v16M4 12h16')
for(let [s,k,d] of [['Назад','back','M20 12H4m7-7-7 7 7 7'],['Вперёд','forward','M4 12h16m-7-7 7 7-7 7'],['Обновить','R','M20 9a8.5 8.5 0 1 0 0 6M20 3.5V9h-5.5'],['Домой','home','M3.5 11Q3.5 9 5 8L10 4Q12 2.5 14 4L19 8Q20.5 9 20.5 11V17Q20.5 21 17 21H7Q3.5 21 3.5 17ZM10 17h4']])btn(nav,s,()=>action(k),d)
nav.append(bar)
let mark=btn(nav,'Закладка · Ctrl+D',()=>action('D'),star)
btn(f,'Предыдущее',()=>lookup(false),'M6 15l6-6 6 6');btn(f,'Следующее',()=>lookup(true),'M6 9l6 6 6-6');btn(f,'Закрыть',()=>action('Escape'),cross)
search.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24"><path d="'+lens+'" stroke="white" fill="none" stroke-width="2"/></svg>')
btn(search,'Перейти',()=>go(q.value),'M4 12h16m-7-7 7 7-7 7')
for(let e of [q,bar])e.onkeydown=x=>{if(x.key=='Enter')go(e.value)}
bar.onfocus=()=>bar.select()
function lookup(forward){if(cur.ready&&term.value)cur.v.findInPage(term.value,{forward,findNext:true})}
term.onkeydown=e=>{if(e.key=='Enter')lookup(!e.shiftKey)}
function go(x){x=x.trim();if(!x)return
if(!/^https?:\/\//i.test(x))x=/^(localhost|[^\s/]+\.[^\s/]+)([:/]|$)/i.test(x)?'https://'+x:base[p.engine]+encodeURIComponent(x)
try{x=new URL(x).href}catch{return}
bar.blur();if(cur.v)cur.v.loadURL(x).catch(()=>{});else attach(cur,x);q.value=''}
function add(u='',priv=false){let t={priv,ready:false,u:'',title:'Новая вкладка'};tabs.push(t);selectTab(t);if(u)go(u)}
function attach(t,u){
 let v=t.v=document.createElement('webview');v.partition=t.priv?privateSession:'persist:sites';v.src=t.u=u
 v.addEventListener('dom-ready',()=>{if(t.v!==v)return;t.ready=true;t.appliedMute=undefined;syncAudio();if(index==3&&cur==t)panel(3);if(t==cur)v.focus()})
 v.addEventListener('did-navigate',e=>{if(v!==t.v)return;t.u=e.url;t.title=e.url;if(t.priv){draw();return}p.hist.unshift({u:t.u,title:t.title,time:new Date().toLocaleString()});p.hist.length=Math.min(500,p.hist.length);save();draw()})
 v.addEventListener('did-navigate-in-page',e=>{if(e.isMainFrame){t.u=e.url;draw()}})
 v.addEventListener('page-title-updated',e=>{t.title=e.title;if(t.priv){draw();return}let h=p.hist.find(h=>h.u==t.u);if(h&&!t.priv){h.title=t.title;save()}draw()})
 v.addEventListener('found-in-page',e=>count.textContent=e.result.activeMatchOrdinal+' / '+e.result.matches)
 v.addEventListener('did-start-loading',()=>t.button?.classList.add('loading'))
 v.addEventListener('did-stop-loading',()=>t.button?.classList.remove('loading'))
 stage.append(v);draw()}
function selectTab(t){if(cur?.ready)cur.v.stopFindInPage('clearSelection');cur=t;if(t.sleep){t.sleep=false;attach(t,t.u)}f.hidden=true;bar.blur();draw();if(t.ready)t.v.focus();else if(!t.v)q.focus();if([3,5,6].includes(index))panel(index)}
function closeTab(t){if(!tabs.includes(t))return;t.button?.remove();if(!t.priv){closed.push(t.u);if(closed.length>40)closed.shift()};let i=tabs.indexOf(t);tabs.splice(i,1);if(t.priv&&!tabs.some(x=>x.priv))privateSession=crypto.randomUUID();t.ready=false;t.v?.remove();if(!tabs.length)add();else selectTab(t==cur?tabs[Math.min(i,tabs.length-1)]:cur)}
let savedTabs='',lastCurrent
function draw(){home.hidden=!!cur.v
 document.body.classList.toggle('incog',cur.priv)
 q.placeholder=cur.priv?'Приватный поиск · '+eng[p.engine]:'Поиск в '+eng[p.engine]
 let sessionData=JSON.stringify(tabs.filter(t=>!t.priv&&/^https?:/.test(t.u)).map(t=>[t.u,t.pin]))
 if(savedTabs!==sessionData){localStorage.lastTabs=sessionData;savedTabs=sessionData}
 syncAudio()
 let tabIndex=0;for(let t of tabs){if(t.v&&t.v.hidden!==(t!==cur))t.v.hidden=t!=cur
 let a=t.button
 if(!a){a=t.button=el(strip,'div','','tab row'+(t==cur?' on':''));a.style.cursor='pointer';a.onclick=()=>selectTab(t);a.oncontextmenu=()=>{selectTab(t);panel(3)};a.draggable=true;a.ondragstart=()=>dragged=t;a.ondragend=()=>dragged=null;a.ondragover=e=>e.preventDefault()
 a.ondrop=e=>{e.preventDefault();if(!dragged||dragged==t||!!dragged.pin!=!!t.pin)return;let n=tabs.indexOf(t);tabs.splice(tabs.indexOf(dragged),1);tabs.splice(n,0,dragged);draw()}
 a.onauxclick=e=>{if(e.button==1)closeTab(t)}
 a.classList.toggle('pin',!!t.pin);a.classList.toggle('sleep',!!t.sleep)
 t.caption=el(a,'span');btn(a,'Закрыть',()=>closeTab(t),cross)}
 if(strip.children[tabIndex]!==a)strip.insertBefore(a,strip.children[tabIndex]||null)
 tabIndex++
 a.classList.toggle('pin',!!t.pin);a.classList.toggle('sleep',!!t.sleep);a.classList.toggle('on',t===cur)
 let label=(t.priv?'Приватно · ':'')+(t.sleep?'Сон · ':'')+t.title
 if(t.caption.textContent!==label){t.caption.textContent=label;t.caption.title=t.title}
 }
 if(cur!==lastCurrent){cur.button.scrollIntoView({inline:'nearest',block:'nearest'});lastCurrent=cur}
 if(typeof refreshClassic==='function')refreshClassic()
 if(document.activeElement!=bar)bar.value=cur.u
 mark.classList.toggle('on',p.marks.some(m=>m.u==cur.u))}
function action(k,x){let v=cur.ready&&cur.v
 if(/^Digit[1-9]$/.test(k)){selectTab(tabs[k=='Digit9'?tabs.length-1:Number(k[5])-1]||cur);return}switch(k){
 case 'privateLink':add(x,true);break
 case 'N':panel(-1);add('',true);break
 case 'G':toggleGX();break
 case 'A':panel(5);break
 case 'B':panel(0);break
 case 'P':if(v)bridge.printPage(v.getWebContentsId());break
 case 'F5':action('R');break
 case 'ArrowLeft':action('back');break
 case 'ArrowRight':action('forward');break
 case 'prev':case 'Tab':selectTab(tabs[(tabs.indexOf(cur)+(k=='prev'?-1:1)+tabs.length)%tabs.length]);break
 case 'T':add('',cur.priv);break
 case 'open':add(x);break
 case 'W':closeTab(cur);break
 case 'restore':if(closed.length)add(closed.pop());break
 case 'home':cur.ready=false;cur.v?.remove();Object.assign(cur,{v:null,u:'',title:'Новая вкладка'});selectTab(cur);if(p.start)go(p.start);break
 case 'L':bar.focus();bar.select();break
 case 'F':if(v){f.hidden=false;term.focus();term.select()}break
 case 'Escape':if(!f.hidden){f.hidden=true;if(v)v.stopFindInPage('clearSelection')}else if(document.body.classList.contains('full'))action('full',false);else panel(-1);break
 case 'F11':action('full',!document.body.classList.contains('full'));break
 case 'full':document.body.classList.toggle('full',x);bridge.full(x);break
 case 'D':if(cur.u){let i=p.marks.findIndex(m=>m.u==cur.u);if(i<0)p.marks.unshift({title:cur.title,u:cur.u});else p.marks.splice(i,1);save();draw();if(index==0)panel(0)}break
 case 'H':panel(1);break
 case 'J':panel(2);break
 case 'download':p.files=[x,...p.files.filter(a=>a.id!=x.id)].slice(0,200);save();if(index==2)panel(2);break
 case 'R':if(v)v.reload();break
 case 'back':if(v&&v.canGoBack())v.goBack();break
 case 'forward':if(v&&v.canGoForward())v.goForward();break
 default:if(v){v.setZoomFactor(k=='Digit0'?1:Math.max(.3,Math.min(3,v.getZoomFactor()+(k=='Equal'?.1:-.1))));if(index==3)panel(3)}
 }}
function set(k,x){
 const update=()=>{p[k]=x;save();paint();panel(index)}
 if(k==='wall'&&!document.hidden&&!home.hidden&&!p.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches){update();art.getAnimations().forEach(a=>a.cancel());art.animate([{opacity:.42,transform:'scale(1.015)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})}
 else update()
}
function panel(i){if(index!==i&&i>=0&&!p.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches)side.animate([{opacity:.15,transform:'translateX(18px)'},{opacity:1,transform:'none'}],{duration:245,easing:'cubic-bezier(.16,1,.3,1)'});index=i;side.hidden=i<0;icons.forEach((b,j)=>b.classList.toggle('on',i==j));side.replaceChildren();if(i<0)return
 let r=()=>el(side,'div','','row'),h=s=>el(side,'h4',s),b=(s,fn)=>btn(side,s,fn),a=r()
 el(a,'h2',names[i]);btn(a,'Закрыть',()=>panel(-1),cross)
 if(i===9){classicMenu();return}if(i>=7){hubPanel(i);return}if(i==5){tabPanel();return}
 if(i==6){gamePanel();return}
 if(i<3){filterBox('Поиск · '+names[i]);let list=[p.marks,p.hist,p.files][i];if(!list.length)h(['Добавьте страницу через Ctrl+D','Здесь появятся посещённые сайты','Загрузок пока нет'][i])
 for(let x of list){let row=r();row.dataset.match=JSON.stringify(x).toLowerCase()
 if(i==2){let block=el(row,'div',x.name,'grow');block.style.overflowWrap='anywhere';el(block,'br');el(block,'small',x.t)}
 else {let link=btn(row,x.title,()=>go(x.u));link.style.display='block';el(link,'br');el(link,'small',(x.time||'')+' '+x.u)}
 btn(row,'Убрать из списка',()=>{list.splice(list.indexOf(x),1);save();panel(i);draw()},cross)}}
 if(i==3){b('Все вкладки · Ctrl+Shift+A',()=>panel(5));b('Приватная вкладка · Ctrl+Shift+N',()=>{add('',true);panel(-1)})
 b('Игровой центр · GX',()=>panel(6));h('Вкладки');b(cur.pin?'Открепить':'Закрепить',pinTab);b('Дублировать вкладку',()=>add(cur.u,cur.priv));b('Восстановить закрытую',()=>action('restore'))
 let v=cur.ready&&cur.v
 if(v){h('Страница');b('Печать · Ctrl+P',()=>action('P'));b('Найти текст · Ctrl+F',()=>action('F'));b(v.isAudioMuted()?'Включить звук':'Выключить звук',()=>{cur.mute=!v.isAudioMuted();syncAudio();panel(i)})
 h('Масштаб');let z=r();['−',Math.round(v.getZoomFactor()*100)+'%','+'].forEach((s,j)=>btn(z,s,()=>action(['Minus','Digit0','Equal'][j])))}
 b('Полный экран · F11',()=>action('F11'))}
 if(i==4){b('Google и пароли',()=>panel(8));b('Магазин расширений',()=>panel(7));
 function pick(title,k,arr){h(title);let s=el(side,'select');arr.forEach(t=>el(s,'option',t));s.selectedIndex=p[k];s.onchange=()=>set(k,s.selectedIndex)}
 b('Игровой центр',()=>panel(6));h('Оформление');b('Плавные переходы · '+(p.reduce?'Выкл':'Вкл'),()=>set('reduce',!p.reduce));b('Игровой режим   ·   '+(p.gx?'Вкл':'Выкл'),()=>set('gx',!p.gx)).classList.toggle('on',p.gx)
 pick('Цвет темы','theme',['Мята','Небо','Лаванда','Роза','Персик','Мёд','Лайм','Лёд'])
 let line=r();colors.forEach((c,j)=>{let e=btn(line,'',()=>set('theme',j));e.style.cssText='padding:0;height:26px;background:#'+c+(j==p.theme?';outline:2px solid white':'')})
 pick('Обои новой вкладки','wall',['Северные вершины','Закат в дюнах','Лунная бухта','Сумеречный лес'])
 b('Восстанавливать вкладки · '+(p.resume?'Да':'Нет'),()=>set('resume',!p.resume))
 pick('Поисковая система','engine',eng);h('При запуске и по кнопке «Домой»');let s=el(side,'input');s.value=p.start;s.placeholder='Новая вкладка или адрес сайта';b('Сохранить стартовую страницу',()=>set('start',s.value.trim()))
 }}
function paint(){
 document.body.style.setProperty('--a',p.gx?neons[p.neon||0]:'#'+colors[p.theme]);document.body.classList.toggle('gx',p.gx);gxSwitch.classList.toggle('on',p.gx);syncAudio();q.placeholder='Поиск в '+eng[p.engine]
 document.body.classList.toggle('still',!!p.reduce)
 let key=p.wall+':'+p.gx
 if(art.dataset.wall===key)return
 art.dataset.wall=key
 if(!p.gx&&!p.wall&&typeof landscape==='function'){landscape();return}
 let j=p.wall,[sky,haze,light,dark,leaf]=[['091631','438b99','afffde','081c32','1ed59b'],['30183e','f38165','fff0b0','281634','ff7357'],['10103b','8267cd','f5dbff','141436','a889ff'],['071c29','42826c','e0ffab','06202a','68dd82']][j]
 logo.innerHTML='<linearGradient id="lg" x2="0.6" y2="1"><stop stop-color="#'+light+'"/><stop offset="1" stop-color="#'+leaf+'"/></linearGradient><path fill="url(#lg)" d="'+[0,1,2,3].map(()=> '').join('')+'M0 -10 C-25 -76 25 -76 0 -10Z" />'
 logo.innerHTML=logo.innerHTML.split('<path')[0]+'<g fill="url(#lg)">'+[0,90,180,270].map(n=>'<path transform="rotate('+n+')" d="M0 5 C-9 -5 -25 -21 -24 -37 C-24 -55 -8 -60 0 -49 C8 -60 24 -55 24 -37 C25 -21 9 -5 0 5Z"/>').join('')+'</g>'
 let seed=42,rand=()=> (seed=seed*16807%2147483647)/2147483647
 let s='<svg viewBox="0 0 1400 900" preserveAspectRatio="xMidYMid slice"><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#'+sky+'"/><stop offset=".72" stop-color="#'+haze+'"/><stop offset="1" stop-color="#'+dark+'"/></linearGradient><rect width="1400" height="900" fill="url(#sky)"/>'
 for(let i=0;i<190;i++)s+='<circle fill="white" opacity="'+rand()+'" cx="'+rand()*1400+'" cy="'+rand()*410+'" r="'+rand()*1.7+'"/>'
 s+='<circle cx="380" cy="298" r="77" fill="#'+light+'"/>'
 for(let l=0;l<5;l++){
 let d='M0 900 ',trees=''
 for(let x=0;x<=1420;x+=10){
 let y=480+l*88+95*Math.sin(x/210+l*1.6)+35*Math.sin(x/89+l)+(j==1?0:rand()*19)
 d+='L'+x+' '+y
 if((j==3||j==0&&l>2)&&rand()>.33){let z=rand()*.95+.2;trees+='<path transform="translate('+x+' '+(y+22)+') scale('+z+')" d="M-23 0L-10 -35H-17L-6 -68H-11L0 -112L12 -68H7L18 -35H11L23 0Z"/>'}}
 s+='<g opacity="'+(.34+.16*l)+'" fill="#'+dark+'"><path d="'+d+'L1420 900Z"/>'+trees+'</g>'}
 art.innerHTML=s+'</svg>';if(typeof landscape==='function')landscape()}
function tick(){let d=new Date();clock.innerHTML='<b>'+d.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})+'</b><br>'+d.toLocaleDateString('ru',{weekday:'long',day:'numeric',month:'long'})}
let privateSession=crypto.randomUUID(),dragged=null
const neons=['#ff395e','#00e8ff','#b98aff','#a1ff47']
const gxSwitch=btn(nav,'GX',toggleGX);gxSwitch.title='Игровой режим · Ctrl+Shift+G';gxSwitch.id='gxSwitch'
names.push('Все вкладки','Игровой центр')
icons.push(btn(rail,names[5],()=>panel(index==5?-1:5),'M8 3H5Q3 3 3 5V15M11 7H19Q21 7 21 9V19Q21 21 19 21H9Q7 21 7 19V9Q7 7 11 7Z'))
icons.push(btn(rail,names[6],()=>panel(index==6?-1:6),'M8 6H16Q20 6 21 12L22 17Q22 21 18 18L15 15H9L6 18Q2 21 2 17L3 12Q4 6 8 6ZM6 11H10M8 9V13M15 11h.5M18 10h.5'))
rail.append(icons[4])
function toggleGX(){set('gx',!p.gx);panel(p.gx?6:-1)}
function syncAudio(){for(let t of tabs)if(t.ready){let muted=!!(t.mute||p.gx&&p.quiet&&t!=cur);if(muted!==t.appliedMute){t.v.setAudioMuted(muted);t.appliedMute=muted}}}
function pinTab(){cur.pin=!cur.pin;tabs.sort((a,b)=>Number(!!b.pin)-Number(!!a.pin));draw();panel(index)}
function filterBox(label){let q=el(side,'input');q.placeholder=label;q.oninput=()=>side.querySelectorAll('[data-match]').forEach(x=>x.hidden=!x.dataset.match.includes(q.value.toLowerCase()));q.focus()}
function tabPanel(){
 filterBox('Название или адрес')
 btn(side,cur.pin?'Открепить вкладку':'Закрепить вкладку',pinTab)
 btn(side,'Приватная вкладка',()=>{add('',true);panel(-1)})
 el(side,'small','Приватные вкладки используют отдельные cookies в памяти и не сохраняются в истории. Закладки и скачанные файлы остаются.')
 el(side,'h4','Открыто · '+tabs.length)
 for(let t of tabs){let a=el(side,'div','','row');a.dataset.match=(t.title+' '+t.u).toLowerCase()
 btn(a,(t.pin?'Закреплено · ':'')+(t.priv?'Приватно · ':'')+t.title,()=>{selectTab(t);panel(-1)}).classList.toggle('on',t==cur)
 btn(a,'Закрыть',()=>{closeTab(t);panel(5)},cross)}
}
function gamePanel(){
 btn(side,p.gx?'Выключить GX':'Включить GX',()=>set('gx',!p.gx)).classList.toggle('on',p.gx)
 el(side,'h4','Неоновый акцент')
 let r=el(side,'div','','row')
 neons.forEach((c,j)=>{let b=btn(r,['Рубин','Лёд','Ирис','Лайм'][j],()=>set('neon',j));b.style.cssText='padding:10px 0;justify-content:center;color:'+c+';border-bottom:2px solid '+c})
 el(side,'h4','Процессы «Клевера»')
 let box=el(side,'div','','gauges')
 async function meter(){if(!box.isConnected)return;let [ram,cpu]=await bridge.metrics();box.textContent=ram+' МБ   /   CPU '+cpu+' %'}
 meter();let timer=setInterval(()=>box.isConnected?meter():clearInterval(timer),1800)
 btn(side,'Тихий фон в GX · '+(p.quiet?'Вкл':'Выкл'),()=>set('quiet',!p.quiet))
 el(side,'h4','Фоновые вкладки')
 el(side,'small','Нажмите на страницу, чтобы выгрузить её из памяти. При возврате она загрузится заново. Несохранённые данные могут пропасть.')
 let bg=tabs.filter(t=>t!==cur&&t.ready&&!t.pin)
 if(!bg.length)el(side,'h4','Нет вкладок для выгрузки')
 for(let t of bg)btn(side,t.title,()=>{if(t==cur||!t.ready||t.pin)return;t.ready=false;t.sleep=true;t.v.remove();t.v=null;draw();panel(6)})
}
tick();setTimeout(()=>{tick();setInterval(tick,60000)},60000-Date.now()%60000);paint()
let previous=p.resume&&JSON.parse(localStorage.lastTabs||'[]')
if(previous?.length){for(let [u,pin] of previous)tabs.push({u,pin,title:new URL(u).hostname,sleep:true});selectTab(tabs[0])}else add(p.start)
bridge.listen(action)







