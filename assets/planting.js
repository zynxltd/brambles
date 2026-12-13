if(!customElements.get('planting-plans'))customElements.define('planting-plans',class extends HTMLElement{
connectedCallback(){
if(this.ready)return;
this.ready=true;
const tabs=[...this.querySelectorAll('.plan-options button')],panels=[...this.querySelectorAll('.plan-panel')];
const fmt=new Intl.NumberFormat('en-GB',{style:'currency',currency:this.dataset.currency});
const show=i=>{panels.forEach((p,j)=>p.hidden=i!==j);tabs.forEach((t,j)=>t.setAttribute('aria-pressed',String(i===j)))};
tabs.forEach((t,i)=>t.onclick=()=>show(i));show(0);this.querySelector('.plan-options').hidden=false;
panels.forEach(panel=>{
const lines=[...panel.querySelectorAll('.plan-line')],buy=panel.querySelector('.plan-buy'),add=buy.querySelector('button'),msg=panel.querySelector('.plan-message');
function refresh(){
let total=0,items=[];
for(const row of lines){
const option=row.querySelector('option:checked');if(!option)continue;
const cost=Number(option.dataset.cost);
row.querySelector('strong').textContent=fmt.format(cost/100);
if(row.querySelector('input').checked){total+=cost;items.push({id:option.value,quantity:1})}}
buy.querySelector('output').textContent=fmt.format(total/100);
add.disabled=!items.length;add.textContent=items.length?'Add '+items.length+(items.length===1?' item':' items')+' to basket':'Choose items';
return items}
panel.onchange=refresh;buy.hidden=false;refresh();
add.onclick=async()=>{
const items=refresh();if(!items.length)return;
const controls=[...this.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled)')];
controls.forEach(x=>x.disabled=true);msg.textContent='';add.textContent='Adding…';
try{
const res=await fetch(this.dataset.add,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({items})});
const result=await res.json();
if(!res.ok||result.status>=400)throw Error();
location.assign(this.dataset.cart);
}catch{controls.forEach(x=>x.disabled=false);refresh();msg.textContent='We couldn’t confirm the update. ';const link=document.createElement('a');link.href=this.dataset.cart;link.textContent='Check your basket before trying again.';msg.append(link)}
}
})
}
});