import { useEffect, useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

export default function PageAccess({token,api}) {
  const [data,setData]=useState({pages:[],roles:[],users:[]});
  const [mode,setMode]=useState('role');
  const [role,setRole]=useState('DOCTOR');
  const [userId,setUserId]=useState('');
  const [message,setMessage]=useState('');
  const headers={Authorization:`Bearer ${token}`,'Content-Type':'application/json'};
  async function load(){const r=await fetch(`${api}/api/admin/page-permissions`,{headers}),j=await r.json();if(!r.ok)throw new Error(j.message);setData(j);setUserId(current=>current||j.users.find(u=>u.role!=='ADMIN')?.id||'')}
  useEffect(()=>{load().catch(e=>setMessage(e.message))},[]);
  const roleMap=useMemo(()=>Object.fromEntries(data.roles.filter(x=>x.role===role).map(x=>[x.page_key,x.allowed])),[data.roles,role]);
  const selected=data.users.find(x=>x.id===userId);
  const overrides=Object.fromEntries((selected?.overrides||[]).map(x=>[x.pageKey,x.allowed]));
  async function update(pageKey,allowed){try{const url=mode==='role'?`${api}/api/admin/page-permissions/roles/${role}/${pageKey}`:`${api}/api/admin/page-permissions/users/${userId}/${pageKey}`,r=await fetch(url,{method:'PUT',headers,body:JSON.stringify({allowed})}),j=await r.json();if(!r.ok)throw new Error(j.message);setMessage(j.message);await load()}catch(e){setMessage(e.message)}}
  return <article className="card access-manager"><div className="card-head"><div><h3>Page access control</h3><p>Grant pages by role, then add individual overrides. The API enforces the same permissions.</p></div></div><div className="access-toolbar"><button className={mode==='role'?'active':''} onClick={()=>setMode('role')}>Role permissions</button><button className={mode==='user'?'active':''} onClick={()=>setMode('user')}>Individual permissions</button>{mode==='role'?<select value={role} onChange={e=>setRole(e.target.value)}>{[...new Set(data.roles.map(x=>x.role))].filter(x=>x!=='ADMIN').map(x=><option key={x}>{x}</option>)}</select>:<select value={userId} onChange={e=>setUserId(e.target.value)}>{data.users.filter(x=>x.role!=='ADMIN').map(x=><option value={x.id} key={x.id}>{x.name} · {x.role}</option>)}</select>}</div>{message&&<p className="access-message">{message}</p>}<div className="access-grid">{data.pages.map(p=>{const inherited=roleMap[p.page_key]??false,hasOverride=p.page_key in overrides,current=mode==='role'?inherited:(hasOverride?overrides[p.page_key]:inherited);return <div key={p.page_key}><div><b>{p.label}</b><small>{mode==='user'&&!hasOverride?`Inherited from ${selected?.role}`:'Explicit permission'}</small></div><select value={mode==='user'&&!hasOverride?'inherit':String(current)} onChange={e=>update(p.page_key,e.target.value==='inherit'?null:e.target.value==='true')}><option value="true">Allowed</option><option value="false">Denied</option>{mode==='user'&&<option value="inherit">Use role setting</option>}</select></div>})}</div><div className="security-note"><ShieldCheck/><span>Administrators always retain full access to prevent administrative lockout.</span></div></article>;
}
