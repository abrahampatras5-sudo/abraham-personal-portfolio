document.querySelector('#login').addEventListener('submit',async e=>{
 e.preventDefault();const f=new FormData(e.currentTarget),s=document.querySelector('#login-status'),b=e.currentTarget.querySelector('button');
 b.disabled=true;s.classList.remove('hidden');s.textContent='Signing in…';
 try{const r=await fetch('/.netlify/functions/admin-login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:f.get('username'),password:f.get('password')})});const j=await r.json();if(!r.ok)throw new Error(j.error||'Login failed');sessionStorage.setItem('admin_session',JSON.stringify(j.session));location.href='dashboard.html';}
 catch(err){s.textContent=err.message;b.disabled=false;}
});
