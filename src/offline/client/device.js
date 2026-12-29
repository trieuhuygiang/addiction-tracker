(() => {
  'use strict';
  const app=window.journeyApp;
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
  const route=new URLSearchParams(location.search).get('page') || '/dashboard';
  const $=id=>document.getElementById(id);
  const url=path=>{
    const [page,hash]=path.split('#');
    return '/offline/'+(page==='/'||page==='/dashboard'?'':'?page='+encodeURIComponent(page))+
      (hash?'#'+encodeURIComponent(hash):'');
  };
  window.localJourney={url};
  let db;
  function open() {
    return new Promise((resolve,reject)=>{
      const r=indexedDB.open('luu-tinh-local',1);
      r.onupgradeneeded=()=>r.result.createObjectStore('diary');
      r.onsuccess=()=>resolve(r.result);
      r.onerror=()=>reject(r.error);
    });
  }
  // Serialized read/modify/write transactions keep changes made in another tab.
  function transaction(change,restore) {
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('diary',change||restore?'readwrite':'readonly');
      const store=tx.objectStore('diary');
      let result,problem;
      tx.oncomplete=()=>resolve(result);
      tx.onabort=()=>reject(problem || tx.error || Error('Không lưu được dữ liệu.'));
      const request=store.get('state');
      request.onsuccess=()=>{
        try {
          const state=restore || request.result || app.fresh();
          result=change?change(state):state;
          if(change||restore) store.put(app.validate(state),'state');
        } catch(error) { problem=error;tx.abort(); }
      };
    });
  }
  function message(e) {
    alert(e.name==='QuotaExceededError'?'Máy đã đầy. Hãy sao lưu và giải phóng dung lượng.':e.message);
  }
  // Existing interactive components consume JSON. Resolve their requests here,
  // even when connected. Never forward a journal record or an API request.
  function localAPI() {
    const network=window.fetch.bind(window);
    window.fetch=async (input,opts={})=>{
      const target=new URL(input.url || input,location.href);
      if(target.origin!==location.origin) throw Error('External request');
      if(!target.pathname.startsWith('/api/')) {
        if ((opts.method||input.method||'GET')!=='GET') throw Error('Offline');
        return network(input,opts);
      }
      try {
        const data=opts.body ? JSON.parse(opts.body) : null;
        const call=state=>app.api(state,target.pathname,data);
        const result=data?await transaction(call):call(await transaction());
        return new Response(JSON.stringify(result),{headers:{'Content-Type':'application/json'}});
      } catch(e) {
        return new Response(null,{status:e.message==='conflict'?409:e.message==='locked'?403:400});
      }
    };
  }
  function navigation(today) {
    document.addEventListener('click',e=>{
      const a=e.target.closest('a[href]');
      if (!a || !a.getAttribute('href').startsWith('/') || a.pathname.startsWith('/offline/')) return;
      a.href=url(a.getAttribute('href'));
    },true);
    document.addEventListener('submit',async e=>{
      if(e.defaultPrevented) return;
      e.preventDefault();
      const form=e.target;
      if(form.dataset.busy) return;
      const data=Object.fromEntries(new FormData(form));
      if(e.submitter?.name) data[e.submitter.name]=e.submitter.value;
      try {
        form.dataset.busy='1';
        const action=form.getAttribute('action');
        if(action==='/entries/quick') data.date=today();
        const next=await transaction(s=>app.submit(s,action,data,today()));
        if(next) location.assign(url(next));
        else location.reload();
      } catch(error) { delete form.dataset.busy;message(error); }
    });
    window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
  }
  function cacheControls(en) {
    const say=(a,b)=>en?b:a;
    const button=$('pack'),status=$('pack-status'), progress=$('pack-progress');
    let busy=false;
    function update(text,loading=false,ready=false) {
      busy=loading;
      button.disabled=loading;
      button.hidden=ready;
      progress.hidden=!loading;
      status.textContent=text;
      $('pack-note').textContent=text;
      $('pack-note').hidden=ready;
    }
    if(!('serviceWorker' in navigator) || !window.isSecureContext) {
      update(say('Cần mở bằng HTTPS hoặc localhost để tải ngoại tuyến.','Open over HTTPS or localhost to install.'));
      button.disabled=true;
      return;
    }
    const sw=navigator.serviceWorker;
    const failure=()=>update(say('Tải chưa xong. Kiểm tra mạng và dung lượng rồi thử lại.','Incomplete. Check storage and connection, then retry.'));
    const check=()=>sw.controller?.postMessage('check');
    sw.addEventListener('controllerchange',check);
    sw.addEventListener('message',({data})=>{
      if(data?.type!=='journey-pack')return;
      if(data.error) return failure();
      progress.max=data.total;
      progress.value=data.done;
      const percent=Math.floor(data.done/data.total*100);
      if(data.done===data.total&&sw.controller)
        update(say('Đã sẵn sàng ngoại tuyến','Ready offline')+' · '+data.total+'/'+data.total,false,true);
      else update(say('Đang tải','Downloading')+' · '+percent+'%',true);
    });
    button.onclick=async()=>{
      if(busy) return;
      update(say('Đang chuẩn bị…','Preparing…'),true);
      try {
        navigator.storage?.persist?.().catch(()=>{});
        if(sw.controller) sw.controller.postMessage('repair');
        else {
          const reg=await sw.register('/offline/sw.js',{scope:'/offline/'});
          const worker=reg.installing;
          worker?.addEventListener('statechange',()=>{if(worker.state==='redundant')failure();});
          if(reg.active&&!worker&&!sw.controller) location.reload();
          else check();
        }
      } catch { failure(); }
    };
    if(sw.controller) check();
    else sw.getRegistration('/offline/').then(r=>{
      if(r?.installing) update(say('Đang tải…','Downloading…'),true);
    }).catch(failure);
  }
  function controls(state) {
    const en=state.language==='en', t=(a,b)=>en?b:a;
    const dialog=document.createElement('dialog');
    dialog.id='device';
    dialog.setAttribute('aria-labelledby','device-title');
    dialog.innerHTML=`
      <button class="close" aria-label="${t('Đóng','Close')}">×</button>
      <small>LƯU TINH TÔNG</small>
      <h2 id="device-title">${t('Dữ liệu trên máy','On this device')}</h2>
      <p>${t('Nhật ký chỉ lưu trong ứng dụng này. Không đồng bộ với tài khoản web.','This journal stays on your device. No web account sync.')}</p>
      <section>
        <strong id="pack-status" role="status">${t('Chưa tải bộ ngoại tuyến','Offline pack not installed')}</strong>
        <progress hidden id="pack-progress"></progress>
        <p>${t('Thêm vào Màn hình chính, mở từ biểu tượng rồi tải qua Wi-Fi. Giữ ứng dụng mở đến khi tải xong.','Add to Home Screen, open the icon, then download over Wi-Fi. Keep the app open until ready.')}</p>
        <button id="pack" class="gold">${t('Tải bộ ngoại tuyến','Download offline pack')} · ~197 MB</button>
      </section>
      <section>
        <strong>${t('Sao lưu nhật ký','Journal backups')}</strong>
        <p>${t('Xóa dữ liệu trang hoặc gỡ ứng dụng có thể làm mất nhật ký. Tệp sao lưu chứa ghi chú riêng tư, chưa mã hóa.','Removing the app or clearing storage may erase your journal. Backup files contain unencrypted private notes.')}</p>
        <div class="actions">
          <button id="backup" class="outline">${t('Sao lưu','Export')}</button>
          <button id="restore" class="outline">${t('Khôi phục','Restore')}</button>
          <input hidden type="file" id="source" accept=".json,application/json">
        </div>
      </section>`;
    document.body.append(dialog);
    const note=document.createElement('button');
    note.id='pack-note';
    note.textContent=t('Tải bộ ngoại tuyến · ~197 MB','Download offline pack · ~197 MB');
    note.onclick=()=>dialog.showModal();
    document.querySelector('main').prepend(note);
    $('backup').onclick=async()=>{
      try {
        const data=await transaction();
        const a=document.createElement('a');
        a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
        a.download='Luu-Tinh-'+new Date().toISOString().slice(0,10)+'.json';
        document.body.append(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      } catch(error) {message(error);}
    };
    $('restore').onclick=()=>$('source').click();
    $('source').onchange=async e=>{
      const file=e.target.files[0];
      if(!file) return;
      e.target.value='';
      try {
        const data=app.validate(JSON.parse(await file.text()));
        if(!confirm(t('Thay toàn bộ dữ liệu trên máy bằng bản sao có ','Replace all local data with a backup containing ')+
          Object.keys(data.entries).length+t(' ngày ghi chép?',' journal entries?'))) return;
        await transaction(null,data);
        location.assign(url('/dashboard'));
      } catch(error) {message(error);}
    };
    cacheControls(en);
  }
  async function start() {
    db=await open();
    const state=await transaction();
    const today=()=>app.page(state,'/entries',zone)[1].today;
    const html=app.render(state,route,zone);
    const page=new DOMParser().parseFromString(html,'text/html');
    const scripts=[...page.querySelectorAll('script[src]')];
    scripts.forEach(el=>el.remove());
    for(const attr of page.documentElement.attributes)
      document.documentElement.setAttribute(attr.name,attr.value);
    document.title=page.title;
    document.head.append(...page.head.querySelectorAll('style,link[rel="stylesheet"]'));
    document.head.append(document.querySelector('link[href="./device.css"]'));
    document.body.replaceWith(page.body);
    localAPI();
    navigation(today);
    if($('menu')) controls(state);
    for(const script of scripts) {
      const el=document.createElement('script');
      el.async=false;
      for(const attr of script.attributes) el.setAttribute(attr.name,attr.value);
      document.body.append(el);
    }
    if(location.hash) $(location.hash.slice(1))?.scrollIntoView();
  }
  start().catch(error=>{
    console.error(error);
    const box=$('boot')||document.body;
    box.textContent='Không mở được dữ liệu trên máy. Hãy kiểm tra quyền lưu trữ rồi mở lại ứng dụng.';
  });
})();
