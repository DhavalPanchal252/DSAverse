/* Optional read-only local browser geometry check. Review this file, then run
 * it in the DevTools Console of your installed DSAverse lesson page. */
(()=>{
 const page=document.querySelector('.lesson-page')
 if(!page){console.warn('Open a DSAverse lesson first.');return}
 const results=[]
 const check=(name,pass,details='')=>results.push({check:name,pass:!!pass,details})
 const near=(a,b)=>Math.abs(a-b)<2
 const rect=e=>e.getBoundingClientRect()
 const textRect=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()}
 const nav=page.querySelector('.lesson-neighbors')
 const cards=nav?[...nav.querySelectorAll('.lesson-neighbor')]:[]
 const stacked=matchMedia('(max-width:600px)').matches
 if(cards.length===2&&!stacked){
   const [a,b]=cards.map(rect)
   check('Equal desktop card width',near(a.width,b.width),a.width+' / '+b.width)
   check('Equal desktop card height',near(a.height,b.height),a.height+' / '+b.height)
   check('Aligned desktop card top',near(a.top,b.top),a.top+' / '+b.top)
 }else if(cards.length===2){
   check('Mobile cards stacked',rect(cards[1]).top>=rect(cards[0]).bottom)
 }else if(cards.length===1){
   check('Single card fills available width',near(rect(cards[0]).width,rect(nav).width))
 }
 for(const card of cards){
   const next=card.classList.contains('lesson-neighbor-next')
   const name=next?'Next':'Previous'
   const copy=card.querySelector('.lesson-neighbor-copy')
   const label=textRect(copy.querySelector('small')),title=textRect(copy.querySelector('strong'))
   const arrow=rect(card.querySelector('.lesson-neighbor-icon')),c=rect(copy),a=rect(card)
   check(name+' label and title align',near(next?label.right:label.left,next?title.right:title.left))
   check(name+' arrow and text do not overlap',next?arrow.left>=c.right-1:arrow.right<=c.left+1)
   check(name+' text stays inside card',title.left>=a.left-1&&title.right<=a.right+1)
   check(name+' has actual lesson destination',new URL(card.href).pathname.startsWith('/problem/'))
 }
 const tabs=[...page.querySelectorAll('[role=tab]')]
 const panels=[...page.querySelectorAll('[role=tabpanel]')]
 check('Four tabs',tabs.length===4)
 check('Exactly one selected tab',tabs.filter(t=>t.getAttribute('aria-selected')==='true').length===1)
 check('Exactly one visible panel',panels.filter(p=>getComputedStyle(p).display!=='none').length===1)
 check('No document horizontal overflow',document.documentElement.scrollWidth<=document.documentElement.clientWidth+1)
 console.table(results)
 console.info(results.filter(r=>r.pass).length+'/'+results.length+' geometry checks passed; '+(document.documentElement.dataset.theme||'default')+' theme.')
 return results
})()
