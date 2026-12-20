import { Component, Suspense } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

class RouteBoundary extends Component<{children:ReactNode},{failed:boolean}> {
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){
  if(this.state.failed)return <section className="page" data-navigation-error role="alert"><h1>Could not open this page</h1><p className="lede">The page could not load. Your saved learning progress and drafts have not been cleared.</p><div className="actions"><button className="btn primary" onClick={()=>window.location.reload()}>Reload page</button><Link className="btn secondary" to="/">Back to overview</Link></div></section>
  return this.props.children
 }
}

// Keep the workspace provider, sidebar, global search, and scroll memory mounted.
export function RouteContent({children}:{children:ReactNode}){
 return <RouteBoundary><Suspense fallback={<section className="page" role="status" data-navigation-loading>Loading workspace…</section>}>{children}</Suspense></RouteBoundary>
}
