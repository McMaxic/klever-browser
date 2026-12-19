const {app,ipcMain,dialog,shell}=require('electron')
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto'),http=require('node:http')
const chrome=process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':process.platform==='linux'?'/usr/bin/google-chrome':'C:/Program Files/Google/Chrome/Application/chrome.exe'
const valid=u=>{try{let x=new URL(u);return ['http:','https:'].includes(x.protocol)&&!x.username&&!x.password}catch{return false}}
const clean=list=>list.filter(x=>x&&valid(x.u)).map(x=>({u:x.u,title:String(x.title||x.u).slice(0,512)}))
const merge=(a,b)=>Array.from(new Map([...clean(b),...clean(a)].map(x=>[x.u,x])).values())
const random=()=>crypto.randomBytes(32).toString('base64url')
async function login(w){
 const pick=await dialog.showOpenDialog(w,{title:'OAuth-клиент Google для ПК',properties:['openFile'],filters:[{name:'Google OAuth',extensions:['json']}]})
 if(pick.canceled)return
 const {client_id,client_secret}=JSON.parse(await fs.readFile(pick.filePaths[0],'utf8')).installed
 if(!/^[a-z0-9-]+\.apps\.googleusercontent\.com$/.test(client_id))throw Error()
 const state=random(),verifier=random(),server=http.createServer()
 try{
 await new Promise((ok,no)=>{server.once('error',no);server.listen(0,'127.0.0.1',ok)})
 const redirect_uri='http://127.0.0.1:'+server.address().port+'/'
 let timer
 const pending=new Promise((ok,no)=>{
 timer=setTimeout(()=>no(Error()),150000)
 server.on('request',(req,res)=>{
 const u=new URL(req.url,redirect_uri)
 if(u.pathname!=='/'||u.searchParams.get('state')!==state){res.writeHead(400);res.end();return}
 res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'});res.end('Вернитесь в Клевер.')
 const code=u.searchParams.get('code');if(code)ok(code);else no(Error())
 })
 })
 try{
 await shell.openExternal('https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id,redirect_uri,state,scope:'https://www.googleapis.com/auth/drive.appdata',response_type:'code',code_challenge_method:'S256',code_challenge:crypto.createHash('sha256').update(verifier).digest('base64url'),prompt:'select_account'}))
 const code=await pending
 const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({client_id,client_secret,code,redirect_uri,code_verifier:verifier,grant_type:'authorization_code'})})
 if(!r.ok)throw Error()
 return (await r.json()).access_token
 }finally{clearTimeout(timer)}
 }finally{server.close();server.closeAllConnections()}
}
async function cloud(token,marks){
 const request=async(url,params={})=>{
 let r=await fetch('https://www.googleapis.com/'+url,{...params,headers:{Authorization:'Bearer '+token,...params.headers},signal:AbortSignal.timeout(25000)})
 if(!r.ok)throw Error();return r.json()}
 let {files}=await request('drive/v3/files?'+new URLSearchParams({spaces:'appDataFolder',q:"name='klever-bookmarks.json' and trashed=false",fields:'files(id)'}))
 if(files.length>1)throw Error()
 let id=files[0]?.id
 let old=id?await request('drive/v3/files/'+encodeURIComponent(id)+'?alt=media'):[]
 const result=merge(marks,old)
 if(!id&&!result.length)return []
 if(id)await request('upload/drive/v3/files/'+encodeURIComponent(id)+'?uploadType=media',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(result)})
 else{
 const boundary=random()
 const body=[JSON.stringify({name:'klever-bookmarks.json',parents:['appDataFolder']}),JSON.stringify(result)].map(s=>'--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+s+'\r\n').join('')+'--'+boundary+'--'
 await request('upload/drive/v3/files?uploadType=multipart',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body})}
 return result
}
module.exports=async(w,s)=>{
 let token,loaded={},busy=false
 const db=path.join(app.getPath('userData'),'klever-addons.json')
 const addons=[['Читаемый текст','Увеличивает межстрочный интервал в статьях.'],['Спокойные страницы','Отключает анимации и плавную прокрутку.'],['Ссылки','Подчёркивает ссылки на страницах.'],['Монохром','Убирает цвет у фотографий и видео.']]
 async function enable(n){let ext=await s.extensions.loadExtension(path.join(__dirname,'addons',String(n)));loaded[n]=ext.id}
 try{for(let n of JSON.parse(await fs.readFile(db,'utf8')))if(addons[n])await enable(n)}catch{}
 ipcMain.handle('hub',async(e,k,x)=>{
 if(e.sender!==w.webContents||e.senderFrame!==w.webContents.mainFrame)return
 try{
 if(k==='chrome'||k==='passwords'||k==='store'){
 let url=k==='chrome'?x:k==='store'?'https://chromewebstore.google.com/':'https://passwords.google.com/'
 if(!valid(url))return
 await fs.access(chrome)
 require('node:child_process').spawn(chrome,[new URL(url).href],{shell:false,stdio:'ignore'}).unref()
 return {ok:true}}
 if(k==='setup'){await shell.openExternal('https://console.cloud.google.com/auth/clients');return {ok:true}}
 if(k==='toggle'&&Number.isInteger(x)&&addons[x]){
 if(loaded[x]){s.extensions.removeExtension(loaded[x]);delete loaded[x]}else await enable(x)
 await fs.writeFile(db,JSON.stringify(Object.keys(loaded).map(Number)))}
 if(k==='logout')token=undefined
 if(k==='login'||k==='sync'||k==='folder'){
 if(busy)return {error:'Дождитесь завершения операции.'}
 busy=true
 try{
 if(k==='login')token=await login(w)
 if(k==='sync'&&token)return {marks:await cloud(token,x)}
 if(k==='folder'){
 const d=await dialog.showOpenDialog(w,{title:'Выберите свою папку Google Диска',properties:['openDirectory']})
 if(!d.canceled){
 const file=path.join(d.filePaths[0],'klever-bookmarks-v1.json')
 let old=[]
 try{old=JSON.parse(await fs.readFile(file,'utf8'))}catch(err){if(err.code!=='ENOENT')throw err}
 const marks=merge(x,old),tmp=file+'.'+random()
 await fs.writeFile(tmp,JSON.stringify(marks),{flag:'wx'});await fs.rename(tmp,file);return {marks}
 }}
 }finally{busy=false}}
 return {signed:!!token,addons:addons.map(([name,desc],n)=>({name,desc,on:!!loaded[n]}))}
 }catch{return {error:'Операция не выполнена. Проверьте подключение, доступ к файлу и настройки Google Drive API.'}}
 })
}
module.exports.merge=merge


