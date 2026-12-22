(() => {
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const categories=window.SL_CATEGORIES; let active=0,paused=false,autoTimer=null,cart=[];
 const hero=$('#hero'), stage=$('#heroStage'), count=$('#slideCount');
 function renderSlide(index,animate=true){
   active=(index+categories.length)%categories.length; const c=categories[active];
   hero.style.background=c.color; $('#wordOne').textContent=c.lines[0]; $('#wordTwo').textContent=c.lines[1];
   $('#heroEyebrow').textContent=c.eyebrow; $('#heroDescription').textContent=c.description;
   count.textContent=String(active+1).padStart(2,'0')+' / '+String(categories.length).padStart(2,'0');
   const imgs=c.gallery; $('#heroMain').src=imgs[0]; $('#heroMain').alt=c.name;
   $('#heroLeft').src=imgs[1]||imgs[0]; $('#heroRight').src=imgs[2]||imgs[1]||imgs[0];
   $('#heroLeft').style.display=imgs.length>1?'':'none'; $('#heroRight').style.display=imgs.length>2?'':'none';
   $$('.thumb').forEach((b,i)=>b.classList.toggle('active',i===active));
   const heading=$('#heroHeading');
   heading.classList.remove('heading-reveal');void heading.offsetWidth;heading.classList.add('heading-reveal');
   if(animate){
     stage.classList.remove('assemble','drifting');void stage.offsetWidth;
     stage.classList.add('assemble');
     clearTimeout(stage._driftTimer);
     stage._driftTimer=setTimeout(()=>{stage.classList.remove('assemble');stage.classList.add('drifting')},920);
   }
 }
 function buildThumbs(){const host=$('#thumbs');categories.forEach((c,i)=>{const b=document.createElement('button');b.className='thumb'+(!i?' active':'');b.title=c.name;b.setAttribute('aria-label','Show '+c.name);b.innerHTML=`<img src="${c.image}" alt="">`;b.addEventListener('click',()=>{renderSlide(i);restartAuto()});host.append(b)})}
 function buildCards(){const host=$('#categoryGrid');categories.forEach((c,i)=>{const card=document.createElement('article');card.className='category-card';card.style.setProperty('--card',c.color);card.innerHTML=`<span class="card-num">0${i+1} / 0${categories.length}</span><h3>${c.name.replace(' & ',' &<br>')}</h3><img src="${c.image}" alt="${c.name}" loading="lazy"><div class="card-bottom"><span>${c.items.length} ${c.items.length===1?'product':'product types'} · Price on request</span><button aria-label="Explore ${c.name}">↗</button></div>`;card.querySelector('button').textContent='+';card.querySelector('button').setAttribute('aria-label','Add '+c.items[0].name+' to kart');card.querySelector('button').addEventListener('click',()=>addItem(c,c.items[0]));card.addEventListener('click',e=>{if(e.target.closest('button'))return;renderSlide(i);window.scrollTo({top:0,behavior:'smooth'})});host.append(card)})}
 function restartAuto(){clearInterval(autoTimer);if(!paused&&!matchMedia('(prefers-reduced-motion: reduce)').matches)autoTimer=setInterval(()=>{if(!document.hidden&&!stage.matches(':hover'))renderSlide(active+1)},8500)}
 const heroHeading=$('#heroHeading');
 heroHeading.addEventListener('click',()=>{renderSlide(active+1);restartAuto()});
 heroHeading.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();renderSlide(active+1);restartAuto()}});
 $('#nextSlide').onclick=()=>{renderSlide(active+1);restartAuto()};$('#prevSlide').onclick=()=>{renderSlide(active-1);restartAuto()};
 $('#pauseAutoplay').onclick=()=>{paused=!paused;$('#pauseAutoplay').textContent=paused?'▶':'Ⅱ';restartAuto()};
 stage.addEventListener('click',()=>{
   stage.classList.remove('assemble','drifting');void stage.offsetWidth;stage.classList.add('assemble');
   clearTimeout(stage._driftTimer);
   stage._driftTimer=setTimeout(()=>{stage.classList.remove('assemble');stage.classList.add('drifting')},920);
 });
 document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;if(e.key==='ArrowRight'){renderSlide(active+1);restartAuto()}if(e.key==='ArrowLeft'){renderSlide(active-1);restartAuto()}if(e.key==='Escape'){closeCart();closeSearch()}});
 let touchX=0,touchY=0;stage.addEventListener('touchstart',e=>{touchX=e.touches[0].clientX;touchY=e.touches[0].clientY},{passive:true});stage.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;if(Math.abs(dx)>45&&Math.abs(dx)>1.65*Math.abs(dy)){renderSlide(active+(dx<0?1:-1));restartAuto()}},{passive:true});
 buildThumbs();buildCards();renderSlide(0,false);stage.classList.add('drifting');restartAuto();
 // Sticky header
 addEventListener('scroll',()=>$('.site-header').classList.toggle('scrolled',scrollY>40),{passive:true});
 // Kart: quote request only, no fabricated prices.
 const shade=$('#cartShade'),drawer=$('#cartDrawer');
 function openCart(){shade.classList.add('open');drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');document.body.style.overflow='hidden'}
 function closeCart(){shade.classList.remove('open');drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');document.body.style.overflow=''}
 $('#openCart').onclick=openCart;$('#closeCart').onclick=closeCart;shade.onclick=closeCart;
 function addItem(cat,item){let found=cart.find(x=>x.name===item.name);if(found)found.qty++;else cart.push({name:item.name,image:item.image,cat:cat.name,qty:1});updateCart();toast('Added '+item.name+' · price on request');}
 function updateCart(){let n=cart.reduce((a,x)=>a+x.qty,0);$('#cartCount').textContent=n;$('#drawerCount').textContent=n;let host=$('#cartItems');host.innerHTML='';if(!cart.length){host.innerHTML='<p class="empty-cart">Your kart is waiting for something useful.</p>';return}cart.forEach((it,i)=>{const row=document.createElement('div');row.className='cart-row';row.innerHTML=`<img src="${it.image}" alt=""><div><b>${it.name}</b><small>${it.cat} · Price on request</small><div class="qty"><button aria-label="Decrease quantity">−</button><span>${it.qty}</span><button aria-label="Increase quantity">+</button></div></div><button aria-label="Remove ${it.name}">×</button>`;const q=row.querySelectorAll('.qty button');q[0].onclick=()=>{it.qty--;if(it.qty<1)cart.splice(i,1);updateCart()};q[1].onclick=()=>{it.qty++;updateCart()};row.querySelector(':scope>button').onclick=()=>{cart.splice(i,1);updateCart()};host.append(row)})}
 // Compact mobile navigation sheet.
 const menuButton=$('.menu-open');
 const menuSheet=document.createElement('div');menuSheet.className='mobile-menu';menuSheet.innerHTML='<button class="mobile-menu-close" aria-label="Close menu">×</button><span class="eyebrow">SL PACKAGES</span><a href="#shop">Shop the collection ↗</a><a href="#story">Our story ↗</a><a href="#join">Partner with us ↗</a><a href="#visit">Find us ↗</a>';
 document.body.append(menuSheet);
 const closeMenu=()=>menuSheet.classList.remove('open');
 menuButton.onclick=()=>menuSheet.classList.toggle('open');menuSheet.querySelector('button').onclick=closeMenu;
 menuSheet.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
 // Search
 const overlay=$('#searchOverlay'),searchInput=$('#searchInput');
 function openSearch(){overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');setTimeout(()=>searchInput.focus(),40)}
 function closeSearch(){overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true')}
 $$('.search-open').forEach(b=>b.onclick=openSearch);$('.close-search').onclick=closeSearch;overlay.addEventListener('click',e=>{if(e.target===overlay)closeSearch()});
 function search(q){let host=$('#searchResults');host.innerHTML='';if(!q.trim())return;let matches=[];categories.forEach(c=>{if(c.name.toLowerCase().includes(q.toLowerCase()))matches.push({name:c.name,image:c.image,sub:'Category',cat:c,item:c.items[0]});c.items.forEach(it=>{if(it.name.toLowerCase().includes(q.toLowerCase()))matches.push({name:it.name,image:it.image,sub:c.name,cat:c,item:it})})});if(!matches.length){host.innerHTML='<p class="empty-cart">No match. Call us on 8921349696.</p>';return}matches.forEach(m=>{let el=document.createElement('div');el.className='search-result';el.innerHTML=`<img src="${m.image}" alt=""><div><b>${m.name}</b><small>${m.sub} · Price on request</small></div>`;el.onclick=()=>{closeSearch();renderSlide(m.cat.id);if(m.item)addItem(m.cat,m.item)};host.append(el)})}
 searchInput.addEventListener('input',e=>search(e.target.value));
 // Enquiry form: local demo until Apps Script URL is configured in data.js.
 const form=$('#joinForm'),status=$('#formStatus');
 const errors={name:'Please enter your name.',mobile:'Enter a valid 10-digit mobile number.',email:'Enter a valid email, like name@gmail.com.',address:'Please enter your full address.',city:'Please enter your city.',pin:'Enter a 6-digit PIN code.',consent:'Please tick the box so we can contact you.'};
 function validate(){let d=new FormData(form),v={};v.name=String(d.get('name')||'').trim().length>0;v.mobile=/^(?:\+?91[\s-]?)?[6-9]\d{9}$/.test(String(d.get('mobile')||'').replace(/[\s-]/g,''));v.email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.get('email')||''));v.address=String(d.get('address')||'').trim().length>=10;v.city=String(d.get('city')||'').trim().length>0;v.pin=/^\d{6}$/.test(String(d.get('pin')||''));v.consent=!!d.get('consent');Object.keys(v).forEach(k=>{let field=form.elements[k],err=k==='consent'?$('.consent-error'):field.parentElement.querySelector('.error');err.textContent=v[k]?'':errors[k]});return Object.values(v).every(Boolean)}
 const fieldValid = key => {
   const d = new FormData(form), value = String(d.get(key) || '');
   if(key==='name') return value.trim().length>0;
   if(key==='mobile') return /^(?:\+?91[\s-]?)?[6-9]\d{9}$/.test(value.replace(/[\s-]/g,''));
   if(key==='email') return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(value);
   if(key==='address') return value.trim().length>=10;
   if(key==='city') return value.trim().length>0;
   if(key==='pin') return /^\\d{6}$/.test(value);
   if(key==='consent') return !!d.get('consent');
   return true;
 };
 form.querySelectorAll('input,textarea,select').forEach(el=>el.addEventListener('blur',()=>{
   if(!errors[el.name])return;
   const valid=fieldValid(el.name), err=el.name==='consent'?$('.consent-error'):el.parentElement.querySelector('.error');
   err.textContent=valid?'':errors[el.name];
 }));
 form.addEventListener('submit',async e=>{
   e.preventDefault();
   if(!validate()){let bad=Object.keys(errors).find(k=>!fieldValid(k));if(bad&&bad!=='consent')form.elements[bad].focus();status.textContent='Please check the highlighted fields.';return}
   if(!window.SL_WEB_APP_URL){status.textContent='Demo mode — nothing is sent. Please call +91 89213 49696 to complete your enquiry.';toast('Demo mode: enquiry not sent.');return}
   const payload=Object.fromEntries(new FormData(form).entries());payload.consent=!!form.elements.consent.checked;
   const submit=form.querySelector('button[type=submit]');submit.disabled=true;submit.textContent='Sending…';status.textContent='Sending your details…';
   try{
     const response=await fetch(window.SL_WEB_APP_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});
     const result=await response.json();
     if(!result.ok)throw new Error(result.message||'Could not send');
     status.textContent=result.message||'Thank you! We will contact you soon.';form.reset();toast('Thank you! We will contact you soon.');
   }catch(err){status.textContent='We could not send this. Please try again or call 8921349696.';toast('Could not send. Please try again.')}
   finally{submit.disabled=false;submit.innerHTML='Send enquiry <span>↗</span>'}
 });
 function toast(t){let el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),3200)}
 updateCart();
})();
// Logo-first opening sequence, then reveal the complete storefront.
(() => {
 const intro=document.getElementById('brandIntro');
 if(!intro)return;
 const reveal=()=>{intro.classList.add('done');document.body.classList.remove('intro-pending');document.body.classList.add('site-revealed');document.body.style.overflow='';};
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){reveal();}
 else{window.setTimeout(reveal,3100);}
})();


// Soft interactive light that follows the pointer, inspired by premium product sites.
(() => {
  if (matchMedia('(hover: none), (pointer: coarse), (prefers-reduced-motion: reduce)').matches) return;
  const aura=document.createElement('div');
  const point=document.createElement('div');
  aura.className='cursor-aura'; point.className='cursor-point';
  aura.setAttribute('aria-hidden','true'); point.setAttribute('aria-hidden','true');
  document.body.append(aura,point);
  let x=innerWidth/2,y=innerHeight/2,ax=x,ay=y,raf=0;
  const draw=()=>{
    ax+=(x-ax)*.16; ay+=(y-ay)*.16;
    aura.style.transform=`translate(${ax}px,${ay}px) translate(-50%,-50%)`;
    point.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;
    raf=requestAnimationFrame(draw);
  };
  document.addEventListener('pointermove',e=>{
    x=e.clientX;y=e.clientY;document.body.classList.add('cursor-active');
    if(!raf)draw();
  },{passive:true});
  document.addEventListener('pointerover',e=>{
    if(e.target.closest('a,button,[role="button"],.category-card'))document.body.classList.add('cursor-hover');
    else document.body.classList.remove('cursor-hover');
  },{passive:true});
  document.addEventListener('pointerleave',()=>document.body.classList.remove('cursor-active'));
})();


// Lightweight heading reveal: one opacity/position transition per heading.
(() => {
  const headings = [...document.querySelectorAll('.giant-word')];
  if (!headings.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  headings.forEach(heading => heading.classList.add('heading-simple-ready'));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('heading-simple-in');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.18 });

  headings.forEach(heading => observer.observe(heading));
})();
