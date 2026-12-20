// Shared output comparison; independent of lesson content.
export function normalizeOutput(s:string):string {return s.trim().split(/\s+/).filter(Boolean).join(' ')}
export function matchesOutput(actual:string,expected:string):boolean {return normalizeOutput(actual)===normalizeOutput(expected)}
export function isPatternProblem(id:string|undefined):boolean { return /^cpp-basics-(09|1[0-9]|2[0-9]|3[01])$/.test(id??'') }
export function normalizePatternOutput(s:string):string { return s.replace(/\r\n/g,'\n').split('\n').map(line=>line.replace(/[ \t]+$/g,'')).join('\n').replace(/\n+$/,'') }
export function matchesProblemOutput(actual:string,expected:string,id?:string):boolean {return isPatternProblem(id)?normalizePatternOutput(actual)===normalizePatternOutput(expected):matchesOutput(actual,expected)}
