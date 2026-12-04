(() => {
  'use strict';
  const norm = value => (value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('cs').trim();
  const all = (sel, root=document) => [...root.querySelectorAll(sel)];
  const message = document.querySelector('#status');
  const announce = text => { if (message) message.textContent = text; };
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (_) {}
    }
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('aria-label','Markdown ke zkopírování');
    el.style.cssText='position:fixed;top:0;left:-10000px;';
    document.body.append(el); el.focus(); el.select();
    let ok=false; try { ok=document.execCommand('copy'); } catch (_) {}
    el.remove(); return ok;
  }
  all('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    const blocks = JSON.parse(document.querySelector('#kopie').textContent);
    const key=button.dataset.copy;
    const content=blocks[key];
    if (!content) return;
    if (await copyText(content)) {
      const old=button.textContent; button.textContent='Zkopírováno'; announce('Text v Markdownu je ve schránce.');
      window.setTimeout(()=>button.textContent=old,1300);
    } else {
      const out=document.createElement('textarea'); out.value=content; out.setAttribute('aria-label','Označený Markdown ke zkopírování');out.style.cssText='width:100%;min-height:130px';
      button.closest('section,header').append(out); out.focus(); out.select(); announce('Text je označený. Stiskněte Ctrl+C nebo použijte nabídku Kopírovat.');
    }
  }));
  all('[data-mdimg]').forEach(button=>button.addEventListener('click',async()=>{
    const im=button.closest('.asset').querySelector('img');
    const url=im.getAttribute('src');
    const content='!['+im.alt.replaceAll(']','\\]')+']('+url+')';
    if(await copyText(content)){button.textContent='Zkopírováno';setTimeout(()=>button.textContent='Markdown',1500);}
    else{const t=document.createElement('textarea');t.value=content;t.setAttribute('aria-label','Markdown pro vložení obrázku');button.closest('.asset').append(t);t.focus();t.select();}
  }));
  if (location.protocol==='file:') {
    const localScript=document.createElement('script');localScript.src='assets/mistni.js';document.head.append(localScript);
    const applyLocal=()=>all('a[download]').forEach(link=>{
      const path=link.getAttribute('href'),url=window.ARDA_MISTNI && window.ARDA_MISTNI[path];
      if(!url)return;
      link.setAttribute('download',path.split('/').pop());
      link.addEventListener('click',event=>{
        event.preventDefault();
        const a=document.createElement('a');a.href=url;a.download=link.download;
        document.body.append(a);a.click();a.remove();
      });
    });
    localScript.addEventListener('load',applyLocal);
  }
  if(location.protocol==='file:')all('.local-note').forEach(el=>el.hidden=false);
  const filter=document.getElementById('filtry');
  if (filter) {
    const query=filter.elements.q,typ=filter.elements.typ,kap=filter.elements.kapitola;
    const params=new URLSearchParams(location.search);
    for (const [field,key] of [[query,'q'],[typ,'typ'],[kap,'kapitola']]) if(params.has(key))field.value=params.get(key);
    function apply(){
      let shown=0;const words=norm(query.value).split(/\s+/).filter(Boolean);
      all('.gallerysection').forEach(group=>{
        let n=0;
        all('.asset',group).forEach(card=>{
          const ok=words.every(word=>card.dataset.search.includes(word))&&(!typ.value||typ.value===card.dataset.kind)&&(!kap.value||card.dataset.chapters.split(' ').includes(kap.value));
          card.hidden=!ok;if(ok)n++;
        });
        group.hidden=n===0;shown+=n;
      });
      document.getElementById('pocet').textContent='Počet obrázků: '+shown;
      document.getElementById('nic').hidden=shown!==0;
    }
    filter.addEventListener('submit',e=>{e.preventDefault();apply();});filter.addEventListener('input',apply);filter.addEventListener('change',apply);apply();
  }
  const result=document.getElementById('vysledky');
  if(result){
    const form=document.getElementById('hledat-form'),field=form.elements.q;
    const initial=new URLSearchParams(location.search).get('q')||'';field.value=initial;
    function search(){
      const words=norm(field.value).split(/\s+/).filter(Boolean);result.replaceChildren();
      if(!words.length){announce('Zadejte název předmětu, kouzla nebo služby.');return;}
      const hits=window.ARDA_INDEX.filter(row=>words.every(w=>row.text.includes(w))).sort((a,b)=>Number(norm(b.title).includes(norm(field.value)))-Number(norm(a.title).includes(norm(field.value))));
      announce('Počet výsledků: '+hits.length);
      hits.forEach(hit=>{const link=document.createElement('a');link.className='searchresult';link.href=hit.href;
        const title=document.createElement('strong'),where=document.createElement('span');title.textContent=hit.title;where.textContent=hit.label;link.append(title,where);result.append(link);});
    }
    form.addEventListener('submit',e=>{e.preventDefault();search();});field.addEventListener('input',search);search();
  }
  const contents=document.querySelector('.contents');
  if(contents && matchMedia('(max-width:620px)').matches)contents.open=false;
})();