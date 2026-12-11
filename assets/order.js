document.addEventListener('DOMContentLoaded',async()=>{
 const c=sb(), form=$('#order-form'), sel=$('#service-select'), status=$('#order-status');
 if(!c){status.classList.remove('hidden');status.textContent='Database setup is required before orders can be submitted.';return;}
 const {data:sv,error}=await c.from('services').select('id,title,price_pkr,price_usd').eq('active',true).order('sort_order');
 const {data:waSetting}=await c.from('site_settings').select('value').eq('key','whatsapp_number').maybeSingle();if(waSetting?.value)cfg.WHATSAPP_NUMBER=waSetting.value;
 if(error){sel.innerHTML='<option>Could not load services</option>';return;}
 sel.innerHTML='<option value="">Select a service</option>'+(sv||[]).map(x=>`<option value="${x.id}">${esc(x.title)} — PKR ${esc(x.price_pkr??'Quote')} / USD ${esc(x.price_usd??'Quote')}</option>`).join('');
 const requested=new URLSearchParams(location.search).get('service');if(requested)sel.value=requested;
 form.addEventListener('submit',async e=>{
  e.preventDefault();const fd=new FormData(form),files=$('#attachments').files;
  const payload={customer_name:fd.get('customer_name').trim(),customer_phone:fd.get('customer_phone').trim(),customer_email:fd.get('customer_email')||null,service_id:fd.get('service_id'),currency:fd.get('currency'),budget:fd.get('budget')||null,details:fd.get('details').trim(),status:'New'};
  if(!payload.service_id){status.classList.remove('hidden');status.textContent='Please choose a service.';return;}
  const btn=form.querySelector('button');btn.disabled=true;btn.textContent='Submitting…';
  const {data:order,error:oe}=await c.from('orders').insert(payload).select().single();
  if(oe){status.classList.remove('hidden');status.textContent='Order could not be saved: '+oe.message;btn.disabled=false;btn.textContent='Submit Order & Continue to WhatsApp ↗';return;}
  let uploaded=[];
  if(files.length){
   for(const f of files){const safe=f.name.replace(/[^a-zA-Z0-9._-]/g,'_');const path=`${order.id}/${Date.now()}-${safe}`;
    const {error:up}=await c.storage.from('order-attachments').upload(path,f,{upsert:false});
    if(!up)uploaded.push(path);
   }
   if(uploaded.length)await c.from('order_attachments').insert(uploaded.map(path=>({order_id:order.id,storage_path:path})));
  }
  const service=sv.find(x=>x.id===payload.service_id)?.title||'Service';
  const msg=`New website order%0AOrder: ${order.id}%0AName: ${payload.customer_name}%0APhone: ${payload.customer_phone}%0AService: ${service}%0ACurrency: ${payload.currency}%0ABudget: ${payload.budget||'Not specified'}%0ADetails: ${payload.details}%0AAttachments: ${uploaded.length}`;
  status.classList.remove('hidden');status.textContent='Order saved successfully. Opening WhatsApp…';
  window.open(waUrl(msg.replaceAll('%0A','\n')),'_blank','noopener');
  form.reset();btn.disabled=false;btn.textContent='Submit Order & Continue to WhatsApp ↗';
 });
});
