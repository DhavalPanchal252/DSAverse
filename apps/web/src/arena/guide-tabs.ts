export type GuideTab='statement'|'hints'|'editorial'
export const isGuideTab=(value:unknown):value is GuideTab=>value==='statement'||value==='hints'||value==='editorial'
