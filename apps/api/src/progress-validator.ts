import type {Database} from './account.ts'
// Only used by the explicitly configured free pilot; never share a private validator between accounts.
type Row={row_key:string;done:number;bookmark:number;note:string}
const q='SELECT version FROM progress_sync_versions WHERE user_id=?'
const list='SELECT row_key,done,bookmark,note FROM roadmap_progress WHERE user_id=? ORDER BY row_key'
type Version={version:string}
function tag(v:Version|null){if(v===null)return '"progress-empty-v1"';if(!/^[a-f0-9]{32}$/.test(v.version))throw Error('Invalid progress revision');return '"progress-v1-'+v.version+'"'}
export async function conditionalProgress(db:Database,user:string,req:Request,allowed:ReadonlySet<string>){
 const observed=tag(await db.prepare(q).bind(user).first<Version>())
 const headers={'Cache-Control':'private, no-store','Vary':'Cookie, X-DSAverse-User','X-Content-Type-Options':'nosniff','ETag':observed}
 if(req.headers.get('If-None-Match')===observed)return new Response(null,{status:304,headers})
 // Both queries see one transactional D1 snapshot; never attach a newer revision to older rows.
 const result=await db.batch([db.prepare(q).bind(user),db.prepare(list).bind(user)]) as [{results?:Version[]},{results?:Row[]}]
 if(!Array.isArray(result[0]?.results)||!Array.isArray(result[1]?.results)||result[0].results.length>1)throw Error('Invalid progress snapshot')
 const version=tag(result[0].results[0]??null),state:Record<string,{done:boolean;bookmark:boolean;note:string}>={}
 for(const r of result[1].results)if(allowed.has(r.row_key))state[r.row_key]={done:r.done===1,bookmark:r.bookmark===1,note:r.note}
 return new Response(JSON.stringify({state}),{headers:{...headers,ETag:version,'Content-Type':'application/json; charset=utf-8'}})
}
