import { useEffect, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import {
  startAuthentication,
  startRegistration,
} from "@simplewebauthn/browser";
import {
  Activity,
  BedDouble,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  FileCheck2,
  FlaskConical,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Send,
  Package,
  Plus,
  Receipt,
  Search,
  WalletCards,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { Pharmacy, Billing, Insurance } from "./pages/Phase4.jsx";
import { PsgDashboard } from "./pages/PsgDashboard.jsx";
import PsgProAnalytics from "./components/PsgProAnalytics.jsx";
import {
  ReportsWorkspace,
  FilesWorkspace,
  MessagesWorkspace,
} from "./pages/Phase6.jsx";
import { AdminConsole } from "./pages/AdminConsole.jsx";
import { InpatientWorkspace } from "./pages/InpatientWorkspace.jsx";
import BrandIntro from "./components/BrandIntro.jsx";
import PublicHome from "./pages/PublicHome.jsx";
import ClaimsWorkspace from "./pages/ClaimsWorkspace.jsx";
import PatientFinanceWorkspace from "./pages/PatientFinanceWorkspace.jsx";
import SecureExchange from "./pages/SecureExchange.jsx";
import PageAccess from "./pages/PageAccess.jsx";
import VideoConsultation from "./pages/VideoConsultation.jsx";
import Interoperability from "./pages/Interoperability.jsx";
import HftClinicalReview from "./pages/HftClinicalReview.jsx";
import SleepDisorderAnalytics from "./pages/SleepDisorderAnalytics.jsx";

const API = import.meta.env.VITE_API_URL || window.location.origin;
const accounts = [
  ["Administrator", "admin@hmss.local", "Admin@123"],
  ["Doctor", "doctor@hmss.local", "Doctor@123"],
  ["Nurse", "nurse@hmss.local", "Nurse@123"],
  ["Laboratory", "lab@hmss.local", "Lab@123"],
  ["Pharmacy", "pharmacy@hmss.local", "Pharmacy@123"],
  ["Billing", "billing@hmss.local", "Billing@123"],
  ["Insurance", "insurance@hmss.local", "Insurance@123"],
  ["TPA", "tpa@hmss.local", "Tpa@123"],
];
const navigation = [
  ["Overview", LayoutDashboard],
  ["Admin Console", ShieldCheck],
  ["Access Control", ShieldCheck],
  ["Patients", Users],
  ["Appointments", CalendarDays],
  ["Inpatient & ER", BedDouble],
  ["Clinical", HeartPulse],
  ["Laboratory", FlaskConical],
  ["PSG Studies", Activity],
  ["PSG Analytics", Activity],
  ["HFT Clinical Review", Activity],
  ["Sleep Disorder Analytics", HeartPulse],
  ["Reports", ClipboardList],
  ["Secure Files", ShieldCheck],
  ["Pharmacy", Package],
  ["Billing", Receipt],
  ["Insurance", ShieldCheck],
  ["Claims & TPA", FileCheck2],
  ["Patient Finance", WalletCards],
  ["Messages", MessageSquare],
  ["Secure Exchange", Send],
  ["Video Consultations", Activity],
  ["Interoperability", Send],
  ["Audit logs", ShieldCheck],
];

async function request(path, token, options = {}, verified = false) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "X-Doctor-Verified": String(verified),
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

function Login({ onLogin, onHome }) {
  const [email, setEmail] = useState("admin@hmss.local");
  const [password, setPassword] = useState("Admin@123");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(null);
  async function finishPrimary(data) {
    if (data.requiresPasskey) {
      setPending(data);
      return;
    }
    onLogin(data);
  }
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await request("/api/auth/login", "", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      await finishPrimary(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function choose(account) {
    setEmail(account[1]);
    setPassword(account[2]);
  }
  async function googleSuccess(response) {
    setBusy(true);
    setError("");
    try {
      await finishPrimary(
        await request("/api/auth/google", "", {
          method: "POST",
          body: JSON.stringify({ credential: response.credential }),
        }),
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function usePasskey(registerAnother = false) {
    if (!window.isSecureContext || !window.PublicKeyCredential) {
      setError("Fingerprint/passkey requires HTTPS on phones and tablets. Open the HTTPS Phase 22 address, or use localhost on the HMSS computer.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (!pending.hasPasskey || registerAnother === true) {
        const options = await request(
          "/api/auth/passkey/register/options",
          pending.temporaryToken,
          { method: "POST", body: "{}" },
        );
        const response = await startRegistration({ optionsJSON: options });
        onLogin(
          await request(
            "/api/auth/passkey/register/verify",
            pending.temporaryToken,
            {
              method: "POST",
              body: JSON.stringify({
                response,
                deviceName: "Fingerprint / Windows Hello",
              }),
            },
          ),
        );
      } else {
        const options = await request(
          "/api/auth/passkey/authenticate/options",
          pending.temporaryToken,
          { method: "POST", body: "{}" },
        );
        const response = await startAuthentication({ optionsJSON: options });
        onLogin(
          await request(
            "/api/auth/passkey/authenticate/verify",
            pending.temporaryToken,
            { method: "POST", body: JSON.stringify({ response }) },
          ),
        );
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (pending)
    return (
      <div className="login-page">
        <section className="login-brand">
          <button
            type="button"
            className="brand login-home-logo"
            onClick={onHome}
          >
            <span className="brand-mark">
              <HeartPulse />
            </span>
            <span>HMSS</span>
          </button>
          <div className="hero-copy">
            <p className="eyebrow">Identity assurance</p>
            <h1>Verify it is really you.</h1>
            <p>
              HMSS uses your device passkey, Windows Hello or fingerprint
              sensor. Your fingerprint never enters HMSS.
            </p>
          </div>
        </section>
        <section className="login-panel">
          <div className="login-card passkey-card">
            <ShieldCheck className="passkey-icon" />
            <p className="eyebrow">Second factor</p>
            <h2>
              {pending.hasPasskey
                ? "Verify fingerprint / passkey"
                : "Register fingerprint / passkey"}
            </h2>
            <p className="muted">
              Signed in as {pending.user.email} · {pending.user.role}
            </p>
            {error && <div className="error">{error}</div>}
            <button className="primary" onClick={() => usePasskey(false)} disabled={busy}>
              <ShieldCheck />
              {busy
                ? "Waiting for device…"
                : pending.hasPasskey
                  ? "Verify with device"
                  : "Register this device"}
            </button>
            {pending.hasPasskey && (
              <button type="button" className="register-device" onClick={() => usePasskey(true)} disabled={busy}>
                Register fingerprint/passkey on this device
              </button>
            )}
            <button onClick={() => setPending(null)}>
              Use another account
            </button>
          </div>
        </section>
      </div>
    );
  return (
    <div className="login-page">
      <section className="login-brand">
        <button
          type="button"
          className="brand login-home-logo"
          onClick={onHome}
          aria-label="Return to HMSS home"
        >
          <span className="brand-mark">
            <HeartPulse />
          </span>
          <span>HMSS</span>
        </button>
        <div className="hero-copy">
          <p className="eyebrow">Hospital Management & Sleep Sciences</p>
          <h1>
            Connected care.
            <br />
            Protected data.
          </h1>
          <p>
            A unified clinical workspace for hospital teams, diagnostics,
            patient journeys and secure operations.
          </p>
        </div>
        <div className="trust-row">
          <ShieldCheck />
          <span>Role-based access</span>
          <Activity />
          <span>Clinical workflow</span>
        </div>
      </section>
      <section className="login-panel">
        <form className="login-card" onSubmit={submit}>
          <button
            type="button"
            className="mobile-brand login-home-logo"
            onClick={onHome}
            aria-label="Return to HMSS home"
          >
            <HeartPulse /> HMSS
          </button>
          <p className="eyebrow">Secure workspace</p>
          <h2>Welcome back</h2>
          <p className="muted">Sign in using your assigned hospital account.</p>
          <label>
            Email address
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
            />
          </label>
          <label>
            Password
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
            />
          </label>
          {error && <div className="error">{error}</div>}
          <button className="primary" disabled={busy}>
            {busy ? "Signing in…" : "Sign in securely"}
            <ChevronRight />
          </button>
          <div className="google-login">
            <span>or continue with Google</span>
            {import.meta.env.VITE_GOOGLE_CLIENT_ID ? (
              <GoogleLogin
                onSuccess={googleSuccess}
                onError={() =>
                  setError("Google sign-in was cancelled or failed.")
                }
                useOneTap={false}
              />
            ) : (
              <button type="button" className="google-placeholder" onClick={()=>setError("Google login is visible but not configured yet. Add VITE_GOOGLE_CLIENT_ID to frontend/.env and GOOGLE_CLIENT_ID to backend/.env, then restart HMSS.")}>G&nbsp;&nbsp; Continue with Google</button>
            )}
          </div>
          <div className="demo">
            <span>Demonstration accounts</span>
            <div>
              {accounts.map((a) => (
                <button type="button" key={a[0]} onClick={() => choose(a)}>
                  {a[0]}
                </button>
              ))}
            </div>
            <small>Click a role, then sign in.</small>
          </div>
        </form>
      </section>
    </div>
  );
}

function Dashboard({ session, onLogout }) {
  const { token, user } = session;
  const [page, setPage] = useState("Overview");
  const [stats, setStats] = useState({});
  const [patients, setPatients] = useState([]);
  const [logs, setLogs] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [labOrders, setLabOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [claims, setClaims] = useState([]);
  const [psgStudies, setPsgStudies] = useState([]);
  const [reports, setReports] = useState([]);
  const [secureFiles, setSecureFiles] = useState([]);
  const [messages, setMessages] = useState([]);
  const [directory, setDirectory] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [adminData, setAdminData] = useState({
    overview: { summary: {}, activity: [], roles: [] },
    users: [],
    branches: [],
    controls: [],
    backups: [],
  });
  const [inpatientData, setInpatientData] = useState({
    overview: { summary: {} },
    wards: [],
    beds: [],
    admissions: [],
    emergency: [],
  });
  const [verified, setVerified] = useState(user.role !== "ADMIN");
  const [pagePermissions, setPagePermissions] = useState([]);
  const [sidebar, setSidebar] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  async function load() {
    try {
      const access = await request("/api/access/me", token);
      setPagePermissions(access.pages || []);
      const [dashboard, patientData, appointmentData, doctorData] =
        await Promise.all([
          request("/api/dashboard", token),
          request("/api/patients", token, {}, verified),
          request("/api/appointments", token, {}, verified),
          request("/api/users/doctors", token),
        ]);
      setStats(dashboard.stats);
      setPatients(patientData.patients);
      setAppointments(appointmentData.appointments);
      setDoctors(doctorData.doctors);
      if (["ADMIN", "DOCTOR", "NURSE"].includes(user.role))
        setConsultations(
          (await request("/api/consultations", token, {}, verified))
            .consultations,
        );
      if (["ADMIN", "DOCTOR", "NURSE", "LAB"].includes(user.role))
        setLabOrders((await request("/api/lab-orders", token)).labOrders);
      if (["ADMIN", "PHARMACY", "DOCTOR"].includes(user.role)) {
        setInventory(
          (await request("/api/pharmacy/inventory", token)).inventory,
        );
        setPrescriptions(
          (await request("/api/pharmacy/prescriptions", token)).prescriptions,
        );
      }
      if (["ADMIN", "BILLING", "DOCTOR"].includes(user.role))
        setInvoices((await request("/api/billing/invoices", token)).invoices);
      if (["ADMIN", "BILLING"].includes(user.role))
        setClaims((await request("/api/insurance/claims", token)).claims);
      if (["ADMIN", "DOCTOR", "LAB"].includes(user.role))
        setPsgStudies(
          (await request("/api/psg/studies", token, {}, verified)).studies,
        );
      if (["ADMIN", "DOCTOR", "LAB"].includes(user.role))
        setReports(
          (await request("/api/reports", token, {}, verified)).reports,
        );
      setSecureFiles((await request("/api/files", token)).files);
      setMessages((await request("/api/messages", token)).messages);
      setDirectory((await request("/api/users/directory", token)).users);
      setNotifications(
        (await request("/api/notifications", token)).notifications,
      );
      if (user.role === "ADMIN") {
        const [overviewData, userData, branchData, controlData, backupData] =
          await Promise.all([
            request("/api/admin/overview", token),
            request("/api/admin/users", token),
            request("/api/admin/branches", token),
            request("/api/admin/compliance", token),
            request("/api/admin/backups", token),
          ]);
        setAdminData({
          overview: overviewData,
          users: userData.users,
          branches: branchData.branches,
          controls: controlData.controls,
          backups: backupData.backups,
        });
      }
      if (["ADMIN", "DOCTOR", "NURSE"].includes(user.role)) {
        const [ipOverview, wardData, bedData, admissionData, erData] =
          await Promise.all([
            request("/api/inpatient/overview", token),
            request("/api/inpatient/wards", token),
            request("/api/inpatient/beds", token),
            request("/api/inpatient/admissions", token, {}, verified),
            request("/api/emergency/visits", token, {}, verified),
          ]);
        setInpatientData({
          overview: ipOverview,
          wards: wardData.wards,
          beds: bedData.beds,
          admissions: admissionData.admissions,
          emergency: erData.visits,
        });
      }
      if (user.role === "ADMIN")
        setLogs((await request("/api/audit", token)).logs);
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    load();
  }, [verified]);
  async function verify() {
    const code = window.prompt("Enter demonstration OTP (123456)");
    if (!code) return;
    try {
      await request("/api/verification/doctor", token, {
        method: "POST",
        body: JSON.stringify({ code }),
      });
      setVerified(true);
    } catch (e) {
      setError(e.message);
    }
  }
  async function createPatient(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await request("/api/patients", token, {
        method: "POST",
        body: JSON.stringify(body),
      });
      setShowForm(false);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function createAppointment(event) {
    event.preventDefault();
    const form = event.currentTarget;
    try {
      await request("/api/appointments", token, {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      form.reset();
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function changeAppointment(id, status) {
    try {
      await request(`/api/appointments/${id}/status`, token, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function createConsultation(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const f = Object.fromEntries(new FormData(form));
    const body = {
      ...f,
      prescriptions: f.medicine
        ? [
            {
              medicine: f.medicine,
              dosage: f.dosage,
              frequency: f.frequency,
              duration: f.duration,
              instructions: f.instructions,
            },
          ]
        : [],
      labOrders: f.testName
        ? [
            {
              testName: f.testName,
              priority: f.priority,
              indication: f.indication,
            },
          ]
        : [],
    };
    try {
      await request(
        "/api/consultations",
        token,
        { method: "POST", body: JSON.stringify(body) },
        verified,
      );
      form.reset();
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function completeConsultation(id) {
    try {
      await request(
        `/api/consultations/${id}/complete`,
        token,
        { method: "PATCH", body: "{}" },
        verified,
      );
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function updateLabOrder(id, status, resultSummary = "") {
    try {
      await request(`/api/lab-orders/${id}`, token, {
        method: "PATCH",
        body: JSON.stringify({ status, resultSummary }),
      });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function addInventory(e) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await request("/api/pharmacy/inventory", token, {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      form.reset();
      await load();
    } catch (x) {
      setError(x.message);
    }
  }
  async function dispense(prescriptionId, inventoryId) {
    const quantity = window.prompt("Quantity to dispense", "1");
    if (!inventoryId || !quantity) return;
    try {
      await request("/api/pharmacy/dispense", token, {
        method: "POST",
        body: JSON.stringify({ prescriptionId, inventoryId, quantity }),
      });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function createInvoice(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form));
    const body = {
      patientId: f.patientId,
      tax: f.tax,
      discount: f.discount,
      items: [
        {
          itemType: f.itemType,
          description: f.description,
          quantity: f.quantity,
          unitPrice: f.unitPrice,
        },
      ],
    };
    try {
      await request("/api/billing/invoices", token, {
        method: "POST",
        body: JSON.stringify(body),
      });
      form.reset();
      await load();
    } catch (x) {
      setError(x.message);
    }
  }
  async function recordPayment(invoiceId, total, paid) {
    const amount = window.prompt(
      "Payment amount",
      String(Number(total) - Number(paid)),
    );
    if (!amount) return;
    const method = window.prompt("Method: Cash, Card, UPI or Bank", "Cash");
    try {
      await request("/api/billing/payments", token, {
        method: "POST",
        body: JSON.stringify({ invoiceId, amount, method }),
      });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function createClaim(e) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await request("/api/insurance/claims", token, {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      form.reset();
      await load();
    } catch (x) {
      setError(x.message);
    }
  }
  async function updateClaim(id, status) {
    try {
      await request(`/api/insurance/claims/${id}`, token, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function uploadPsg(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = new FormData(form);
    try {
      const response = await fetch(`${API}/api/psg/studies`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "X-Doctor-Verified": String(verified),
        },
        body,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Upload failed");
      form.reset();
      await load();
    } catch (x) {
      setError(x.message);
    }
  }
  async function analyzePsg(id) {
    try {
      await request(
        `/api/psg/studies/${id}/analyze`,
        token,
        { method: "POST", body: "{}" },
        verified,
      );
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function createReport(e) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await request(
        "/api/reports",
        token,
        {
          method: "POST",
          body: JSON.stringify(Object.fromEntries(new FormData(form))),
        },
        verified,
      );
      form.reset();
      await load();
    } catch (x) {
      setError(x.message);
    }
  }
  async function approveReport(id) {
    try {
      await request(
        `/api/reports/${id}/approve`,
        token,
        { method: "PATCH", body: "{}" },
        verified,
      );
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function uploadSecureFile(e) {
    e.preventDefault();
    const form = e.currentTarget,
      body = new FormData(form);
    try {
      const response = await fetch(`${API}/api/files`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Upload failed");
      form.reset();
      await load();
    } catch (x) {
      setError(x.message);
    }
  }
  async function transferFile(fileId, recipientId, message) {
    try {
      await request(`/api/files/${fileId}/transfer`, token, {
        method: "POST",
        body: JSON.stringify({ recipientId, message }),
      });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function sendMessage(e) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await request("/api/messages", token, {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      form.reset();
      await load();
    } catch (x) {
      setError(x.message);
    }
  }
  async function createAdminUser(e) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await request("/api/admin/users", token, {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      form.reset();
      await load();
    } catch (x) {
      setError(x.message);
    }
  }
  async function toggleUser(id, active) {
    try {
      await request(`/api/admin/users/${id}`, token, {
        method: "PATCH",
        body: JSON.stringify({ active }),
      });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function createBranch(e) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await request("/api/admin/branches", token, {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      form.reset();
      await load();
    } catch (x) {
      setError(x.message);
    }
  }
  async function updateControl(id, status, evidence) {
    try {
      await request(`/api/admin/compliance/${id}`, token, {
        method: "PATCH",
        body: JSON.stringify({ status, evidence }),
      });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function admitPatient(e) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await request("/api/inpatient/admissions", token, {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      form.reset();
      await load();
    } catch (x) {
      setError(x.message);
    }
  }
  async function transferBed(admissionId, toBedId, reason) {
    try {
      await request(
        `/api/inpatient/admissions/${admissionId}/transfer`,
        token,
        { method: "POST", body: JSON.stringify({ toBedId, reason }) },
      );
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function recordObservation(e, admissionId) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await request(
        `/api/inpatient/admissions/${admissionId}/observations`,
        token,
        {
          method: "POST",
          body: JSON.stringify(Object.fromEntries(new FormData(form))),
        },
      );
      form.reset();
      await load();
    } catch (x) {
      setError(x.message);
    }
  }
  async function dischargeAdmission(id, summary, instructions) {
    try {
      await request(
        `/api/inpatient/admissions/${id}/discharge`,
        token,
        { method: "PATCH", body: JSON.stringify({ summary, instructions }) },
        verified,
      );
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function createEmergency(e) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await request("/api/emergency/visits", token, {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      form.reset();
      await load();
    } catch (x) {
      setError(x.message);
    }
  }
  async function updateEmergency(id, status) {
    try {
      await request(`/api/emergency/visits/${id}`, token, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await load();
    } catch (e) {
      setError(e.message);
    }
  }
  const roleNavigation = {
    ADMIN: navigation.map(([name]) => name),
    DOCTOR: [
      "Overview",
      "Patients",
      "Appointments",
      "Inpatient & ER",
      "Clinical",
      "Laboratory",
      "PSG Studies",
      "PSG Analytics",
      "HFT Clinical Review",
      "Sleep Disorder Analytics",
      "Reports",
      "Secure Files",
      "Messages",
      "Secure Exchange",
    ],
    NURSE: [
      "Overview",
      "Patients",
      "Appointments",
      "Inpatient & ER",
      "Clinical",
      "Laboratory",
      "Secure Files",
      "Messages",
    ],
    LAB: [
      "Overview",
      "Patients",
      "Laboratory",
      "PSG Studies",
      "HFT Clinical Review",
      "Sleep Disorder Analytics",
      "Reports",
      "Secure Files",
      "Messages",
    ],
    PHARMACY: ["Overview", "Pharmacy", "Secure Files", "Messages"],
    BILLING: [
      "Overview",
      "Billing",
      "Insurance",
      "Claims & TPA",
      "Patient Finance",
      "Secure Files",
      "Messages",
    ],
    INSURANCE: [
      "Overview",
      "Insurance",
      "Claims & TPA",
      "Secure Files",
      "Messages",
    ],
    TPA: ["Overview", "Claims & TPA", "Secure Files", "Messages"],
  };
  const configuredPages = pagePermissions
    .filter((x) => x.allowed)
    .map((x) => x.label);
  const allowedPages = configuredPages.length
    ? configuredPages
    : roleNavigation[user.role] || ["Overview"];
  const visibleNav = navigation.filter(([name]) => allowedPages.includes(name));
  const initials = user.name
    .split(" ")
    .map((x) => x[0])
    .slice(0, 2)
    .join("");
  return (
    <div className="shell">
      <aside className={sidebar ? "sidebar open" : "sidebar"}>
        <div className="side-brand">
          <span className="brand-mark">
            <HeartPulse />
          </span>
          <div>
            <b>HMSS</b>
            <small>Enterprise Suite</small>
          </div>
          <button className="close" onClick={() => setSidebar(false)}>
            <X />
          </button>
        </div>
        <nav>
          {visibleNav.map(([name, Icon]) => (
            <button
              className={page === name ? "active" : ""}
              key={name}
              onClick={() => {
                setPage(name);
                setSidebar(false);
              }}
            >
              <Icon />
              {name}
            </button>
          ))}
        </nav>
        <div className="side-user">
          <span>{initials}</span>
          <div>
            <b>{user.name}</b>
            <small>{user.role}</small>
          </div>
          <button onClick={onLogout}>
            <LogOut />
          </button>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <button className="menu" onClick={() => setSidebar(true)}>
            <Menu />
          </button>
          <div>
            <h1>{page}</h1>
            <p>HMSS Central Hospital · Main Branch</p>
          </div>
          <div className="top-actions">
            <button className="all-modules" onClick={() => setSidebar(true)} title="Open all modules"><Menu/>All modules</button>
            <span className="role-badge">{user.role}</span>
            {user.role !== "ADMIN" && (
              <button className="verified">
                <ShieldCheck />
                Passkey verified
              </button>
            )}
            <span className="avatar">{initials}</span>
          </div>
        </header>
        <div className="content">
          {error && (
            <div className="error banner">
              {error}
              <button onClick={() => setError("")}>
                <X />
              </button>
            </div>
          )}
          {page === "Overview" && (
            <Overview
              stats={stats}
              patients={patients}
              user={user}
              setPage={setPage}
            />
          )}
          {page === "Patients" && (
            <Patients
              patients={patients}
              user={user}
              setShowForm={setShowForm}
            />
          )}
          {page === "Appointments" && (
            <Appointments
              appointments={appointments}
              patients={patients}
              doctors={doctors}
              user={user}
              createAppointment={createAppointment}
              changeAppointment={changeAppointment}
            />
          )}
          {page === "Clinical" && (
            <Clinical
              consultations={consultations}
              appointments={appointments}
              patients={patients}
              user={user}
              verified={verified}
              createConsultation={createConsultation}
              completeConsultation={completeConsultation}
            />
          )}
          {page === "Laboratory" && (
            <Laboratory
              orders={labOrders}
              user={user}
              updateLabOrder={updateLabOrder}
            />
          )}
          {page === "Pharmacy" && (
            <Pharmacy
              inventory={inventory}
              prescriptions={prescriptions}
              user={user}
              addInventory={addInventory}
              dispense={dispense}
            />
          )}
          {page === "Billing" && (
            <Billing
              invoices={invoices}
              patients={patients}
              user={user}
              createInvoice={createInvoice}
              recordPayment={recordPayment}
            />
          )}
          {page === "Insurance" && (
            <Insurance
              claims={claims}
              invoices={invoices}
              user={user}
              createClaim={createClaim}
              updateClaim={updateClaim}
            />
          )}
          {page === "Claims & TPA" && (
            <ClaimsWorkspace
              token={token}
              user={user}
              patients={patients}
              invoices={invoices}
            />
          )}
          {page === "Patient Finance" && (
            <PatientFinanceWorkspace
              token={token}
              user={user}
              patients={patients}
              invoices={invoices}
            />
          )}
          {page === "PSG Studies" && (
            <PsgDashboard
                studies={psgStudies}
                patients={patients}
                user={user}
                verified={verified}
                uploadPsg={uploadPsg}
                analyzePsg={analyzePsg}
                api={API}
                token={token}
            />
          )}
          {page === "PSG Analytics" && <PsgProAnalytics studies={psgStudies} user={user} />}
          {page === "HFT Clinical Review" && <HftClinicalReview api={API} token={token} user={user} />}
          {page === "Sleep Disorder Analytics" && <SleepDisorderAnalytics studies={psgStudies} user={user} />}
          {page === "Reports" && (
            <ReportsWorkspace
              reports={reports}
              patients={patients}
              studies={psgStudies}
              user={user}
              verified={verified}
              createReport={createReport}
              approveReport={approveReport}
              api={API}
              token={token}
            />
          )}
          {page === "Secure Files" && (
            <FilesWorkspace
              files={secureFiles}
              patients={patients}
              directory={directory}
              uploadFile={uploadSecureFile}
              transferFile={transferFile}
              api={API}
              token={token}
            />
          )}
          {page === "Messages" && (
            <MessagesWorkspace
              messages={messages}
              directory={directory}
              notifications={notifications}
              user={user}
              sendMessage={sendMessage}
            />
          )}
          {page === "Secure Exchange" && (
            <SecureExchange api={API} token={token} user={user} files={secureFiles} directory={directory} patients={patients}/>
          )}
          {page === "Video Consultations" && <VideoConsultation api={API} token={token} user={user} patients={patients}/>} 
          {page === "Interoperability" && <Interoperability api={API} token={token} user={user}/>} 
          {page === "Admin Console" && (
            <AdminConsole
              data={adminData}
              createUser={createAdminUser}
              toggleUser={toggleUser}
              createBranch={createBranch}
              updateControl={updateControl}
              token={token}
              api={API}
            />
          )}
          {page === "Access Control" && user.role === "ADMIN" && <PageAccess token={token} api={API}/>} 
          {page === "Inpatient & ER" && (
            <InpatientWorkspace
              data={inpatientData}
              patients={patients}
              doctors={doctors}
              user={user}
              verified={verified}
              admitPatient={admitPatient}
              transferBed={transferBed}
              recordObservation={recordObservation}
              dischargeAdmission={dischargeAdmission}
              createEmergency={createEmergency}
              updateEmergency={updateEmergency}
            />
          )}
          {page === "Audit logs" && <Audit logs={logs} />}
          {![
            "Overview",
            "Admin Console",
            "Access Control",
            "Patients",
            "Appointments",
            "Inpatient & ER",
            "Clinical",
            "Laboratory",
            "PSG Studies",
            "PSG Analytics",
            "HFT Clinical Review",
            "Sleep Disorder Analytics",
            "Reports",
            "Secure Files",
            "Pharmacy",
            "Billing",
            "Insurance",
            "Claims & TPA",
            "Patient Finance",
            "Messages",
            "Secure Exchange",
            "Video Consultations",
            "Interoperability",
            "Audit logs",
          ].includes(page) && <ComingSoon page={page} />}
        </div>
      </main>
      {sidebar && <div className="overlay" onClick={() => setSidebar(false)} />}
      {showForm && (
        <PatientModal
          onClose={() => setShowForm(false)}
          onSubmit={createPatient}
        />
      )}
    </div>
  );
}

function Overview({ stats, patients, user, setPage }) {
  const cards = [
    [Users, "Registered patients", stats.patients, "+8 this week"],
    [
      CalendarDays,
      "Appointments today",
      stats.appointmentsToday,
      "4 awaiting check-in",
    ],
    [ClipboardList, "Pending reports", stats.pendingReports, "3 marked urgent"],
    [
      BedDouble,
      "Bed occupancy",
      `${stats.occupiedBeds || 0}%`,
      "42 beds available",
    ],
  ];
  return (
    <>
      <section className="welcome">
        <div>
          <p className="eyebrow">Friday, 10 July 2026</p>
          <h2>Good afternoon, {user.name.split(" ")[0]}</h2>
          <p>Here is today’s operational and clinical overview.</p>
        </div>
        <button className="primary" onClick={() => setPage("Patients")}>
          <Users />
          Open patient registry
        </button>
      </section>
      <section className="kpis">
        {cards.map(([Icon, label, value, note]) => (
          <article key={label}>
            <span>
              <Icon />
            </span>
            <div>
              <p>{label}</p>
              <strong>{value ?? "—"}</strong>
              <small>{note}</small>
            </div>
          </article>
        ))}
      </section>
      <section className="two-col">
        <article className="card">
          <div className="card-head">
            <div>
              <h3>Recent patients</h3>
              <p>Latest patient activity</p>
            </div>
            <button onClick={() => setPage("Patients")}>View all</button>
          </div>
          <PatientTable patients={patients.slice(0, 4)} />
        </article>
        <article className="card">
          <div className="card-head">
            <div>
              <h3>Care workflow</h3>
              <p>Today’s hospital journey</p>
            </div>
          </div>
          <div className="workflow">
            {[
              "Registration",
              "Consultation",
              "Laboratory",
              "Pharmacy",
              "Billing",
            ].map((x, i) => (
              <div key={x}>
                <span>{i + 1}</span>
                <div>
                  <b>{x}</b>
                  <small>{[12, 9, 7, 5, 4][i]} active cases</small>
                </div>
                <ChevronRight />
              </div>
            ))}
          </div>
        </article>
      </section>
    </>
  );
}

function Patients({ patients, user, setShowForm }) {
  return (
    <article className="card">
      <div className="card-head">
        <div>
          <h3>Patient registry</h3>
          <p>
            Patient identity is masked according to role and verification
            status.
          </p>
        </div>
        {user.role === "ADMIN" && (
          <button className="primary small" onClick={() => setShowForm(true)}>
            <Plus />
            Register patient
          </button>
        )}
      </div>
      <div className="search">
        <Search />
        <input placeholder="Search patient ID or status" />
      </div>
      <PatientTable patients={patients} />
    </article>
  );
}
function Appointments({
  appointments,
  patients,
  doctors,
  user,
  createAppointment,
  changeAppointment,
}) {
  const canCreate = ["ADMIN", "DOCTOR", "NURSE"].includes(user.role);
  return (
    <section className="appointment-grid">
      {canCreate && (
        <article className="card">
          <div className="card-head">
            <div>
              <h3>Book appointment</h3>
              <p>Schedule a patient with an available doctor.</p>
            </div>
          </div>
          <form className="appointment-form" onSubmit={createAppointment}>
            <label>
              Patient
              <select name="patientId" required>
                <option value="">Select patient</option>
                {patients.map((p) => (
                  <option value={p.id} key={p.id}>
                    {p.id} · {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Doctor
              <select name="doctorId" required>
                <option value="">Select doctor</option>
                {doctors.map((d) => (
                  <option value={d.id} key={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Date
              <input name="date" type="date" required />
            </label>
            <label>
              Time
              <input name="time" type="time" required />
            </label>
            <label>
              Type
              <select name="type">
                <option>Consultation</option>
                <option>Follow-up</option>
                <option>Sleep Study</option>
                <option>Emergency</option>
              </select>
            </label>
            <label>
              Reason
              <input name="reason" placeholder="Reason for appointment" />
            </label>
            <button className="primary">
              <CalendarDays />
              Book appointment
            </button>
          </form>
        </article>
      )}
      <article className="card appointment-list">
        <div className="card-head">
          <div>
            <h3>Appointment schedule</h3>
            <p>{appointments.length} appointments in the current schedule.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date & time</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Type</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.id}>
                  <td>
                    <b>
                      {new Date(
                        `${String(a.appointment_date).slice(0, 10)}T${a.appointment_time}`,
                      ).toLocaleDateString()}
                    </b>
                    <small>{String(a.appointment_time).slice(0, 5)}</small>
                  </td>
                  <td>
                    <b>{a.patient_name}</b>
                    <small>{a.patient_id}</small>
                  </td>
                  <td>{a.doctor_name}</td>
                  <td>{a.type}</td>
                  <td>
                    {canCreate ? (
                      <select
                        className="status-select"
                        value={a.status}
                        onChange={(e) =>
                          changeAppointment(a.id, e.target.value)
                        }
                      >
                        {[
                          "Scheduled",
                          "Checked In",
                          "In Consultation",
                          "Completed",
                          "Cancelled",
                          "No Show",
                        ].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="status">{a.status}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!appointments.length && (
            <div className="empty">No appointments booked yet.</div>
          )}
        </div>
      </article>
    </section>
  );
}
function Clinical({
  consultations,
  appointments,
  patients,
  user,
  verified,
  createConsultation,
  completeConsultation,
}) {
  return (
    <section className="clinical-layout">
      {user.role === "DOCTOR" && (
        <article className="card">
          <div className="card-head">
            <div>
              <h3>New consultation</h3>
              <p>
                {verified
                  ? "Doctor identity verified"
                  : "Verify your identity in the top bar before saving."}
              </p>
            </div>
          </div>
          <form className="clinical-form" onSubmit={createConsultation}>
            <h4>Encounter</h4>
            <div className="form-grid">
              <label>
                Patient
                <select name="patientId" required>
                  <option value="">Select patient</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} · {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Linked appointment
                <select name="appointmentId">
                  <option value="">None</option>
                  {appointments
                    .filter(
                      (a) => !["Completed", "Cancelled"].includes(a.status),
                    )
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.patient_id} ·{" "}
                        {String(a.appointment_date).slice(0, 10)}
                      </option>
                    ))}
                </select>
              </label>
              <label className="wide">
                Chief complaint
                <textarea name="chiefComplaint" required />
              </label>
            </div>
            <h4>Vitals</h4>
            <div className="vitals-grid">
              <label>
                BP systolic
                <input name="systolic" type="number" />
              </label>
              <label>
                BP diastolic
                <input name="diastolic" type="number" />
              </label>
              <label>
                Heart rate
                <input name="heartRate" type="number" />
              </label>
              <label>
                Temp °C
                <input name="temperature" type="number" step=".1" />
              </label>
              <label>
                SpO₂ %<input name="spo2" type="number" />
              </label>
              <label>
                Weight kg
                <input name="weight" type="number" step=".1" />
              </label>
            </div>
            <h4>Assessment</h4>
            <div className="form-grid">
              <label className="wide">
                Diagnosis
                <textarea name="diagnosis" />
              </label>
              <label className="wide">
                Clinical notes
                <textarea name="clinicalNotes" />
              </label>
              <label>
                Follow-up date
                <input name="followUpDate" type="date" />
              </label>
            </div>
            <h4>Prescription</h4>
            <div className="form-grid">
              <label>
                Medicine
                <input name="medicine" />
              </label>
              <label>
                Dosage
                <input name="dosage" placeholder="e.g. 500 mg" />
              </label>
              <label>
                Frequency
                <input name="frequency" placeholder="e.g. twice daily" />
              </label>
              <label>
                Duration
                <input name="duration" placeholder="e.g. 5 days" />
              </label>
              <label className="wide">
                Instructions
                <input name="instructions" />
              </label>
            </div>
            <h4>Laboratory order</h4>
            <div className="form-grid">
              <label>
                Test
                <input name="testName" placeholder="e.g. Polysomnography" />
              </label>
              <label>
                Priority
                <select name="priority">
                  <option>Routine</option>
                  <option>Urgent</option>
                  <option>STAT</option>
                </select>
              </label>
              <label className="wide">
                Clinical indication
                <input name="indication" />
              </label>
            </div>
            <button className="primary" disabled={!verified}>
              <HeartPulse />
              Save consultation
            </button>
          </form>
        </article>
      )}
      <article className="card">
        <div className="card-head">
          <div>
            <h3>Clinical encounters</h3>
            <p>Consultations stored in the permanent medical record.</p>
          </div>
        </div>
        <div className="encounter-list">
          {consultations.map((c) => (
            <div key={c.id}>
              <span>
                <HeartPulse />
              </span>
              <div>
                <b>
                  {c.patient_name} · {c.patient_id}
                </b>
                <p>{c.chief_complaint}</p>
                <small>
                  {c.diagnosis || "Assessment pending"} ·{" "}
                  {new Date(c.created_at).toLocaleString()}
                </small>
              </div>
              <div className="encounter-action">
                <span
                  className={`status ${c.status === "Completed" ? "active" : "scheduled"}`}
                >
                  {c.status}
                </span>
                {user.role === "DOCTOR" && c.status !== "Completed" && (
                  <button onClick={() => completeConsultation(c.id)}>
                    Complete
                  </button>
                )}
              </div>
            </div>
          ))}
          {!consultations.length && (
            <div className="empty">No consultations recorded yet.</div>
          )}
        </div>
      </article>
    </section>
  );
}
function Laboratory({ orders, user, updateLabOrder }) {
  return (
    <article className="card">
      <div className="card-head">
        <div>
          <h3>Laboratory orders</h3>
          <p>Track collection, processing and clinical results.</p>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Test</th>
              <th>Priority</th>
              <th>Ordered by</th>
              <th>Status / result</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>
                  <b>{o.patient_name}</b>
                  <small>{o.patient_id}</small>
                </td>
                <td>{o.test_name}</td>
                <td>
                  <span className={`priority ${o.priority.toLowerCase()}`}>
                    {o.priority}
                  </span>
                </td>
                <td>{o.doctor_name}</td>
                <td>
                  {user.role === "LAB" ? (
                    <div className="lab-update">
                      <select
                        value={o.status}
                        onChange={(e) =>
                          updateLabOrder(o.id, e.target.value, o.result_summary)
                        }
                      >
                        {[
                          "Ordered",
                          "Sample Collected",
                          "Processing",
                          "Completed",
                          "Cancelled",
                        ].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => {
                          const result = window.prompt(
                            "Enter result summary",
                            o.result_summary || "",
                          );
                          if (result !== null)
                            updateLabOrder(o.id, o.status, result);
                        }}
                      >
                        Result
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="status">{o.status}</span>
                      <small>{o.result_summary}</small>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!orders.length && (
          <div className="empty">No laboratory orders available.</div>
        )}
      </div>
    </article>
  );
}
function PatientTable({ patients }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Patient ID</th>
            <th>Patient</th>
            <th>Age / Gender</th>
            <th>Clinical reason</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((p) => (
            <tr key={p.id}>
              <td>
                <b className="patient-id">{p.id}</b>
              </td>
              <td>
                <b>{p.name}</b>
                <small>{p.phone}</small>
              </td>
              <td>
                {p.age} · {p.gender}
              </td>
              <td>{p.condition}</td>
              <td>
                <span className={`status ${p.status.toLowerCase()}`}>
                  {p.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!patients.length && (
        <div className="empty">No patients available for this account.</div>
      )}
    </div>
  );
}
function Audit({ logs }) {
  return (
    <article className="card">
      <div className="card-head">
        <div>
          <h3>Security audit trail</h3>
          <p>Recent protected actions within HMSS.</p>
        </div>
      </div>
      <div className="audit-list">
        {logs.map((log) => (
          <div key={log.id}>
            <span>
              <ShieldCheck />
            </span>
            <div>
              <b>{log.action.replaceAll("_", " ")}</b>
              <p>
                {log.actor} · {log.role} {log.details && `· ${log.details}`}
              </p>
            </div>
            <time>{new Date(log.time).toLocaleString()}</time>
          </div>
        ))}
      </div>
    </article>
  );
}
function ComingSoon({ page }) {
  return (
    <article className="card coming">
      <span>
        <Activity />
      </span>
      <h2>{page} module</h2>
      <p>
        The shared navigation and access foundation is ready. This module will
        be connected in the next HMSS development phase.
      </p>
    </article>
  );
}
function PatientModal({ onClose, onSubmit }) {
  return (
    <div className="modal-bg">
      <form className="modal" onSubmit={onSubmit}>
        <div className="card-head">
          <div>
            <h3>Register a patient</h3>
            <p>Create a permanent protected HMSS patient record.</p>
          </div>
          <button type="button" onClick={onClose}>
            <X />
          </button>
        </div>
        <div className="form-grid">
          <label>
            Full name
            <input name="name" required />
          </label>
          <label>
            Age
            <input name="age" type="number" min="0" max="125" required />
          </label>
          <label>
            Gender
            <select name="gender" required>
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
            </select>
          </label>
          <label>
            Phone
            <input name="phone" />
          </label>
          <label>
            Email
            <input name="email" type="email" />
          </label>
          <label>
            Blood group
            <select name="bloodGroup">
              <option value="">Unknown</option>
              <option>A+</option>
              <option>A-</option>
              <option>B+</option>
              <option>B-</option>
              <option>AB+</option>
              <option>AB-</option>
              <option>O+</option>
              <option>O-</option>
            </select>
          </label>
          <label className="wide">
            Address
            <input name="address" />
          </label>
          <label className="wide">
            Reason for visit
            <input name="condition" required />
          </label>
        </div>
        <div className="modal-actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary">Create patient record</button>
        </div>
      </form>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(() =>
    JSON.parse(localStorage.getItem("hmss_session") || "null"),
  );
  const [entry, setEntry] = useState("intro");

  function login(data) {
    localStorage.setItem("hmss_session", JSON.stringify(data));
    setSession(data);
    setEntry("dashboard");
  }

  function logout() {
    localStorage.removeItem("hmss_session");
    setSession(null);
    setEntry("home");
  }

  if (entry === "intro") {
    return (
      <BrandIntro onComplete={() => setEntry(session ? "dashboard" : "home")} />
    );
  }

  if (session && entry === "dashboard") {
    return <Dashboard session={session} onLogout={logout} />;
  }

  if (entry === "home") {
    return <PublicHome onLogin={() => setEntry("login")} />;
  }

  if (session) {
    return <Dashboard session={session} onLogout={logout} />;
  }

  return <Login onLogin={login} onHome={() => setEntry("home")} />;
}
