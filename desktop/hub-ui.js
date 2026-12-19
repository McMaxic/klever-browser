names.push('Расширения','Google и пароли')
icons.push(btn(rail,names[7],()=>panel(index===7?-1:7),'M4 4h5a3 3 0 1 1 6 0h5v5a3 3 0 1 0 0 6v5h-5a3 3 0 1 0-6 0H4v-5a3 3 0 1 1 0-6Z'))
icons.push(btn(rail,names[8],()=>panel(index===8?-1:8),'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0M6 18q6-7 12 0'))
rail.append(icons[4])
async function hubPanel(i,msg=''){
 let slot=el(side,'div','','hub')
 let status=el(slot,'small','Загрузка…')
 let info=await bridge.hub('list')
 if(!slot.isConnected)return
 status.textContent=info.error||msg
 if(info.error)return
 const note=s=>el(slot,'small',s),title=s=>el(slot,'h4',s)
 function item(label,k,x){
 let button=btn(slot,label,async()=>{
 button.disabled=true;status.textContent='Подождите…'
 try{
 let result=await bridge.hub(k,x)
 if(result?.marks){p.marks=Array.from(new Map([...result.marks,...p.marks].map(a=>[a.u,a])).values());save();draw()}
 if(index!=i||!slot.isConnected)return
 let message=result?.error||(result?.marks?'Объединено закладок · '+p.marks.length:k==='toggle'?'Обновите открытые страницы.':'')
 if(result?.ok){status.textContent='Открыто во внешнем браузере';return}
 slot.remove();hubPanel(i,message)
 }catch{status.textContent='Не удалось выполнить операцию.'}finally{button.disabled=false}
 })
 return button}
 if(i===7){
 title('Магазин Клевера')
 note('Локальные расширения меняют оформление обычных сайтов. Они не работают в приватных вкладках.')
 info.addons.forEach(({name,desc,on},n)=>{
 item(name+'  ·  '+(on?'Удалить':'Установить'),'toggle',n).classList.toggle('on',on);note(desc)})
 title('Каталог Google')
 item('Chrome Web Store ↗','store');note('Откроется в Chrome. Расширения из этого магазина устанавливаются в Chrome.')
 }else{
 title('Google Менеджер паролей')
 item('Управлять паролями в Chrome ↗','passwords')
 if(cur.u&&!cur.priv)item('Открыть сайт в Chrome для входа ↗','chrome',cur.u)
 note('Сохранение и автозаполнение выполняет Chrome. Клевер не читает пароли.')
 title('Закладки · Google Диск')
 note('Объединение вручную по адресу. Удалённые ссылки могут вернуться. История, пароли и cookies не передаются.')
 if(info.signed){item('Объединить закладки с Диском','sync',p.marks);item('Отключиться','logout')}
 else{
 item('Войти через Google · выбрать JSON','login')
 note('Для входа включите Google Drive API, создайте OAuth-клиент «Приложение для ПК» и выберите скачанный JSON. На всех устройствах используйте один проект. Вход действует до закрытия приложения или истечения токена.')
 item('Настроить OAuth в Google Cloud ↗','setup')
 }
 title('Через папку на компьютере')
 note('Выберите личную синхронизируемую папку. Закладки сохранятся в открытом файле klever-bookmarks-v1.json.')
 item('Объединить с файлом в папке…','folder',p.marks)
 }
}

