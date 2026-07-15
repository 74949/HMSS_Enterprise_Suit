import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Building2,
  DatabaseBackup,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import PageAccess from "./PageAccess.jsx";

export function AdminConsole({
  data,
  createUser,
  toggleUser,
  createBranch,
  updateControl,
  token,
  api,
}) {
  const [tab, setTab] = useState("Overview");
  const tabs = [
    "Overview",
    "Users",
    "Page Access",
    "Branches",
    "Compliance",
    "Backups",
  ];
  return (
    <div>
      <div className="admin-tabs">
        {tabs.map((x) => (
          <button
            className={tab === x ? "active" : ""}
            key={x}
            onClick={() => setTab(x)}
          >
            {x}
          </button>
        ))}
      </div>
      {tab === "Overview" && <AdminOverview overview={data.overview} />}{" "}
      {tab === "Users" && (
        <UsersAdmin
          users={data.users}
          branches={data.branches}
          createUser={createUser}
          toggleUser={toggleUser}
        />
      )}{" "}
      {tab === "Page Access" && <PageAccess token={token} api={api} />}{" "}
      {tab === "Branches" && (
        <Branches branches={data.branches} createBranch={createBranch} />
      )}{" "}
      {tab === "Compliance" && (
        <Compliance controls={data.controls} updateControl={updateControl} />
      )}{" "}
      {tab === "Backups" && <Backups backups={data.backups} />}
    </div>
  );
}
function AdminOverview({ overview }) {
  const s = overview.summary || {};
  const cards = [
    [Users, "Active users", s.users],
    [Building2, "Branches", s.branches],
    [Activity, "Patients", s.patients],
    [ShieldCheck, "Open controls", s.controls],
    [DatabaseBackup, "Unpaid invoices", s.unpaid],
    [UserCog, "Open claims", s.openClaims],
  ];
  const max = Math.max(
    1,
    ...(overview.activity || []).map((x) => Number(x.count)),
  );
  return (
    <>
      <section className="admin-kpis">
        {cards.map(([Icon, label, value]) => (
          <article key={label}>
            <Icon />
            <div>
              <small>{label}</small>
              <strong>{value ?? 0}</strong>
            </div>
          </article>
        ))}
      </section>
      <section className="admin-columns">
        <article className="card">
          <div className="card-head">
            <div>
              <h3>Security activity</h3>
              <p>Audit events during the last 14 days</p>
            </div>
          </div>
          <div className="activity-chart">
            {(overview.activity || []).map((x) => (
              <div key={x.day}>
                <span
                  style={{
                    height: `${Math.max(8, (Number(x.count) / max) * 100)}%`,
                  }}
                  title={`${x.day}: ${x.count}`}
                />
                <small>{String(x.day).slice(5, 10)}</small>
              </div>
            ))}
            {!overview.activity?.length && (
              <div className="empty">No recent audit events.</div>
            )}
          </div>
        </article>
        <article className="card">
          <div className="card-head">
            <div>
              <h3>Users by role</h3>
              <p>Active RBAC accounts</p>
            </div>
          </div>
          <div className="role-list">
            {(overview.roles || []).map((r) => (
              <div key={r.role}>
                <b>{r.role}</b>
                <span>{r.count}</span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </>
  );
}
function UsersAdmin({ users, branches, createUser, toggleUser }) {
  return (
    <section className="admin-columns">
      <article className="card">
        <div className="card-head">
          <div>
            <h3>Create staff account</h3>
            <p>Assign role and branch access.</p>
          </div>
        </div>
        <form className="admin-form" onSubmit={createUser}>
          <label>
            Name
            <input name="name" required />
          </label>
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Temporary password
            <input name="password" type="password" minLength="8" required />
          </label>
          <label>
            Role
            <select name="role" required>
              {["ADMIN", "DOCTOR", "NURSE", "LAB", "PHARMACY", "BILLING"].map(
                (x) => (
                  <option key={x}>{x}</option>
                ),
              )}
            </select>
          </label>
          <label>
            Branch
            <select name="branchId">
              <option value="">Unassigned</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          <button className="primary">Create user</button>
        </form>
      </article>
      <article className="card">
        <div className="card-head">
          <div>
            <h3>User directory</h3>
            <p>{users.length} configured accounts</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Branch</th>
                <th>Last login</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <b>{u.name}</b>
                    <small>{u.email}</small>
                  </td>
                  <td>{u.role}</td>
                  <td>{u.branch_name || "—"}</td>
                  <td>
                    {u.last_login_at
                      ? new Date(u.last_login_at).toLocaleString()
                      : "Never"}
                  </td>
                  <td>
                    <button
                      className={u.active ? "user-active" : "user-inactive"}
                      onClick={() => toggleUser(u.id, !u.active)}
                    >
                      {u.active ? "Active" : "Inactive"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}
function Branches({ branches, createBranch }) {
  return (
    <section className="admin-columns">
      <article className="card">
        <div className="card-head">
          <div>
            <h3>Add hospital branch</h3>
            <p>Create an organisational location.</p>
          </div>
        </div>
        <form className="admin-form" onSubmit={createBranch}>
          <label>
            Branch code
            <input name="code" required />
          </label>
          <label>
            Name
            <input name="name" required />
          </label>
          <label>
            Country
            <input name="country" defaultValue="India" />
          </label>
          <label>
            City
            <input name="city" />
          </label>
          <label>
            Timezone
            <input name="timezone" defaultValue="Asia/Kolkata" />
          </label>
          <label>
            Address
            <textarea name="address" />
          </label>
          <button className="primary">Create branch</button>
        </form>
      </article>
      <article className="card">
        <div className="card-head">
          <div>
            <h3>Branch directory</h3>
            <p>Connected HMSS facilities</p>
          </div>
        </div>
        <div className="branch-list">
          {branches.map((b) => (
            <div key={b.id}>
              <span>
                <Building2 />
              </span>
              <div>
                <b>{b.name}</b>
                <p>
                  {b.code} · {b.city || "Location pending"}, {b.country}
                </p>
                <small>
                  {b.user_count} users · {b.timezone}
                </small>
              </div>
              <em>{b.active ? "Active" : "Inactive"}</em>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}
function Compliance({ controls, updateControl }) {
  return (
    <article className="card">
      <div className="card-head">
        <div>
          <h3>Compliance control register</h3>
          <p>Implementation and evidence tracker—not a certification claim.</p>
        </div>
      </div>
      <div className="compliance-list">
        {controls.map((c) => (
          <div key={c.id}>
            <div>
              <b>
                {c.framework} · {c.control_code}
              </b>
              <p>{c.title}</p>
              <small>
                Owner: {c.owner_role || "Unassigned"}{" "}
                {c.evidence && `· Evidence: ${c.evidence}`}
              </small>
            </div>
            <select
              value={c.status}
              onChange={(e) => {
                const evidence = window.prompt(
                  "Evidence reference or implementation note",
                  c.evidence || "",
                );
                updateControl(c.id, e.target.value, evidence);
              }}
            >
              {[
                "Not Started",
                "In Progress",
                "Implemented",
                "Needs Review",
                "Not Applicable",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </article>
  );
}
function Backups({ backups }) {
  return (
    <section className="admin-columns">
      <article className="card">
        <div className="card-head">
          <div>
            <h3>Backup operations</h3>
            <p>Use the included PowerShell scripts as Administrator.</p>
          </div>
        </div>
        <div className="backup-guide">
          <code>scripts\database\backup-db.ps1</code>
          <p>
            Creates a PostgreSQL custom-format backup with SHA-256 checksum.
          </p>
          <code>scripts\database\restore-db.ps1</code>
          <p>Restores a selected backup after explicit confirmation.</p>
          <div className="security-note">
            <ShieldCheck />
            <span>
              Test restoration regularly. An untested backup is not a recovery
              plan.
            </span>
          </div>
        </div>
      </article>
      <article className="card">
        <div className="card-head">
          <div>
            <h3>Registered backup history</h3>
            <p>Database backup evidence records.</p>
          </div>
        </div>
        <div className="backup-list">
          {backups.map((b) => (
            <div key={b.id}>
              <DatabaseBackup />
              <div>
                <b>{b.filename || b.backup_type}</b>
                <p>
                  {b.status} · {new Date(b.started_at).toLocaleString()}
                </p>
                <small>{b.checksum ? `SHA-256 ${b.checksum}` : b.notes}</small>
              </div>
            </div>
          ))}
          {!backups.length && (
            <div className="empty">No backup records registered yet.</div>
          )}
        </div>
      </article>
    </section>
  );
}
