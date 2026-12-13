if(!customElements.get('plant-gallery'))customElements.define('plant-gallery',class extends HTMLElement{
connectedCallback(){
if(this.ready)return;this.ready=true;
const slides=[...this.querySelectorAll('[data-slide]')],thumbs=[...this.querySelectorAll('[data-thumb]')],dlg=this.querySelector('dialog'),stage=this.querySelector('.pg-stage');
let i=0,start;
const show=n=>{
i=(n+slides.length)%slides.length;
slides.forEach((el,j)=>{el.hidden=j!==i;thumbs[j].setAttribute('aria-pressed',String(j===i))});
this.querySelector('.pg-count').textContent=(i+1)+' / '+slides.length;
if(dlg.open)this.querySelector('.pg-large').replaceChildren(slides[i].firstElementChild.cloneNode(true))
};
const expand=()=>{dlg.showModal();show(i)};
slides.forEach((el,j)=>{el.onclick=expand;thumbs[j].onclick=()=>show(j);thumbs[j].onpointerenter=e=>{if(e.pointerType==='mouse')show(j)}});
this.querySelector('[data-expand]').onclick=expand;
this.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>show(i+Number(b.dataset.step)));
this.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(i+(e.key==='ArrowRight'?1:-1));if(e.target.hasAttribute('data-thumb'))thumbs[i].focus()}};
for(const target of [stage,dlg]){
target.ontouchstart=e=>{start=e.touches[0]};
target.ontouchend=e=>{if(!start)return;const touch=e.changedTouches[0],dx=touch.clientX-start.clientX;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(touch.clientY-start.clientY))show(i+(dx<0?1:-1));start=null}}
}
});