/* enhance.js — runs after main.js */
(function(){
  const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>[...r.querySelectorAll(q)];
  const en=()=>document.body.classList.contains('en');

  // 1. scroll progress
  const bar=document.createElement('div');bar.id='progress';document.body.appendChild(bar);
  addEventListener('scroll',()=>{const h=document.documentElement;bar.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%'},{passive:true});

  // 2. rotating roles (typewriter)
  const meta=$('.hero-meta');
  if(meta){
    const rl=document.createElement('div');rl.className='role-line';rl.innerHTML='<span id="role"></span><i class="caret"></i>';
    meta.before(rl);
    const hg=document.createElement('div');hg.className='hero-gov';hg.innerHTML='<i></i><span lang-ja>東京都公式インターン × GMO Global EC</span><span lang-en>Tokyo Metropolitan Gov. Internship × GMO Global EC</span>';rl.before(hg);
    const roles={en:['Data Analyst','EC Marketing Engineer','Data Analyst','EC Marketing Engineer','JLPT N2 · 日本語'],ja:['データアナリスト','ECマーケティングエンジニア','データアナリスト','ECマーケティングエンジニア','JLPT N2 取得']};
    let i=0,c=0,del=false;const el=$('#role');
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){const r=()=>{el.textContent=roles[en()?'en':'ja'][0]};r();new MutationObserver(r).observe(document.body,{attributes:true,attributeFilter:['class']});}else
    (function tick(){
      const w=roles[en()?'en':'ja'][i%5];
      el.textContent=w.slice(0,c);
      if(!del&&c===w.length){del=true;return setTimeout(tick,1400)}
      if(del&&c===0){del=false;i++}
      c+=del?-1:1;setTimeout(tick,del?35:70);
    })();
    // 3. dual clock
    const row=document.createElement('div');row.className='hero-meta-item clock';row.innerHTML='<span class="dot"></span><span id="clk"></span>';
    meta.appendChild(row);
    const fmt=z=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:z}).format(new Date());
    const upd=()=>$('#clk').innerHTML='Jakarta <b>'+fmt('Asia/Jakarta')+'</b> · Tokyo <b>'+fmt('Asia/Tokyo')+'</b>';
    upd();setInterval(upd,15000);
  }

  // 4. project filter by tech tag
  const grid=$('.projects-grid');
  if(grid){
    const cards=$$('.project-card',grid);
    const all=cards.flatMap(c=>$$('.tech-tag',c).map(t=>t.textContent.trim()));
    const cnt={};all.forEach(t=>cnt[t]=(cnt[t]||0)+1);
    const tags=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]||a.localeCompare(b));
    const main=tags.filter(t=>cnt[t]>=2),rest=tags.filter(t=>cnt[t]<2).sort();
    const f=document.createElement('div');f.className='filters';
    f.innerHTML=['All',...main].map((t,k)=>`<button class="chip${k?'':' on'}" data-t="${t}">${t}</button>`).join('')
      +rest.map(t=>`<button class="chip extra" data-t="${t}">${t}</button>`).join('')
      +(rest.length?`<button class="chip more" data-more="1">+${rest.length}</button>`:'');
    grid.before(f);
    f.addEventListener('click',e=>{
      const b=e.target.closest('.chip');if(!b)return;
      if(b.dataset.more){f.classList.toggle('open');b.textContent=f.classList.contains('open')?'−':'+'+rest.length;return}
      $$('.chip',f).forEach(x=>x.classList.toggle('on',x===b));
      cards.forEach(c=>c.classList.toggle('hide',b.dataset.t!=='All'&&!$$('.tech-tag',c).some(t=>t.textContent.trim()===b.dataset.t)));
    });
    // 5. project detail modal
    const m=document.createElement('div');m.id='modal';m.innerHTML='<div class="box"><button class="x" aria-label="Close">&times;</button><div id="mbody"></div></div>';
    document.body.appendChild(m);
    const close=()=>{m.classList.remove('open');document.body.style.overflow=''};
    cards.forEach(c=>c.addEventListener('click',e=>{
      if(e.target.closest('a'))return;
      const cl=c.cloneNode(true);cl.classList.remove('reveal','reveal-left','reveal-scale');cl.classList.add('visible');
      cl.querySelectorAll('img').forEach(i=>i.parentElement.style.height='260px');
      $('#mbody').replaceChildren(cl);m.classList.add('open');document.body.style.overflow='hidden';
    }));
    m.addEventListener('click',e=>{if(e.target===m||e.target.className==='x')close()});
    addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  }

  // 6. replace emoji icons in contact links with mono labels
  const map={'💼':'in','✉':'@','📱':'tel'};
  $$('.contact-link > span:first-child').forEach(s=>{const k=s.textContent.trim();if(map[k])s.textContent=map[k]});

  // 7. contact form (opens mail client, validated)
  const links=$('.contact-links');
  if(links){
    const f=document.createElement('form');f.className='cform';f.noValidate=true;
    const L=(j,e)=>`<span lang-ja>${j}</span><span lang-en>${e}</span>`;
    f.innerHTML=`<label>${L('お名前','NAME')}<input name="n" autocomplete="name"></label>
    <label>${L('メール','EMAIL')}<input name="e" type="email" autocomplete="email"></label>
    <label>${L('メッセージ','MESSAGE')}<textarea name="m" rows="4"></textarea></label>
    <div class="err" role="alert"></div><button type="submit">${L('送信 →','SEND →')}</button>`;
    links.after(f);
    f.addEventListener('submit',e=>{
      e.preventDefault();const d=new FormData(f),err=$('.err',f);
      if(!d.get('n').trim()||!/^\S+@\S+\.\S+$/.test(d.get('e'))||d.get('m').trim().length<10){
        err.textContent=en()?'Please fill in all fields (message ≥ 10 chars).':'全ての項目を入力してください（メッセージは10文字以上）。';return}
      err.textContent='';
      location.href='mailto:rankswrench22@gmail.com?subject='+encodeURIComponent('Portfolio inquiry from '+d.get('n'))+'&body='+encodeURIComponent(d.get('m')+'\n\n— '+d.get('n')+' ('+d.get('e')+')');
    });
  }
})();

/* ===== v2: interactive skills, deep links, persisted language ===== */
(function(){
  const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>[...r.querySelectorAll(q)];
  const L=(j,e)=>`<span lang-ja>${j}</span><span lang-en>${e}</span>`;

  // A. language <-> URL (#japan / #english), persisted
  const HASH={ja:'#japan',en:'#english'};
  const fromHash=()=>location.hash==='#english'?'en':location.hash==='#japan'?'ja':null;
  const entry=location.hash; // remember section deep links such as #projects
  const q=new URLSearchParams(location.search).get('lang');
  let saved=null;try{saved=localStorage.getItem('lang')}catch(e){}
  const _set=window.setLang;
  window.setLang=function(l){
    _set(l);try{localStorage.setItem('lang',l)}catch(e){}
    history.replaceState(null,'',location.pathname+HASH[l]);
  };
  const first=fromHash()||q||saved;
  setLang(first==='en'?'en':'ja');
  addEventListener('hashchange',()=>{const l=fromHash();if(l)setLang(l)});

  // B. skills: category tabs + click a skill to see the projects that use it
  const sg=$('.skills-grid');
  if(sg){
    const groups=$$('.skill-group',sg);
    const tabs=document.createElement('div');tabs.className='filters skill-tabs';
    tabs.innerHTML=`<button class="chip on" data-g="all">${L('すべて','All')}</button>`+
      groups.map((g,i)=>`<button class="chip" data-g="${i}">${$('.skill-group-title',g).innerHTML}</button>`).join('');
    sg.before(tabs);
    const panel=document.createElement('div');panel.className='skill-panel';panel.hidden=true;
    sg.after(panel);
    tabs.addEventListener('click',e=>{
      const b=e.target.closest('.chip');if(!b)return;
      $$('.chip',tabs).forEach(x=>x.classList.toggle('on',x===b));
      groups.forEach((g,i)=>g.style.display=(b.dataset.g==='all'||+b.dataset.g===i)?'':'none');
    });
    const cards=$$('.project-card');
    const used=n=>cards.filter(c=>$$('.tech-tag',c).some(t=>t.textContent.trim().toLowerCase()===n.toLowerCase()));
    $$('.skill-tag').forEach(t=>{t.tabIndex=0;t.setAttribute('role','button');
      const go=()=>{
        const name=t.innerText.trim(),m=used(name);
        $$('.skill-tag').forEach(x=>x.classList.toggle('sel',x===t));
        panel.hidden=false;
        panel.innerHTML=`<div class="sp-h"><b>${name}</b> — ${m.length?L(m.length+' 件のプロジェクトで使用',m.length+' project'+(m.length>1?'s':'')+' using it'):L('実務経験で使用（経歴を参照）','Used in work experience — see Experience')}</div>`+
          m.map((c,i)=>`<button class="sp-link" data-i="${cards.indexOf(c)}">${$('.project-title',c).innerHTML}</button>`).join('');
      };
      t.addEventListener('click',go);t.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
    });
    panel.addEventListener('click',e=>{const b=e.target.closest('.sp-link');if(b)cards[+b.dataset.i].click()});
  }

  // C. clicking a tech tag on a project filters the project list
  $$('.tech-tag').forEach(t=>t.addEventListener('click',e=>{
    e.stopPropagation();const c=$$('.filters .chip').find(x=>x.dataset.t===t.textContent.trim());
    if(c){c.click();$('#projects').scrollIntoView({behavior:'smooth'})}
  }));

  // D. hero stat boxes jump to relevant section
  const tgt=['#certificates','#about','#certificates','#certificates'];
  $$('.stat-box').forEach((b,i)=>{b.style.cursor='pointer';b.addEventListener('click',()=>$(tgt[i]).scrollIntoView({behavior:'smooth'}))});

  // E. open section deep links with nav offset (URL hash itself stays on the language)
  const target=entry.length>1&&document.getElementById(entry.slice(1));
  if(target)setTimeout(()=>scrollTo({top:target.getBoundingClientRect().top+scrollY-$('#main-nav').offsetHeight}),400);
})();

/* ===== v3: CV guard, copy email, keyboard access ===== */
(function(){
  const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>[...r.querySelectorAll(q)];
  const L=(j,e)=>`<span lang-ja>${j}</span><span lang-en>${e}</span>`;

  // hide the CV button while the PDF is not on the server
  const cv=$('#cv-link');
  if(cv&&location.protocol.startsWith('http'))
    fetch(cv.getAttribute('href'),{method:'HEAD'}).then(r=>{if(r.status===404)cv.style.display='none'}).catch(()=>{});

  // copy email
  const links=$('.contact-links');
  if(links&&navigator.clipboard){
    const b=document.createElement('button'),idle=L('メールアドレスをコピー','Copy email address');
    b.type='button';b.className='copy-mail';b.innerHTML=idle;b.setAttribute('aria-live','polite');
    links.after(b);
    b.addEventListener('click',()=>navigator.clipboard.writeText('rankswrench22@gmail.com')
      .then(()=>b.innerHTML=L('コピーしました','Email copied'))
      .catch(()=>b.textContent='rankswrench22@gmail.com')
      .finally(()=>setTimeout(()=>b.innerHTML=idle,2500)));
  }

  // project cards open with the keyboard; focus returns after closing
  const modal=$('#modal');let last=null;
  if(!modal)return;
  modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');
  $$('.projects-grid .project-card').forEach(c=>{
    c.tabIndex=0;
    c.addEventListener('keydown',e=>{
      if(e.target!==c||(e.key!=='Enter'&&e.key!==' '))return;
      e.preventDefault();last=c;c.click();$('.x',modal).focus();
    });
  });
  new MutationObserver(()=>{if(!modal.classList.contains('open')&&last){last.focus();last=null}})
    .observe(modal,{attributes:true,attributeFilter:['class']});
})();

/* ===== v9: keep the active menu item visible on small screens ===== */
(function(){
  const nav=document.getElementById('main-nav'); if(!nav) return;
  const center=()=>{const a=nav.querySelector('a.active-nav:not([style*="none"])'); if(a&&nav.scrollWidth>nav.clientWidth) nav.scrollTo({left:a.offsetLeft-(nav.clientWidth-a.offsetWidth)/2,behavior:'smooth'})};
  new MutationObserver(center).observe(nav,{subtree:true,attributes:true,attributeFilter:['class']});
})();
