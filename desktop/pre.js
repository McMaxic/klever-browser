const {contextBridge,ipcRenderer}=require('electron');contextBridge.exposeInMainWorld('bridge',{printPage:id=>ipcRenderer.send('printPage',id),hub:(k,x)=>ipcRenderer.invoke("hub",k,x),metrics:()=>ipcRenderer.invoke("metrics"),listen:f=>ipcRenderer.on('action',(_, ...a)=>f(...a)),full:b=>ipcRenderer.send('full',b)})



