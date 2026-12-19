const fs=require('node:fs'),run=require('node:child_process').execFileSync
const mac=process.platform==='darwin',win=process.platform==='win32'
const output='build/Klever'
const resources=mac?output+'/Klever.app/Contents/Resources':output+'/resources'
fs.mkdirSync('dist',{recursive:true})
fs.cpSync('node_modules/electron/dist',output,{recursive:true,verbatimSymlinks:true})
if(mac)fs.renameSync(output+'/Electron.app',output+'/Klever.app')
else fs.renameSync(output+(win?'/electron.exe':'/electron'),output+(win?'/Клевер.exe':'/klever'))
fs.mkdirSync(resources+'/app',{recursive:true})
for(const file of fs.readdirSync('.')){
 if(file==='addons'||file==='package.json'||/\.(js|ico|png|html)$/.test(file))
 fs.cpSync(file,resources+'/app/'+file,{recursive:true})
}
if(mac){
 const bundle=output+'/Klever.app'
 for(const [key,val] of [['CFBundleName','Klever'],['CFBundleDisplayName','Клевер'],['CFBundleIdentifier','dev.klever.browser']])
 run('plutil',['-replace',key,'-string',val,bundle+'/Contents/Info.plist'])
 run('codesign',['--force','--deep','--sign','-',bundle])
 run('ditto',['-c','-k','--keepParent',output,'dist/Klever-macOS.zip'])
}else if(win)run('tar',['-a','-cf','dist/Klever-Windows.zip','-C','build','Klever'])
else run('tar',['-czf','dist/Klever-Linux.tar.gz','-C','build','Klever'])

