// Legacy 54.6.1 public development pilot; unchanged for compatibility.
export const releases = [{problemId:'array-sum',version:'pilot-v1',digest:'c0330453950150cf3a7f5150b9fda708d0262529170c75e4475c3cd7e9dc5bdf',totalCases:7}] as const
export const limits = {sourceBytes:32768,activePerUser:3,globalActive:200,perMinute:10,perDay:100,history:500,globalHistory:10000,globalPerDay:1000,leaseMs:300000,heartbeatMs:60000,queueMs:3600000,maxAttempts:3} as const

// Classroom limits are opt-in and apply only to the operator-pinned private preview.
export const classroomLimits = {...limits,globalActive:600,globalPerDay:7500,history:3000,globalHistory:120000} as const
export function capacity(env:AccountEnv){
 return env.JUDGE_CAPACITY_PROFILE===undefined||env.JUDGE_CAPACITY_PROFILE==='pilot'?limits:
 env.JUDGE_CAPACITY_PROFILE==='classroom'&&env.JUDGE_MODE==='private-preview'?classroomLimits:null
}

import {registryKey,parsePrivateRegistry,type Release} from './registry.ts'
import type {Database,AccountEnv} from '../account.ts'
export type Selection = {verification:'pilot'|'private-preview';key:string;releases:readonly Release[]}
export function validSelection(env:AccountEnv):boolean{
 if(env.JUDGE_MODE===undefined||env.JUDGE_MODE==='pilot')return env.JUDGE_PRIVATE_REGISTRY_KEY===undefined
 return env.JUDGE_MODE==='private-preview'&&/^[a-f0-9]{64}$/.test(env.JUDGE_PRIVATE_REGISTRY_KEY??'')
}
export async function selectedRegistry(db:Database,env:AccountEnv):Promise<Selection|null>{
 if(!validSelection(env))return null
 if(env.JUDGE_MODE!=='private-preview')return {verification:'pilot',key:await registryKey(releases),releases}
 const key=env.JUDGE_PRIVATE_REGISTRY_KEY!
 const row=await db.prepare('SELECT registry_json FROM judge_release_catalog WHERE release_set=?').bind(key).first<{registry_json:string}>()
 if(!row)return {verification:'private-preview',key,releases:[]}
 const registered=parsePrivateRegistry(row.registry_json)
 if(!registered||await registryKey(registered)!==key)return {verification:'private-preview',key,releases:[]}
 return {verification:'private-preview',key,releases:registered}
}
