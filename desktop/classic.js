const skin=el(document.head,'style')
skin.textContent=`
.gx #brand{display:contents}
.gx .classic,.gx .tab .symbol{display:none!important}
body:not(.gx){
 background:#1b1b22;color:#f5f5fa;font:14px "Segoe UI",sans-serif;
 & header{padding:5px 8px;gap:4px;background:#19191f}
 & header .icon,& nav .icon{border-radius:7px;padding:7px;color:#d4d4de}
 & header .icon svg,& nav .icon svg{width:17px;height:17px;stroke-width:1.75}
 & #strip{gap:4px}
 & .tab{height:32px;width:224px;border-radius:8px;font-size:13px;font-weight:400;padding:0 4px 0 11px;color:#c5c5ce}
 & .tab.pin{width:144px}
 & .tab:before{display:none}
 & .tab.on{background:#383841;box-shadow:0 1px 3px #0005,inset 0 0 0 1px #ffffff0a;color:white}
 & .tab .icon{padding:5px;margin:0}
 & .tab .icon svg{width:14px;height:14px}
 & .tab:not(.on):not(:hover) .icon{visibility:hidden}
 & .symbol{width:16px;height:16px;color:var(--a)}
 & nav{background:#26262e;padding:5px 9px 7px;gap:3px;border-bottom:1px solid #111117}
 & #url{margin:0 0 0 6px;padding:0 42px 0 37px;height:34px;background:#17171e;box-shadow:none;border-radius:18px;font:13px "Segoe UI";color:#ececf4}
 & #url:focus{box-shadow:0 0 0 1.5px var(--a);background:#191920}
 & #url::placeholder{color:#9999a8}
 & #addressGlyph{pointer-events:none;margin-right:-39px;margin-left:17px;position:relative;color:#aaaaba;width:16px;height:16px}
 & #url+.icon{margin-left:-37px;border-radius:50%}
 & #url+.icon.on{color:var(--a)}
 & #gxSwitch{background:transparent;font-size:12px;padding:0 9px;margin:0 0 0 5px;color:#babaca}
 & #gxSwitch:hover{background:#ff395e22;color:#ff6482}
 & main{padding:0}
 & #stage{border-radius:0;box-shadow:none}
 & footer{width:45px;padding:8px 0;gap:3px;background:#22222b;border-left:1px solid #13131b}
 & footer .icon{width:33px;height:33px;padding:6px;border-radius:8px;color:#b9b9c9}
 & footer .icon svg{width:18px;height:18px;stroke-width:1.7}
 & footer .icon.on{color:var(--a);background:var(--mix)}
 & footer .icon:hover,& .icon:hover{background:#ffffff12;color:white}
 & aside{margin:0;border-radius:0;background:#25252e;border-left:1px solid #14141a;padding:16px}
 & aside h2{font-size:18px;letter-spacing:-.3px}
 & aside h4{font-size:12px;font-weight:600;color:#b8b8cb;margin:17px 0 6px}
 & aside button:not(.icon),& aside input,& aside select{font-size:13px;border-radius:8px;padding:11px 12px;background:#31313c;margin:2px 0}
 & aside button:not(.icon):hover{background:#41414e}
 & aside button.on:not(.icon){background:var(--mix);color:var(--a)}
 & #center{width:min(600px,86%);transform:translateY(-5vh)}
 & #brand{display:flex;justify-content:center;align-items:center;gap:15px;margin-bottom:28px}
 & #logo{width:70px;height:70px;margin:0}
 & #brand strong{font:600 44px/1.1 "Segoe UI";letter-spacing:-1.9px;text-shadow:0 3px 20px #0004}
 & #search{background:#292934f7;border:1px solid #ffffff20;border-radius:15px;padding:6px 10px 6px 18px;box-shadow:0 6px 22px #09091f40;gap:5px}
 & #search:focus-within{border-color:color-mix(in srgb,var(--a) 50%,transparent)}
 & #search>svg{opacity:.68}
 & #search button{background:transparent;color:#e3e3ed}
 & #search button:hover{background:#ffffff12}
 & #q{font-size:15px}
 & #clock{top:22px;right:26px;font-size:12px;color:#ddddea}
 & #clock b{font-size:29px;font-weight:500;letter-spacing:-.8px}
 & #customize{position:absolute;bottom:18px;right:18px;border-radius:20px;padding:9px 15px;background:#171721b8;border:1px solid #ffffff21;color:#eeeef6;font-size:12px}
 & #customize:hover{background:#353544}
 & #customize svg{width:15px;height:15px}
 & #art{filter:none}
 & #art:after{content:"";position:absolute;inset:0;background:linear-gradient(#12112630,transparent 58%,#07081c4d)}
 & #shortcuts{position:absolute;top:calc(100% + 17px);width:100%;display:flex;justify-content:center;gap:8px;overflow:hidden}
 & #shortcuts button{background:#181825aa;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-radius:20px;font-size:12px;padding:8px 13px}
 & #shortcuts button:hover{background:#313143}
 &.incog #url{box-shadow:inset 0 0 0 1px #b992ff}
 &.railOff footer{display:none}
 @media(max-width:850px){& .tab{width:169px}& nav{gap:0;padding-inline:5px}& #brand strong{font-size:34px}& #logo{width:54px;height:54px}}
 @media(max-height:570px){& #center{transform:none}& #brand{margin-bottom:13px}& #clock b{font-size:20px}& #clock{top:9px;right:15px}& #customize{bottom:8px;right:8px}& footer{padding:2px 0;gap:0}& footer .icon{height:30px}}
}
`
const brand=el(center,'div');brand.id='brand';center.prepend(brand);brand.append(logo);el(brand,'strong','Клевер','classic')
const shortcuts=el(center,'div','','classic');shortcuts.id='shortcuts'
let customize=btn(home,'Настроить',()=>panel(index==4?-1:4),icons[3].querySelector('path').getAttribute('d'))
customize.className='classic';customize.id='customize';customize.append('Настроить')
const glyph=search.querySelector('svg').cloneNode(true);glyph.id='addressGlyph';glyph.classList.add('classic');glyph.querySelector('path').setAttribute('stroke','currentColor');bar.before(glyph)
const hideRail=btn(nav,'Показать или скрыть боковую панель',()=>{document.body.classList.toggle('railOff');panel(-1)},'M5 4H19Q21 4 21 6V18Q21 20 19 20H5Q3 20 3 18V6Q3 4 5 4ZM15 4V20')
hideRail.classList.add('classic')
btn(nav,'Меню Клевера',()=>panel(index===9?-1:9),'M4 6H20M4 12H20M4 18H20').classList.add('classic')
names.push('Меню Клевера')
function classicMenu(){
 for(let [label,fn,key] of [['Новая вкладка',()=>action('T'),'Ctrl+T'],['Приватная вкладка',()=>action('N'),'Ctrl+Shift+N'],['Все вкладки',()=>panel(5),''],['Закладки',()=>panel(0),'Ctrl+B'],['История',()=>panel(1),'Ctrl+H'],['Загрузки',()=>panel(2),'Ctrl+J'],['Расширения',()=>panel(7),''],['Google и пароли',()=>panel(8),''],['Инструменты',()=>panel(3),''],['Игровой режим',toggleGX,'GX'],['Настройки',()=>panel(4),'']]){
 let a=btn(side,label,()=>{panel(-1);fn()});el(a,'small',key).style.marginLeft='auto'
 }}
function refreshClassic(){
 for(let [i,a] of [...strip.children].entries()){
 let kind=tabs[i].pin?'p':tabs[i].u?'u':'n';if(a.dataset.kind===kind)continue;a.dataset.kind=kind;a.querySelector('.symbol')?.remove()
 let t=tabs[i],symbol=document.createElementNS('http://www.w3.org/2000/svg','svg')
 symbol.setAttribute('viewBox','0 0 24 24');symbol.classList.add('symbol')
 symbol.innerHTML=t.pin?'<path fill="currentColor" d="M8 3h8v3l-1 1v5l4 4H13l-1 6-1-6H5l4-4V7L8 6Z"/>':t.u?'<g fill="none" stroke="#babaca" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12H21"/></g>':'<g fill="currentColor"><circle cx="7" cy="7" r="5.6"/><circle cx="17" cy="7" r="5.6"/><circle cx="7" cy="17" r="5.6"/><circle cx="17" cy="17" r="5.6"/><circle cx="12" cy="12" r="4"/></g>'
 a.prepend(symbol)}
 let data=cur.priv?'[]':JSON.stringify(p.marks.slice(0,4))
 if(shortcuts.dataset.list===data)return
 shortcuts.dataset.list=data;shortcuts.replaceChildren()
 if(!cur.priv)for(let m of p.marks.slice(0,4))btn(shortcuts,m.title,()=>go(m.u))
}

refreshClassic()

function landscape(){
if(p.gx||p.wall!==0)return
let seed=9,rand=()=> (seed=seed*16807%2147483647)/2147483647
let svg='<svg viewBox="0 0 1500 900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#131837"/><stop offset=".48" stop-color="#53548d"/><stop offset=".74" stop-color="#f0a3a6"/><stop offset="1" stop-color="#564879"/></linearGradient><linearGradient id="lake" x2="0" y2="1"><stop stop-color="#c891aa"/><stop offset=".35" stop-color="#6e6fa6"/><stop offset="1" stop-color="#222e57"/></linearGradient><radialGradient id="aura"><stop stop-color="#fdd6cb" stop-opacity=".33"/><stop offset="1" stop-color="#fac5cd" stop-opacity="0"/></radialGradient><path id="pine" d="M0 0L-10 0 -5 -12 -9 -10 -4 -21 -7 -19 -3 -28 -5 -26 0 -44 5 -26 3 -28 7 -19 4 -21 9 -10 5 -12 10 0Z"/></defs><rect width="1500" height="900" fill="url(#dusk)"/>'
for(let n=0;n<185;n++)svg+='<circle fill="white" opacity="'+rand()*.82+'" cx="'+rand()*1500+'" cy="'+rand()*460+'" r="'+(.4+rand())+'"/>'
svg+='<circle cx="340" cy="266" r="205" fill="url(#aura)"/><circle cx="340" cy="266" r="49" fill="#ffeadf"/><path fill="#ffe5e5" opacity=".29" d="M115 286l164 -4 40 -7 120 3 81 8ZM190 300l132 -6 99 6ZM1030 329l113 -8 48 2 155 9Z"/>'
for(let i=0;i<4;i++){
 let d='M0 900 ',trees='',color=['#896f96','#605987','#383e6d','#212b50'][i]
 for(let x=0;x<=1500;x+=5){
 let y=526+46*i-Math.abs(x-760)*.19+Math.sin(x/96+i*4)*43+Math.cos(x/37+i*8)*14+rand()*6
 d+='L'+x+' '+Math.round(y)
 if(i>1)trees+='<use href="#pine" transform="translate('+x+' '+(y+6)+') scale('+(rand()*.6+.22)+')"/>'}
 svg+='<g fill="'+color+'"><path d="'+d+'L1500 900Z"/>'+trees+'</g>'}
svg+='<rect y="657" width="1500" height="243" fill="url(#lake)"/>'
for(let n=0;n<250;n++)svg+='<rect x="'+rand()*1500+'" y="'+(658+rand()*242)+'" width="'+(rand()*75+3)+'" height="1.5" opacity=".23" fill="#ffe4ea"/>'
for(let i of [0,1]){
 svg+='<g fill="#111b39" transform="'+(i?'translate(1500 0) scale(-1 1)':'translate(0 0)')+'"><path d="M0 650L510 790 640 804 440 835 790 900H0Z"/>'
 for(let x=0;x<510;x+=6)svg+='<use href="#pine" transform="translate('+x+' '+(677+x*.27)+') scale('+(rand()*((510-x)/90)+.4)+')"/>'
 svg+='</g>'}
art.innerHTML=svg+'</svg>'
}
landscape()


skin.textContent+=`
body:not(.gx) header{background:#1d1e23;padding:6px 9px 0;gap:6px}
body:not(.gx) #strip{padding:0 10px;gap:3px}
body:not(.gx) .tab{height:36px;border-radius:12px 12px 0 0;position:relative;padding-inline:12px 7px}
body:not(.gx) .tab.on{background:#303138;box-shadow:none;z-index:1}
body:not(.gx) .tab.on::before,body:not(.gx) .tab.on::after{content:"";display:block;position:absolute;bottom:0;width:10px;height:10px;border:0;border-radius:0;background:radial-gradient(circle at 0 0,transparent 9.5px,#303138 10px);left:-10px}
body:not(.gx) .tab.on::after{left:100%;transform:scaleX(-1)}
body:not(.gx) nav{background:#303138;padding-block:6px 8px}
body:not(.gx) #url{height:36px;background:#1f2026}
body:not(.gx) #url:focus{background:#191a20;box-shadow:0 0 0 2px color-mix(in srgb,var(--a) 65%,transparent)}
body:not(.gx) nav .icon,body:not(.gx) header .icon{border-radius:50%}
body:not(.gx) #search{border-radius:28px}
body:not(.gx) #search .icon{border-radius:50%}
body:not(.gx) .tab.loading .symbol{border-radius:50%;border:2px solid #ffffff25;border-top-color:var(--a);animation:orbit .8s linear infinite}
.tab.loading .symbol>*{visibility:hidden}
@keyframes orbit{to{transform:rotate(360deg)}}
@keyframes appear{from{opacity:0;transform:translateY(7px) scale(.978)}to{opacity:1;transform:none}}
@keyframes drift{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@keyframes fade{from{opacity:.42}to{opacity:1}}
@media(prefers-reduced-motion:no-preference){
body:not(.still) :is(.tab,button,select,input,#search,nav,header,footer){transition:background-color .19s,color .18s,box-shadow .24s,border-color .2s,transform .2s cubic-bezier(.2,.8,.2,1)}
body:not(.still) .tab{animation:appear .24s cubic-bezier(.16,1,.3,1)}
body:not(.still) button:active{transform:scale(.94)}
body:not(.still) #search:focus-within{transform:translateY(-2px);box-shadow:0 10px 28px #08091640}
body:not(.still) #brand,body:not(.still) #clock,body:not(.still) #find:not([hidden]){animation:drift .42s cubic-bezier(.18,.9,.28,1)}
body:not(.still) #home:not([hidden]),body:not(.still) webview:not([hidden]){animation:fade .2s ease-out}
body:not(.still) #logo{transition:transform .4s cubic-bezier(.16,1,.3,1)}
body:not(.still) #logo:hover{transform:rotate(8deg) scale(1.055)}
::view-transition-group(root){animation-duration:.36s}
}
body.still *,body.still .tab.loading .symbol{animation:none!important;transition:none!important}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`

