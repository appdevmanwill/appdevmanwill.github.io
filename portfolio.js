'use strict';
const controls=document.getElementById('filters'), cards=[...document.querySelectorAll('[data-filter]')];
const buttons=[...controls.querySelectorAll('button')], status=document.getElementById('filter-status');
controls.hidden=false;
for(const b of buttons)b.addEventListener('click',()=>{
 const choice=b.dataset.show;
 for(const item of buttons)item.setAttribute('aria-pressed',String(item===b));
 let count=0;for(const card of cards){card.hidden=choice!=='all'&&!card.dataset.filter.split(' ').includes(choice);if(!card.hidden)count++;}
 status.textContent=count+' '+(count===1?'project':'projects')+' shown.';
});
