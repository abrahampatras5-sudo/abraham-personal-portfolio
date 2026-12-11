document.addEventListener('DOMContentLoaded',async()=>{
 const client=sb();
 if(!client){$('#config-warning')?.classList.remove('hidden');return;}
 const {data:settings}=await client.from('site_settings').select('key,value');
 const s=Object.fromEntries((settings||[]).map(x=>[x.key,x.value]));
 $$('[data-setting]').forEach(el=>{const v=s[el.dataset.setting];if(v)el.textContent=v;});
 const {data:services}=await client.from('services').select('*').eq('active',true).order('sort_order');
 if(services?.length){const box=$('#services-list');if(box)box.innerHTML=services.map(x=>`<a class="card" href="order.html?service=${encodeURIComponent(x.id)}"><div class="card-icon">${esc(x.icon||'✳')}</div><h3>${esc(x.title)}</h3><p>${esc(x.description||'')}</p><p class="tag">${esc(x.price_pkr||'Quote')} PKR · ${esc(x.price_usd||'Quote')} USD</p></a>`).join('');}
 const {data:projects}=await client.from('projects').select('*,project_images(*)').eq('published',true).order('created_at',{ascending:false});
 if(projects?.length){const box=$('#projects-list');if(box)box.innerHTML=projects.map(p=>{const im=(p.project_images||[])[0]?.image_url;return `<article class="card project">${im?`<img src="${esc(im)}" alt="${esc(p.title)}" loading="lazy">`:'<div class="project-art"></div>'}<div class="project-body"><span class="tag">${esc(p.category)}</span><h3>${esc(p.title)}</h3><p class="muted">${esc(p.description||'')}</p>${(p.project_images||[]).length>1?`<p class="notice">${p.project_images.length} images</p>`:''}</div></article>`}).join('');}
 const {data:reviews}=await client.from('reviews').select('*').eq('published',true).order('created_at',{ascending:false});
 if(reviews?.length){const box=$('#reviews-list');if(box)box.innerHTML=reviews.map(r=>`<article class="card review"><div class="stars">${'★'.repeat(Math.max(1,Math.min(5,r.rating||5)))}</div><p>“${esc(r.message)}”</p><strong>${esc(r.customer_name)}</strong></article>`).join('');}
});
