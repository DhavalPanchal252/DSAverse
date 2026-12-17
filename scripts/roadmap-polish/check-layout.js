// Read-only DevTools check for the running Roadmap page.
// Expand all modules first; run separately in dark/light and narrow viewports.
// No network, writes, local storage, or account data access.
(() => {
 const root=document.querySelector('#root .sheet-page')
 if(!root){console.error('Open the DSAverse Roadmap page first.');return}
 const groups=[...root.querySelectorAll('.sheet-table-wrap:not([hidden])')].filter(w=>w.getClientRects().length&&w.querySelector('table'))
 if(groups.length<2){console.warn('Expand at least two problem groups first, including a short and a long group.');return}
 const round=n=>Math.round(n*100)/100
 const measure=w=>{
   const table=w.querySelector('table'),header=[...table.querySelectorAll('thead th')]
   const rect=table.getBoundingClientRect()
   return {
     group:w.getAttribute('aria-label'),
     scrollsVertically:w.scrollHeight>w.clientHeight+1,
     usableWidth:w.clientWidth,
     start:rect.left+w.scrollLeft,
     width:rect.width,
     columns:header.map(cell=>cell.getBoundingClientRect().width),
     gutter:getComputedStyle(w).scrollbarGutter,
   }
 }
 const measurements=groups.map(measure)
 const first=measurements[0],tolerance=.75
 const diffs=measurements.map(m=>{
   const widthDifference=m.columns.length===9&&first.columns.length===9?Math.max(...m.columns.map((x,i)=>Math.abs(x-first.columns[i]))):Infinity
   const edgeDifference=Math.abs(m.start-first.start)
   const tableDifference=Math.abs(m.width-first.width)
   const clientDifference=Math.abs(m.usableWidth-first.usableWidth)
   return {group:m.group,scrollsVertically:m.scrollsVertically,tableWidth:round(m.width),columnDifference:round(widthDifference),leftDifference:round(edgeDifference),clientDifference:round(clientDifference),pass:Math.max(widthDifference,edgeDifference,tableDifference,clientDifference)<=tolerance}
 })
 const input=root.querySelector('.sheet-search-input'),wrapper=root.querySelector('.sheet-search')
 const selects=[...root.querySelectorAll('.sheet-filters select')]
 const style=input?getComputedStyle(input):null
 const searchBorderFree=!!style&&['Top','Right','Bottom','Left'].every(side=>parseFloat(style['border'+side+'Width'])===0)&&style.boxShadow==='none'
 const controlsSameHeight=!!wrapper&&selects.every(s=>Math.abs(s.getBoundingClientRect().height-wrapper.getBoundingClientRect().height)<=tolerance)
 const difficultyLabels=[...root.querySelectorAll('.sheet-level')]
 const noDots=difficultyLabels.every(node=>!node.querySelector('i,svg')&&['::before','::after'].every(pseudo=>['none','normal'].includes(getComputedStyle(node,pseudo).content)))
 const bothLengths=measurements.some(m=>m.scrollsVertically)&&measurements.some(m=>!m.scrollsVertically)
 console.table(diffs)
 const result={groups:groups.length,columnsPerTable:9,allColumnsAligned:diffs.every(d=>d.pass),shortAndLongGroupsChecked:bothLengths,searchHasNoInnerBorder:searchBorderFree,filterHeightsMatch:controlsSameHeight,difficultyHasNoDots:noDots}
 console.table(result)
 if(!bothLengths)console.warn('Open both a vertically scrolling group and a short group to verify scrollbar parity.')
 if(!result.allColumnsAligned||!searchBorderFree||!controlsSameHeight||!noDots)console.error('Roadmap layout check found an issue. Share the table output for diagnosis.')
 else console.info('Roadmap geometry and visual-control checks passed at this viewport.')
 return result
})()
