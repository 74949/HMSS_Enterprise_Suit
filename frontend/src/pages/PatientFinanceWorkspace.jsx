import { useEffect, useMemo, useState } from 'react';
import { BellRing, CalendarClock, HandCoins, Plus, Receipt, WalletCards } from 'lucide-react';
import '../styles/patient-finance.css';

const API=import.meta.env.VITE_API_URL||'http://localhost:5000';
const money=v=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(v||0));
async function api(path,token,options={}){const r=await fetch(`${API}${path}`,{...options,headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`,...(options.headers||{})}});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.message||'Patient finance request failed');return d}

export default function PatientFinanceWorkspace({token,user,invoices=[],patients=[]}){
 const [data,setData]=useState({summary:{},plans:[],actions:[],aging:[]});
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const canManage=['ADMIN','BILLING'].includes(user.role);
 async function load(){try{setError('');setData(await api('/api/phase15/patient-finance',token))}catch(e){setError(e.message)}}
 useEffect(()=>{load()},[]);
 const openInvoices=useMemo(()=>invoices.filter(i=>i.payment_status!=='Paid'),[invoices]);
 async function createPlan(e){e.preventDefault();setBusy(true);try{const f=e.currentTarget;await api('/api/phase15/payment-plans',token,{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(f)))});f.reset();await load()}catch(x){setError(x.message)}finally{setBusy(false)}}
 async function logAction(planId){const channel=prompt('Contact channel: Phone, Email, SMS, Letter','Phone');if(!channel)return;const outcome=prompt('Outcome or note','Patient contacted');if(outcome===null)return;const nextFollowUp=prompt('Next follow-up date (YYYY-MM-DD), optional','');try{await api(`/api/phase15/payment-plans/${planId}/actions`,token,{method:'POST',body:JSON.stringify({channel,outcome,nextFollowUp})});await load()}catch(e){setError(e.message)}}
 async function recordInstallment(plan){const amount=prompt('Installment amount',String(plan.installment_amount||''));if(!amount)return;const reference=prompt('Payment reference','');try{await api(`/api/phase15/payment-plans/${plan.id}/payments`,token,{method:'POST',body:JSON.stringify({amount,reference})});await load()}catch(e){setError(e.message)}}
 return <div className="patient-finance">
  {error&&<div className="claims-error">{error}</div>}
  <section className="pf-kpis">
   <article><WalletCards/><span><small>Active plans</small><b>{data.summary.active_plans||0}</b></span></article>
   <article><HandCoins/><span><small>Outstanding balance</small><b>{money(data.summary.outstanding)}</b></span></article>
   <article><CalendarClock/><span><small>Overdue plans</small><b>{data.summary.overdue_plans||0}</b></span></article>
   <article><BellRing/><span><small>Follow-ups due</small><b>{data.summary.followups_due||0}</b></span></article>
  </section>
  <section className="pf-grid">
   {canManage&&<article className="claims-card pf-form"><div className="claims-card-head"><div><h3>Create patient payment plan</h3><p>Convert an unpaid invoice into a monitored installment schedule.</p></div></div><form onSubmit={createPlan}>
    <label>Invoice<select name="invoiceId" required><option value="">Select unpaid invoice</option>{openInvoices.map(i=><option key={i.id} value={i.id}>{i.invoice_number} · {money(i.total)}</option>)}</select></label>
    <label>Plan name<input name="planName" defaultValue="Standard installment plan" required/></label>
    <div><label>Number of installments<input name="installmentCount" type="number" min="1" max="36" defaultValue="3" required/></label><label>First due date<input name="firstDueDate" type="date" required/></label></div>
    <label>Notes<textarea name="notes" placeholder="Financial counselling notes or agreed terms"/></label>
    <button className="claims-primary" disabled={busy}><Plus/>{busy?'Creating…':'Create payment plan'}</button>
   </form></article>}
   <article className="claims-card pf-aging"><div className="claims-card-head"><div><h3>Receivables ageing</h3><p>Unpaid hospital invoices grouped by age.</p></div></div><div>{data.aging.map(a=><section key={a.bucket}><span>{a.bucket}</span><b>{a.invoice_count} invoices</b><strong>{money(a.balance)}</strong></section>)}{!data.aging.length&&<p>No unpaid receivables.</p>}</div></article>
  </section>
  <article className="claims-card pf-plans"><div className="claims-card-head"><div><h3>Payment plans and collection follow-up</h3><p>Track commitments, installments and patient communication.</p></div></div><div className="table-wrap"><table><thead><tr><th>Patient / invoice</th><th>Plan</th><th>Progress</th><th>Next due</th><th>Status</th><th>Actions</th></tr></thead><tbody>{data.plans.map(p=><tr key={p.id}><td><b>{p.patient_name}</b><small>{p.invoice_number}</small></td><td><b>{p.plan_name}</b><small>{p.installment_count} × {money(p.installment_amount)}</small></td><td><b>{money(p.paid_amount)} / {money(p.total_amount)}</b><small>{p.paid_installments||0} installments recorded</small></td><td>{p.next_due_date?new Date(p.next_due_date).toLocaleDateString():'—'}</td><td><span className={`status ${String(p.status).toLowerCase()}`}>{p.status}</span></td><td><div className="pf-actions">{canManage&&<><button onClick={()=>recordInstallment(p)}>Payment</button><button onClick={()=>logAction(p.id)}>Follow-up</button></>}</div></td></tr>)}</tbody></table>{!data.plans.length&&<div className="empty">No payment plans have been created.</div>}</div></article>
  <article className="claims-card pf-log"><div className="claims-card-head"><div><h3>Recent collection activity</h3><p>Latest counselling and follow-up actions.</p></div></div><div>{data.actions.map(a=><section key={a.id}><Receipt/><span><b>{a.patient_name} · {a.channel}</b><p>{a.outcome}</p><small>{a.actor_name||'HMSS user'} · {new Date(a.created_at).toLocaleString()}</small></span></section>)}{!data.actions.length&&<p>No collection activity recorded.</p>}</div></article>
 </div>
}
