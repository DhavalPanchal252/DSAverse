export type Frame = { values: number[]; active: number[]; sorted: number[]; message: string; comparisons: number; swaps: number }
export function bubbleTrace(input: readonly number[]): Frame[] {
 if (input.length < 2 || input.length > 12 || input.some(x => !Number.isInteger(x) || x < 1 || x > 99)) throw new Error('Enter 2–12 whole numbers between 1 and 99.')
 const values = [...input], frames: Frame[] = [], sorted: number[] = []
 let comparisons = 0, swaps = 0
 const push = (message: string, active: number[] = []) => frames.push({values:[...values],active:[...active],sorted:[...sorted],message,comparisons,swaps})
 push('Start with the unsorted array.')
 for(let end=values.length-1;end>0;end--){
  let changed=false
  for(let j=0;j<end;j++){
   comparisons++
   push(`Compare ${values[j]} and ${values[j+1]}.`,[j,j+1])
   if(values[j]>values[j+1]){
    const a=values[j],b=values[j+1]; [values[j],values[j+1]]=[b,a]; swaps++; changed=true
    push(`Swap ${a} and ${b}.`,[j,j+1])
   }
  }
  sorted.push(end)
  push(`Position ${end} is now sorted.`)
  if(!changed) break
 }
 sorted.splice(0,sorted.length,...values.map((_,i)=>i))
 push('Done! The array is sorted in ascending order.')
 return frames
}
export const initialValues = [42,18,76,31,58,24,65]
