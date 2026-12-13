(()=>{
const form=document.querySelector('.nursery-search');
if(!form)return;
const input=form.querySelector('input[type=search]'),panel=form.querySelector('#nursery-matches'),links=[...panel.querySelectorAll('a')];
const refresh=()=>{let count=0;const words=input.value.toLowerCase().trim().split(/\s+/);
for(const link of links){let matches=words.every(term=>link.dataset.terms.toLowerCase().includes(term));link.hidden=!matches||++count>5}
panel.querySelector('button').hidden=!input.value.trim();panel.hidden=false;
panel.querySelector('strong').textContent=count?'Explore the nursery':'Search the full catalogue'};
input.addEventListener('input',refresh);input.addEventListener('focus',refresh);input.addEventListener('click',refresh);
form.addEventListener('focusout',e=>{if(!form.contains(e.relatedTarget))panel.hidden=true});
document.addEventListener('pointerdown',e=>{if(!form.contains(e.target))panel.hidden=true});
form.addEventListener('keydown',e=>{const visible=links.filter(a=>!a.hidden);
if(e.key==='Escape'){e.preventDefault();input.focus();panel.hidden=true}
if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(panel.hidden)refresh();const pos=visible.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1);(visible[pos]||input).focus()}})
})();
(()=>{
const q=(sel,root=document)=>root.querySelector(sel), shelf=q('.nursery');
if(!shelf)return;
const entries=[...q('#nursery-stock').content.children],dialog=q('#nursery-dialog'),controls=q('#nursery-controls'),current=shelf.dataset.current;
const read=k=>{try{const a=JSON.parse(localStorage.getItem('bramble-'+k));return Array.isArray(a)?a:[]}catch{return []}},write=(k,a)=>{try{localStorage.setItem('bramble-'+k,JSON.stringify(a))}catch{}};
let saved=new Set(read('saved')),recent=read('recent').filter(k=>k!==current),mode;
if(current)write('recent',[current,...recent].slice(0,8));
const button=(label,cls,action)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.onclick=action;return b};
const bar=document.createElement('div');bar.className='nursery-bar';
const fav=button('','',()=>openPanel('saved')),find=button('Find my plants →','',()=>openPanel('find'));
bar.append(find,fav);if(q('#garden-plans')&&matchMedia('(min-width:750px)').matches)bar.append(button('Planting plans', '',()=>q('#garden-plans').scrollIntoView({block:'start'})));if(!q('main cart-items'))q('main').prepend(bar);else bar.hidden=true;
function sync(){
fav.textContent='♡ My garden ('+saved.size+')';
document.querySelectorAll('[data-save-plant]').forEach(b=>{const on=saved.has(b.dataset.savePlant);b.setAttribute('aria-pressed',on);b.textContent=on?'♥':'♡'})}
function heart(node,key,label){
if(!node||q('[data-save-plant]',node))return;
const b=button('♡','nursery-heart',e=>{e.preventDefault();e.stopPropagation();saved.has(key)?saved.delete(key):saved.add(key);write('saved',[...saved]);sync();if(dialog.open&&mode==='saved')render()});
b.dataset.savePlant=key;b.setAttribute('aria-label','Save '+label.trim()+' to My garden');node.append(b)}
function fill(container,items){container.replaceChildren();for(const a of items){const copy=a.cloneNode(true);container.append(copy);heart(copy,copy.dataset.key,q('strong',copy).textContent)}sync()}
const recentItems=recent.map(k=>entries.find(p=>p.dataset.key===k)).filter(Boolean).slice(0,4);
if(recentItems.length){q('#nursery-recent').hidden=false;fill(q('#nursery-recent .nursery-grid'),recentItems)}
const toggle=q('#garden-toggle'),comparison=q('#garden-comparison'),grid=q('.nursery-grid',dialog);
function compare(items){
toggle.hidden=mode!=='saved'||items.length<2;
comparison.hidden=true;grid.hidden=false;toggle.textContent='Compare saved items';
toggle.onclick=()=>{
if(comparison.hidden){
const table=document.createElement('table');
const rows=['Plant or item','Price','Position','Season or use','Best for','Care notes'];
rows.forEach((label,i)=>{
const tr=table.insertRow(),th=document.createElement('th');th.scope='row';th.textContent=label;tr.append(th);
for(const item of items){
const td=tr.insertCell(),link=q('a',item);
if(i===0){let a=link.cloneNode(true);for(const n of [...a.childNodes])if(n.nodeType===3)n.remove();td.append(a)}
else if(i===1)td.textContent=link.textContent.replace(q('strong',link).textContent,'').trim();
else if(i===5)td.textContent=q('.nursery-tip',item)?.textContent||'See product details';
else td.textContent=item.querySelectorAll('.nursery-facts span')[i-2]?.textContent||'—'
}});
comparison.replaceChildren(table);
}
grid.hidden=!grid.hidden;comparison.hidden=!grid.hidden;toggle.textContent=grid.hidden?'Back to saved items':'Compare saved items'
}
}
function render(){
const space=q('#nursery-space').value,light=q('#nursery-light').value,limit=Number(q('#nursery-budget').value);
const items=entries.filter(a=>{const k=a.dataset.key;
if(mode==='saved')return saved.has(k);
if(!/demo-/.test(k)||k.includes('planter'))return false;
return (!limit||Number(a.dataset.price)<limit)&&(light==='all'||(light==='shade')===k.includes('hydrangea'))&&(space==='all'||(space==='pots'?!/mix|dahlia/.test(k):!k.includes('strawberry')))});
q('#nursery-count').textContent=items.length?(items.length===1?'1 choice':items.length+' choices'):(mode==='saved'?'Tap the heart on a plant to save it on this device.':'No matches yet. Try a wider budget or change the light level.');
compare(items);fill(grid,items)}
function openPanel(value){mode=value;controls.hidden=mode!=='find';q('#nursery-title').textContent=mode==='find'?'Find a plant for your space':'My garden';render();dialog.showModal()}
controls.onchange=render;
function decorate(){
document.querySelectorAll('.product-card-wrapper').forEach(card=>{const link=q('.card__heading a',card);if(!link)return;const plant=entries.find(a=>link.pathname===new URL(a.dataset.location,location.href).pathname);if(plant)heart(q('.card__inner',card),plant.dataset.key,link.textContent)});
sync()}
if(current)heart(q('.bb-pdp-photo'),current,q('h1')?.textContent||'product');
decorate();
new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('.product-card-wrapper')||q('.product-card-wrapper',n)))))decorate()}).observe(q('main'),{childList:true,subtree:true});
})();
(()=>{
const footer=document.querySelector('#main-cart-footer');
if(!footer || !('IntersectionObserver' in window))return;
const full=footer.querySelector('.cart__checkout-button');
if(!full)return;
function update(){
const bar=footer.querySelector('.nursery-checkout');
if(!bar)return;
const pending=!!document.querySelector('cart-items .cart__items--disabled,cart-items .cart__items.disabled');
bar.toggleAttribute('data-visible',full.getBoundingClientRect().top>innerHeight-25&&!full.disabled&&!pending);
}
new IntersectionObserver(update,{rootMargin:'0px 0px -25px 0px'}).observe(full);
new MutationObserver(update).observe(footer,{childList:true,subtree:true});
const items=document.querySelector('cart-items');
if(items)new MutationObserver(update).observe(items,{attributes:true,attributeFilter:['class'],subtree:true});
update();
})();