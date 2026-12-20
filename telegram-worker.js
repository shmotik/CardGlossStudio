// Cloudflare Worker module. Set secrets TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID.
// Set ALLOWED_ORIGIN to the exact GitHub Pages origin (https://USERNAME.github.io).
// Add a Cloudflare Workers Rate Limiting binding named ORDER_LIMITER before making public.
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const headers = {'Content-Type':'application/json','Vary':'Origin','Cache-Control':'no-store'};
    if (origin && origin === env.ALLOWED_ORIGIN) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
      headers['Access-Control-Allow-Headers'] = 'Content-Type';
    }
    const reply = (status, obj) => new Response(JSON.stringify(obj), {status, headers});
    if (request.method === 'OPTIONS') return origin === env.ALLOWED_ORIGIN ? new Response(null,{status:204,headers}) : reply(403,{ok:false,error:'Запрещённый источник'});
    if (request.method !== 'POST') return reply(405,{ok:false,error:'Метод не поддерживается'});
    if (!origin || origin !== env.ALLOWED_ORIGIN) return reply(403,{ok:false,error:'Запрещённый источник'});
    if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID || !env.ORDER_LIMITER) return reply(503,{ok:false,error:'Бот или защита от спама не настроены'});
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    try {
      const rate = await env.ORDER_LIMITER.limit({key:ip});
      if (!rate.success) return reply(429,{ok:false,error:'Слишком много заявок. Попробуйте позже.'});
      const limit = 18 * 1024 * 1024;
      if (Number(request.headers.get('Content-Length') || 0) > limit) return reply(413,{ok:false,error:'Макеты слишком большие'});
      const reader=request.body?.getReader();
      if(!reader) return reply(400,{ok:false,error:'Нет заявки'});
      let bytes=0, chunks=[], done=false;
      while(!done) {
        const part=await reader.read();done=part.done;
        if(part.value){bytes+=part.value.byteLength;if(bytes>limit){await reader.cancel();return reply(413,{ok:false,error:'Макеты слишком большие'});}chunks.push(part.value);}
      }
      const raw=new Uint8Array(bytes);let offset=0;for(const c of chunks){raw.set(c,offset);offset+=c.byteLength}
      let o;try{o=JSON.parse(new TextDecoder().decode(raw))}catch{return reply(400,{ok:false,error:'Неверный формат заявки'})}
      const str=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
      if(!o||o.schema!==1||!str(o.customer,80)||!str(o.contact,120)||!Number.isInteger(o.quantity)||o.quantity<1||o.quantity>10000||!str(o.text,3500)||!o.assets?.front?.data||!o.spec||!o.preview?.front||!o.preview?.back) return reply(400,{ok:false,error:'Неполная заявка'});
      const id=crypto.randomUUID().slice(0,8).toUpperCase();
      const f=new FormData();f.append('chat_id',env.TELEGRAM_CHAT_ID);
      const media=[];
      function add(blob,name,caption){
        const key='file'+media.length;
        f.append(key,blob,name);
        media.push({type:'document',media:'attach://'+key,...(caption?{caption}:{}),disable_content_type_detection:true})
      }
      function image(data){
        if(typeof data!=='string') throw Error('Неверный макет');
        const m=data.match(/^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
        if(!m) throw Error('Используйте PNG, JPG, WEBP или GIF');
        let decoded=atob(m[2]);if(decoded.length>12*1024*1024)throw Error('Макет слишком большой');
        let b=new Uint8Array(decoded.length);for(let i=0;i<decoded.length;i++)b[i]=decoded.charCodeAt(i);
        return new Blob([b],{type:m[1]});
      }
      try {
        const caption=('Заявка #'+id+'\n'+o.customer+' · '+o.contact+'\nКоличество: '+o.quantity+'\n'+String(o.spec.type||'')+' · '+String(o.spec.base||'')+' · '+String(o.spec.lamination||'')).slice(0,1000);
        add(new Blob(['Заявка #'+id+'\n'+o.text],{type:'text/plain;charset=utf-8'}),'order-'+id+'.txt',caption);
        for(const k of ['front','frame2','back','layer'])if(o.assets[k]?.data){
          const blob=image(o.assets[k].data);
          const ext=blob.type.split('/')[1].replace('jpeg','jpg');
          add(blob,k+'.'+ext);
        }
        add(image(o.preview.front),'preview-front.png');add(image(o.preview.back),'preview-back.png');
      }catch(e){return reply(400,{ok:false,error:e.message})}
      f.append('media',JSON.stringify(media));
      const response=await fetch('https://api.telegram.org/bot'+env.TELEGRAM_BOT_TOKEN+'/sendMediaGroup',{method:'POST',body:f});
      const result=await response.json();
      if(!response.ok||!result.ok)return reply(502,{ok:false,error:'Telegram не подтвердил доставку. Проверьте права бота и настройки чата.'});
      return reply(200,{ok:true,id});
    } catch {return reply(500,{ok:false,error:'Не удалось обработать заявку'});}
  }
};
