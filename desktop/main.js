const {app,BrowserWindow,session,ipcMain,Menu}=require('electron'),fs=require('fs')
let w
app.enableSandbox()
if(process.platform==='win32') app.setAppUserModelId('Klever.Browser.Windows')
app.on('web-contents-created',(_,c)=>{
 c.on('before-input-event',(e,i)=>{
 if(!['keyDown','rawKeyDown'].includes(i.type))return
 let k=(i.code||'').replace('Key','')
 if(!k||k=='Unidentified'){
 k=i.key||''
 if(k.length==1){let n='ЙЦУКЕНГШЩЗФЫВАПРОЛДЯЧСМИТЬ'.indexOf(k.toUpperCase());k=n>=0?'QWERTYUIOPASDFGHJKLZXCVBNM'[n]:k.toUpperCase()}
 }
 if((i.control||i.meta)&&(['Tab','P','B'].includes(k)||i.shift&&['N','A','G'].includes(k)||/^Digit[1-9]$/.test(k)) || i.alt&&['ArrowLeft','ArrowRight'].includes(k)||k=='F5'){
 e.preventDefault();w.webContents.focus();w.webContents.send('action',k=='Tab'&&i.shift?'prev':k);return
 }
 if(k=='F11'||k=='Escape'||(i.control||i.meta)&&['T','L','W','F','H','J','D','R','Equal','Minus','Digit0'].includes(k)){
 e.preventDefault();w.webContents.focus();w.webContents.send('action',i.shift&&k=='T'?'restore':k)}
 })
 c.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url))w.webContents.send('action',c.session===session.fromPartition('persist:sites')?'open':'privateLink',url);return {action:'deny'}})
 c.on('will-attach-webview',(e,p,a)=>{if(!/^https?:/.test(a.src))e.preventDefault();delete p.preload;p.sandbox=true;p.nodeIntegration=false;p.contextIsolation=true})
 if(c.getType()=='webview'){
 c.on('context-menu',(_,a)=>{
 let list=[]
 if(/^https?:/.test(a.linkURL))list.push({label:'Открыть в новой вкладке',click:()=>w.webContents.send('action',c.session===session.fromPartition('persist:sites')?'open':'privateLink',a.linkURL)},{label:'Копировать адрес ссылки',click:()=>require('electron').clipboard.writeText(a.linkURL)})
 if(a.isEditable)list.push({role:'cut'},{role:'paste'})
 if(a.selectionText)list.push({role:'copy'})
 if(a.mediaType=='image')list.push({label:'Копировать изображение',click:()=>c.copyImageAt(a.x,a.y)})
 list.push({role:'selectAll'},{type:'separator'},{label:'Обновить',click:()=>c.reload()},{label:'Печать…',click:()=>c.print()})
 Menu.buildFromTemplate(list).popup({window:w})
 })
 c.on('will-navigate',(e,url)=>{if(!/^https?:/.test(url))e.preventDefault()})
 c.on('enter-html-full-screen',()=>w.webContents.send('action','full',true))
 c.on('leave-html-full-screen',()=>w.webContents.send('action','full',false))
 }
})
app.whenReady().then(async()=>{
 if(process.platform!=='darwin')Menu.setApplicationMenu(null)
 w=new BrowserWindow({icon:__dirname+"/klever.png",width:1280,height:800,minWidth:660,minHeight:480,show:true,backgroundColor:'#101318',webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,webviewTag:true,preload:__dirname+'/pre.js'}})
 ipcMain.handle('metrics',e=>{
 if(e.sender!==w.webContents)return
 const a=app.getAppMetrics()
 return [Math.round(a.reduce((n,x)=>n+x.memory.workingSetSize,0)/1024),a.reduce((n,x)=>n+x.cpu.percentCPUUsage,0).toFixed(1)]
 })
 app.on('session-created',s=>s.setPermissionRequestHandler((c,p,cb)=>cb(p=='fullscreen')))
 let s=session.fromPartition('persist:sites')
 s.setPermissionRequestHandler((c,p,cb)=>cb(p=='fullscreen'))
 s.on('will-download',(_,item)=>{
 let id=Date.now(),name=item.getFilename()
 let send=t=>{if(!w.isDestroyed())w.webContents.send('action','download',{id,name,t})}
 send('Загрузка…');item.once('done',(_,state)=>send(state=='completed'?item.getSavePath():'Отменено или ошибка'))
 })
 ipcMain.on('full',(e,b)=>{if(e.sender==w.webContents)w.setFullScreen(b)})
 await require('./hub')(w,s)

 ipcMain.on('printPage',(e,id)=>{
 if(e.sender!==w.webContents)return
 const page=require('electron').webContents.fromId(id)
 if(page?.hostWebContents===w.webContents)page.print()
 })
 w.loadFile(__dirname+'/index.html')
})
app.on('window-all-closed',()=>app.quit())





