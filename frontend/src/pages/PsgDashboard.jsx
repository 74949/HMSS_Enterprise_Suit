import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AudioWaveform as Waveform,
  ChevronLeft,
  Download,
  FileUp,
  Play,
  Plus,
  ShieldCheck,
} from "lucide-react";
import PsgProAnalytics from "../components/PsgProAnalytics.jsx";

async function apiJson(url, token, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

export function PsgDashboard(props) {
  const [selected, setSelected] = useState(null);
  if (selected)
    return (
      <EdfViewer study={selected} onBack={() => setSelected(null)} {...props} />
    );
  const {
    studies,
    patients,
    user,
    verified,
    uploadPsg,
    analyzePsg,
    api,
    token,
  } = props;
  return (
    <section className="psg-layout">
      {user.role === "DOCTOR" && (
        <article className="card">
          <div className="card-head">
            <div>
              <h3>Upload sleep study</h3>
              <p>Secure EDF intake or PSG CSV analysis.</p>
            </div>
          </div>
          <form className="compact-form" onSubmit={uploadPsg}>
            <label>
              Patient
              <select name="patientId" required>
                <option value="">Select</option>
                {patients.map((p) => (
                  <option value={p.id} key={p.id}>
                    {p.id} · {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Study type
              <select name="studyType">
                <option>Diagnostic PSG</option>
                <option>Split-night PSG</option>
                <option>CPAP titration</option>
                <option>Home sleep test</option>
              </select>
            </label>
            <label>
              Study date
              <input name="studyDate" type="date" required />
            </label>
            <label className="wide file-field">
              EDF or CSV
              <input name="file" type="file" accept=".edf,.csv" required />
            </label>
            <button className="primary" disabled={!verified}>
              <FileUp />
              {verified ? "Upload study" : "Verify doctor identity first"}
            </button>
          </form>
          <div className="clinical-warning">
            <ShieldCheck />
            <p>
              Automated results and waveform tools are decision support only. A
              qualified sleep clinician must review the complete recording.
            </p>
          </div>
        </article>
      )}
      <article className="card psg-studies">
        <div className="card-head">
          <div>
            <h3>PSG studies</h3>
            <p>Integrity-tracked recordings and biomarkers.</p>
          </div>
        </div>
        <div className="study-list">
          {studies.map((s) => (
            <div className="study-card" key={s.id}>
              <div className="study-title">
                <span>
                  <Activity />
                </span>
                <div>
                  <b>{s.study_number}</b>
                  <p>
                    {s.patient_name} · {s.patient_id}
                  </p>
                </div>
                <em>{s.status}</em>
              </div>
              <div className="metric-row">
                <Metric label="AHI" value={s.ahi} />
                <Metric label="ODI" value={s.odi} />
                <Metric
                  label="Sleep efficiency"
                  value={
                    s.sleep_efficiency == null
                      ? null
                      : `${Number(s.sleep_efficiency).toFixed(1)}%`
                  }
                />
                <Metric
                  label="Min SpO₂"
                  value={s.minimum_spo2 == null ? null : `${s.minimum_spo2}%`}
                />
              </div>
              <div className="study-meta">
                <span>
                  {s.file_type} · {(Number(s.file_size) / 1048576).toFixed(2)}{" "}
                  MB
                </span>
                <span>
                  {s.signal_count
                    ? `${s.signal_count} signals`
                    : s.severity || "Awaiting analysis"}
                </span>
              </div>
              <div className="study-actions">
                {s.file_type === "EDF" && (
                  <button onClick={() => setSelected(s)}>
                    <Waveform />
                    Open viewer
                  </button>
                )}
                {user.role === "DOCTOR" &&
                  s.file_type === "CSV" &&
                  s.status !== "Analyzed" && (
                    <button onClick={() => analyzePsg(s.id)}>
                      Analyse CSV
                    </button>
                  )}
                {["ADMIN", "DOCTOR"].includes(user.role) && (
                  <button
                    onClick={() =>
                      download(
                        `${api}/api/psg/studies/${s.id}/download`,
                        token,
                        s.original_filename,
                      )
                    }
                  >
                    <Download />
                    Source
                  </button>
                )}
              </div>
            </div>
          ))}
          {!studies.length && (
            <div className="empty">No PSG studies uploaded.</div>
          )}
        </div>
      </article>
    </section>
  );
}

function EdfViewer({ study, onBack, user, verified, api, token }) {
  const [channels, setChannels] = useState([]),
    [channel, setChannel] = useState("0"),
    [start, setStart] = useState(0),
    [duration, setDuration] = useState(30),
    [signal, setSignal] = useState(null),
    [annotations, setAnnotations] = useState([]),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(false);
  async function loadChannels() {
    try {
      const [c, a] = await Promise.all([
        apiJson(`${api}/api/psg/studies/${study.id}/channels`, token),
        apiJson(`${api}/api/psg/studies/${study.id}/annotations`, token),
      ]);
      setChannels(c.channels);
      setAnnotations(a.annotations);
      if (c.channels.length) setChannel(String(c.channels[0].channel_index));
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    loadChannels();
  }, [study.id]);
  async function loadSignal() {
    setLoading(true);
    setError("");
    try {
      setSignal(
        await apiJson(
          `${api}/api/psg/studies/${study.id}/signals/${channel}?start=${start}&duration=${duration}&maxPoints=4000`,
          token,
        ),
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (channels.length) loadSignal();
  }, [channel]);
  async function addAnnotation(e) {
    e.preventDefault();
    const form = e.currentTarget,
      f = Object.fromEntries(new FormData(form));
    try {
      await apiJson(`${api}/api/psg/studies/${study.id}/annotations`, token, {
        method: "POST",
        headers: { "X-Doctor-Verified": String(verified) },
        body: JSON.stringify({ ...f, channelIndex: Number(channel) }),
      });
      form.reset();
      await loadChannels();
    } catch (x) {
      setError(x.message);
    }
  }
  const selectedChannel = channels.find(
    (c) => String(c.channel_index) === String(channel),
  );
  return (
    <div className="edf-viewer">
      <div className="viewer-head">
        <button onClick={onBack}>
          <ChevronLeft />
          Studies
        </button>
        <div>
          <h2>{study.study_number}</h2>
          <p>
            {study.patient_name} · {study.original_filename}
          </p>
        </div>
        <span>
          {study.signal_count || channels.length} channels ·{" "}
          {formatTime(study.duration_seconds)}
        </span>
      </div>
      {error && <div className="error banner">{error}</div>}
      <section className="viewer-controls card">
        <label>
          Channel
          <select value={channel} onChange={(e) => setChannel(e.target.value)}>
            {channels.map((c) => (
              <option value={c.channel_index} key={c.id}>
                {c.channel_index + 1}. {c.label} · {c.channel_type} ·{" "}
                {Number(c.sample_rate).toFixed(1)} Hz
              </option>
            ))}
          </select>
        </label>
        <label>
          Start (seconds)
          <input
            type="number"
            min="0"
            max={study.duration_seconds || 0}
            value={start}
            onChange={(e) => setStart(Number(e.target.value))}
          />
        </label>
        <label>
          Window
          <select
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
          >
            <option value="10">10 seconds</option>
            <option value="30">30 seconds</option>
            <option value="60">60 seconds</option>
            <option value="120">2 minutes</option>
            <option value="300">5 minutes</option>
          </select>
        </label>
        <button className="primary" onClick={loadSignal}>
          <Play />
          {loading ? "Loading…" : "Load window"}
        </button>
      </section>
      <section className="wave-card card">
        <div className="wave-title">
          <div>
            <b>{selectedChannel?.label || "EDF channel"}</b>
            <small>
              {selectedChannel?.channel_type} ·{" "}
              {selectedChannel?.physical_dimension || "units"} ·{" "}
              {selectedChannel?.sample_rate
                ? `${Number(selectedChannel.sample_rate).toFixed(2)} Hz`
                : ""}
            </small>
          </div>
          {signal && (
            <span>
              {signal.rawPointCount} samples → {signal.points.length} plotted
            </span>
          )}
        </div>
        {signal?.points?.length ? (
          <WaveformChart
            points={signal.points}
            start={start}
            duration={duration}
            annotations={annotations.filter(
              (a) =>
                a.channel_index === null ||
                String(a.channel_index) === String(channel),
            )}
          />
        ) : (
          <div className="wave-empty">
            <Waveform />
            <p>
              {channels.length
                ? "Load a signal window to display the waveform."
                : "Indexing EDF channel metadata…"}
            </p>
          </div>
        )}
      </section>
      <section className="viewer-bottom">
        <article className="card">
          <div className="card-head">
            <div>
              <h3>Channel metadata</h3>
              <p>EDF physical and digital calibration</p>
            </div>
          </div>
          {selectedChannel && (
            <dl className="channel-meta">
              <div>
                <dt>Label</dt>
                <dd>{selectedChannel.label}</dd>
              </div>
              <div>
                <dt>Type</dt>
                <dd>{selectedChannel.channel_type}</dd>
              </div>
              <div>
                <dt>Sample rate</dt>
                <dd>{Number(selectedChannel.sample_rate).toFixed(3)} Hz</dd>
              </div>
              <div>
                <dt>Physical range</dt>
                <dd>
                  {selectedChannel.physical_minimum} to{" "}
                  {selectedChannel.physical_maximum}{" "}
                  {selectedChannel.physical_dimension}
                </dd>
              </div>
              <div>
                <dt>Digital range</dt>
                <dd>
                  {selectedChannel.digital_minimum} to{" "}
                  {selectedChannel.digital_maximum}
                </dd>
              </div>
              <div>
                <dt>Prefilter</dt>
                <dd>{selectedChannel.prefilter || "Not specified"}</dd>
              </div>
            </dl>
          )}
        </article>
        <article className="card">
          <div className="card-head">
            <div>
              <h3>Clinician annotations</h3>
              <p>{annotations.length} study annotations</p>
            </div>
          </div>
          {user.role === "DOCTOR" && (
            <form className="annotation-form" onSubmit={addAnnotation}>
              <select name="annotationType">
                <option>Apnea</option>
                <option>Hypopnea</option>
                <option>Desaturation</option>
                <option>Arousal</option>
                <option>Artifact</option>
                <option>Sleep Stage</option>
                <option>Clinical Note</option>
              </select>
              <input
                name="startSeconds"
                type="number"
                step=".1"
                defaultValue={start}
                placeholder="Start sec"
                required
              />
              <input
                name="durationSeconds"
                type="number"
                step=".1"
                placeholder="Duration"
              />
              <input name="label" placeholder="Label" />
              <button className="primary" disabled={!verified}>
                <Plus />
                Add
              </button>
            </form>
          )}
          <div className="annotation-list">
            {annotations
              .slice(-12)
              .reverse()
              .map((a) => (
                <div key={a.id}>
                  <span>{a.annotation_type}</span>
                  <div>
                    <b>
                      {formatTime(a.start_seconds)}{" "}
                      {a.duration_seconds > 0 && `· ${a.duration_seconds}s`}
                    </b>
                    <small>
                      {a.label || a.notes || `By ${a.created_by_name}`}
                    </small>
                  </div>
                </div>
              ))}
            {!annotations.length && (
              <div className="empty">No annotations yet.</div>
            )}
          </div>
        </article>
      </section>
      <div className="clinical-warning">
        <ShieldCheck />
        <p>
          This viewer is a software prototype. Filters, scaling, annotations and
          automated events require formal verification against reference EDF
          tools and clinical validation before patient-care use.
        </p>
      </div>
    </div>
  );
}

function WaveformChart({ points, start, duration, annotations }) {
  const { path, min, max } = useMemo(() => {
    const values = points.map((p) => p.v),
      min = Math.min(...values),
      max = Math.max(...values),
      span = max - min || 1,
      path = points
        .map(
          (p) =>
            `${(((p.t - start) / duration) * 1000).toFixed(2)},${(230 - ((p.v - min) / span) * 210).toFixed(2)}`,
        )
        .join(" ");
    return { path, min, max };
  }, [points, start, duration]);
  return (
    <div className="wave-wrap">
      <svg viewBox="0 0 1000 250" preserveAspectRatio="none">
        <g className="wave-grid">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={`v${i}`} x1={i * 200} x2={i * 200} y1="10" y2="240" />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <line
              key={`h${i}`}
              x1="0"
              x2="1000"
              y1={10 + i * 57.5}
              y2={10 + i * 57.5}
            />
          ))}
        </g>
        {annotations.map((a) => {
          const x = ((Number(a.start_seconds) - start) / duration) * 1000;
          return x >= 0 && x <= 1000 ? (
            <g key={a.id}>
              <line
                className="annotation-line"
                x1={x}
                x2={x}
                y1="10"
                y2="240"
              />
              <text x={Math.min(940, x + 4)} y="22">
                {a.annotation_type}
              </text>
            </g>
          ) : null;
        })}
        <polyline className="signal-line" points={path} />
      </svg>
      <div className="wave-axis">
        <span>{max.toFixed(2)}</span>
        <span>{formatTime(start)}</span>
        <span>{formatTime(start + duration)}</span>
        <span>{min.toFixed(2)}</span>
      </div>
    </div>
  );
}
function Metric({ label, value }) {
  return (
    <div>
      <small>{label}</small>
      <strong>{value == null ? "—" : value}</strong>
    </div>
  );
}
function formatTime(value) {
  const n = Math.max(0, Number(value) || 0),
    h = Math.floor(n / 3600),
    m = Math.floor((n % 3600) / 60),
    s = Math.floor(n % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
async function download(url, token, filename) {
  const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    blob = await response.blob(),
    href = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = href;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(href);
}
