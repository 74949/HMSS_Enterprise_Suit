CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(30) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS page_catalog (
  page_key VARCHAR(80) PRIMARY KEY,
  label VARCHAR(120) NOT NULL,
  api_prefix VARCHAR(160),
  display_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS role_page_permissions (
  role VARCHAR(30) NOT NULL,
  page_key VARCHAR(80) NOT NULL REFERENCES page_catalog(page_key) ON DELETE CASCADE,
  allowed BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by UUID REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(role,page_key)
);

CREATE TABLE IF NOT EXISTS user_page_permissions (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  page_key VARCHAR(80) NOT NULL REFERENCES page_catalog(page_key) ON DELETE CASCADE,
  allowed BOOLEAN NOT NULL,
  updated_by UUID REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(user_id,page_key)
);

CREATE TABLE IF NOT EXISTS webauthn_credentials (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  credential_id TEXT UNIQUE NOT NULL,
  public_key BYTEA NOT NULL,
  counter BIGINT NOT NULL DEFAULT 0,
  transports JSONB NOT NULL DEFAULT '[]'::jsonb,
  device_name VARCHAR(120),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_used_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS external_identities (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(30) NOT NULL,
  provider_subject TEXT NOT NULL,
  email VARCHAR(180) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(provider,provider_subject)
);

CREATE TABLE IF NOT EXISTS secure_packages (
  id UUID PRIMARY KEY,
  package_number VARCHAR(60) UNIQUE NOT NULL,
  patient_id VARCHAR(30),
  sender_id UUID NOT NULL REFERENCES users(id),
  recipient_id UUID REFERENCES users(id),
  transfer_mode VARCHAR(30) NOT NULL DEFAULT 'Online',
  data_type VARCHAR(80) NOT NULL DEFAULT 'Clinical files',
  stored_name VARCHAR(255) NOT NULL,
  size_bytes BIGINT NOT NULL,
  sha256 VARCHAR(64) NOT NULL,
  encryption_iv VARCHAR(32) NOT NULL,
  encryption_tag VARCHAR(32) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Ready',
  received_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS secure_package_items (
  package_id UUID NOT NULL REFERENCES secure_packages(id) ON DELETE CASCADE,
  file_id UUID NOT NULL,
  PRIMARY KEY(package_id,file_id)
);
CREATE TABLE IF NOT EXISTS registered_devices (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_name VARCHAR(120) NOT NULL,
  device_type VARCHAR(60),
  fingerprint VARCHAR(64) NOT NULL,
  trusted BOOLEAN NOT NULL DEFAULT FALSE,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id,fingerprint)
);
CREATE TABLE IF NOT EXISTS security_events (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  severity VARCHAR(20) NOT NULL DEFAULT 'Low',
  event_type VARCHAR(80) NOT NULL,
  description TEXT,
  ip_address VARCHAR(80),
  resolved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS audit_integrity_chain (
  id BIGSERIAL PRIMARY KEY,
  entity_type VARCHAR(60) NOT NULL,
  entity_id VARCHAR(120) NOT NULL,
  payload_hash VARCHAR(64) NOT NULL,
  previous_hash VARCHAR(64),
  chain_hash VARCHAR(64) UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS video_rooms (
  id UUID PRIMARY KEY,
  room_code VARCHAR(80) UNIQUE NOT NULL,
  title VARCHAR(160) NOT NULL,
  created_by UUID NOT NULL REFERENCES users(id),
  patient_id VARCHAR(30),
  status VARCHAR(30) NOT NULL DEFAULT 'Open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_at TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS video_call_events (
  id UUID PRIMARY KEY,
  room_id UUID REFERENCES video_rooms(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  event_type VARCHAR(40) NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS user_presence (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'Offline',
  socket_id VARCHAR(120),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS integration_connections (
  id UUID PRIMARY KEY,
  name VARCHAR(140) NOT NULL,
  integration_type VARCHAR(30) NOT NULL,
  endpoint_url TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'Configured',
  last_tested_at TIMESTAMPTZ,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS integration_events (
  id UUID PRIMARY KEY,
  connection_id UUID REFERENCES integration_connections(id) ON DELETE SET NULL,
  direction VARCHAR(20) NOT NULL,
  resource_type VARCHAR(60),
  external_id VARCHAR(160),
  status VARCHAR(30) NOT NULL,
  message TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS patients (
  id VARCHAR(30) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  date_of_birth DATE,
  age INTEGER NOT NULL CHECK (age BETWEEN 0 AND 125),
  gender VARCHAR(30) NOT NULL,
  phone VARCHAR(30),
  email VARCHAR(180),
  address TEXT,
  blood_group VARCHAR(10),
  condition TEXT NOT NULL DEFAULT 'Initial assessment',
  assigned_doctor_id UUID REFERENCES users(id),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY,
  patient_id VARCHAR(30) NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES users(id),
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  type VARCHAR(60) NOT NULL DEFAULT 'Consultation',
  reason TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'Scheduled',
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  actor VARCHAR(120) NOT NULL,
  role VARCHAR(30) NOT NULL,
  action VARCHAR(100) NOT NULL,
  details TEXT,
  ip_address VARCHAR(80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS consultations (
  id UUID PRIMARY KEY,
  patient_id VARCHAR(30) NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES users(id),
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
  chief_complaint TEXT NOT NULL,
  diagnosis TEXT,
  clinical_notes TEXT,
  systolic INTEGER,
  diastolic INTEGER,
  heart_rate INTEGER,
  temperature NUMERIC(4,1),
  spo2 INTEGER,
  weight NUMERIC(6,2),
  status VARCHAR(30) NOT NULL DEFAULT 'In Progress',
  follow_up_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS prescriptions (
  id UUID PRIMARY KEY,
  consultation_id UUID NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
  medicine VARCHAR(150) NOT NULL,
  dosage VARCHAR(100) NOT NULL,
  frequency VARCHAR(100) NOT NULL,
  duration VARCHAR(100),
  instructions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lab_orders (
  id UUID PRIMARY KEY,
  consultation_id UUID NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
  patient_id VARCHAR(30) NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  ordered_by UUID NOT NULL REFERENCES users(id),
  test_name VARCHAR(180) NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Routine',
  clinical_indication TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'Ordered',
  result_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS medicine_inventory (
  id UUID PRIMARY KEY,
  medicine_name VARCHAR(150) NOT NULL,
  generic_name VARCHAR(150),
  batch_number VARCHAR(80) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0 CHECK(quantity >= 0),
  reorder_level INTEGER NOT NULL DEFAULT 10,
  unit_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  expiry_date DATE,
  supplier VARCHAR(180),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(medicine_name,batch_number)
);

CREATE TABLE IF NOT EXISTS medicine_dispensing (
  id UUID PRIMARY KEY,
  prescription_id UUID NOT NULL REFERENCES prescriptions(id),
  inventory_id UUID NOT NULL REFERENCES medicine_inventory(id),
  patient_id VARCHAR(30) NOT NULL REFERENCES patients(id),
  quantity INTEGER NOT NULL CHECK(quantity > 0),
  unit_price NUMERIC(12,2) NOT NULL,
  dispensed_by UUID NOT NULL REFERENCES users(id),
  dispensed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(prescription_id)
);

CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY,
  invoice_number VARCHAR(40) UNIQUE NOT NULL,
  patient_id VARCHAR(30) NOT NULL REFERENCES patients(id),
  consultation_id UUID REFERENCES consultations(id),
  subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
  tax NUMERIC(12,2) NOT NULL DEFAULT 0,
  discount NUMERIC(12,2) NOT NULL DEFAULT 0,
  total NUMERIC(12,2) NOT NULL DEFAULT 0,
  payment_status VARCHAR(30) NOT NULL DEFAULT 'Unpaid',
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS invoice_items (
  id UUID PRIMARY KEY,
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  item_type VARCHAR(40) NOT NULL,
  description VARCHAR(250) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price NUMERIC(12,2) NOT NULL,
  amount NUMERIC(12,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY,
  invoice_id UUID NOT NULL REFERENCES invoices(id),
  amount NUMERIC(12,2) NOT NULL CHECK(amount > 0),
  method VARCHAR(40) NOT NULL,
  reference VARCHAR(120),
  received_by UUID REFERENCES users(id),
  paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS insurance_claims (
  id UUID PRIMARY KEY,
  claim_number VARCHAR(50) UNIQUE NOT NULL,
  invoice_id UUID NOT NULL REFERENCES invoices(id),
  patient_id VARCHAR(30) NOT NULL REFERENCES patients(id),
  insurer VARCHAR(180) NOT NULL,
  policy_number VARCHAR(100) NOT NULL,
  claimed_amount NUMERIC(12,2) NOT NULL,
  approved_amount NUMERIC(12,2),
  status VARCHAR(40) NOT NULL DEFAULT 'Submitted',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS discharges (
  id UUID PRIMARY KEY,
  patient_id VARCHAR(30) NOT NULL REFERENCES patients(id),
  consultation_id UUID REFERENCES consultations(id),
  invoice_id UUID REFERENCES invoices(id),
  summary TEXT NOT NULL,
  instructions TEXT,
  follow_up_date DATE,
  discharged_by UUID NOT NULL REFERENCES users(id),
  discharged_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS psg_studies (
  id UUID PRIMARY KEY,
  study_number VARCHAR(50) UNIQUE NOT NULL,
  patient_id VARCHAR(30) NOT NULL REFERENCES patients(id),
  ordered_by UUID NOT NULL REFERENCES users(id),
  study_date DATE NOT NULL DEFAULT CURRENT_DATE,
  study_type VARCHAR(60) NOT NULL DEFAULT 'Diagnostic PSG',
  original_filename VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL,
  file_type VARCHAR(20) NOT NULL,
  file_size BIGINT NOT NULL,
  file_hash VARCHAR(64) NOT NULL,
  duration_seconds NUMERIC(12,2),
  signal_count INTEGER,
  status VARCHAR(30) NOT NULL DEFAULT 'Uploaded',
  quality_score NUMERIC(5,2),
  analysis_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS psg_metrics (
  id UUID PRIMARY KEY,
  study_id UUID UNIQUE NOT NULL REFERENCES psg_studies(id) ON DELETE CASCADE,
  total_recording_minutes NUMERIC(10,2),
  total_sleep_minutes NUMERIC(10,2),
  sleep_efficiency NUMERIC(6,2),
  ahi NUMERIC(8,2),
  odi NUMERIC(8,2),
  mean_spo2 NUMERIC(6,2),
  minimum_spo2 NUMERIC(6,2),
  mean_heart_rate NUMERIC(8,2),
  apnea_events INTEGER DEFAULT 0,
  hypopnea_events INTEGER DEFAULT 0,
  desaturation_events INTEGER DEFAULT 0,
  n1_percent NUMERIC(6,2),
  n2_percent NUMERIC(6,2),
  n3_percent NUMERIC(6,2),
  rem_percent NUMERIC(6,2),
  severity VARCHAR(30),
  calculated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS psg_events (
  id UUID PRIMARY KEY,
  study_id UUID NOT NULL REFERENCES psg_studies(id) ON DELETE CASCADE,
  event_type VARCHAR(40) NOT NULL,
  start_seconds NUMERIC(12,2) NOT NULL,
  duration_seconds NUMERIC(10,2) NOT NULL,
  value NUMERIC(10,2),
  confidence NUMERIC(5,2),
  reviewed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinical_reports (
  id UUID PRIMARY KEY,
  report_number VARCHAR(50) UNIQUE NOT NULL,
  patient_id VARCHAR(30) NOT NULL REFERENCES patients(id),
  consultation_id UUID REFERENCES consultations(id),
  psg_study_id UUID REFERENCES psg_studies(id),
  report_type VARCHAR(60) NOT NULL,
  title VARCHAR(200) NOT NULL,
  summary TEXT NOT NULL,
  findings TEXT,
  recommendations TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'Draft',
  created_by UUID NOT NULL REFERENCES users(id),
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS secure_files (
  id UUID PRIMARY KEY,
  patient_id VARCHAR(30) REFERENCES patients(id),
  original_name VARCHAR(255) NOT NULL,
  stored_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(120),
  size_bytes BIGINT NOT NULL,
  sha256 VARCHAR(64) NOT NULL,
  encryption_iv VARCHAR(32) NOT NULL,
  encryption_tag VARCHAR(32) NOT NULL,
  uploaded_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS file_transfers (
  id UUID PRIMARY KEY,
  file_id UUID NOT NULL REFERENCES secure_files(id),
  sender_id UUID NOT NULL REFERENCES users(id),
  recipient_id UUID NOT NULL REFERENCES users(id),
  message TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'Sent',
  downloaded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY,
  sender_id UUID NOT NULL REFERENCES users(id),
  recipient_id UUID NOT NULL REFERENCES users(id),
  subject VARCHAR(180),
  body TEXT NOT NULL,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  type VARCHAR(50) NOT NULL,
  title VARCHAR(180) NOT NULL,
  body TEXT,
  entity_type VARCHAR(50),
  entity_id VARCHAR(100),
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS referrals (
  id UUID PRIMARY KEY,
  patient_id VARCHAR(30) NOT NULL REFERENCES patients(id),
  from_doctor_id UUID NOT NULL REFERENCES users(id),
  to_doctor_id UUID REFERENCES users(id),
  destination_branch VARCHAR(180) NOT NULL,
  reason TEXT NOT NULL,
  priority VARCHAR(30) NOT NULL DEFAULT 'Routine',
  status VARCHAR(30) NOT NULL DEFAULT 'Referred',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS branches (
  id UUID PRIMARY KEY,
  code VARCHAR(30) UNIQUE NOT NULL,
  name VARCHAR(180) NOT NULL,
  country VARCHAR(80) NOT NULL DEFAULT 'India',
  city VARCHAR(100),
  address TEXT,
  timezone VARCHAR(80) NOT NULL DEFAULT 'Asia/Kolkata',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS branch_id UUID REFERENCES branches(id);
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS failed_login_attempts INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS compliance_controls (
  id UUID PRIMARY KEY,
  framework VARCHAR(80) NOT NULL,
  control_code VARCHAR(80) NOT NULL,
  title VARCHAR(250) NOT NULL,
  owner_role VARCHAR(60),
  status VARCHAR(30) NOT NULL DEFAULT 'Not Started',
  evidence TEXT,
  due_date DATE,
  updated_by UUID REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(framework,control_code)
);

CREATE TABLE IF NOT EXISTS system_settings (
  setting_key VARCHAR(120) PRIMARY KEY,
  setting_value JSONB NOT NULL,
  description TEXT,
  updated_by UUID REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS backup_records (
  id UUID PRIMARY KEY,
  backup_type VARCHAR(40) NOT NULL,
  filename VARCHAR(255),
  status VARCHAR(30) NOT NULL,
  size_bytes BIGINT,
  checksum VARCHAR(64),
  notes TEXT,
  initiated_by UUID REFERENCES users(id),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS wards (
  id UUID PRIMARY KEY,
  branch_id UUID NOT NULL REFERENCES branches(id),
  code VARCHAR(30) NOT NULL,
  name VARCHAR(150) NOT NULL,
  ward_type VARCHAR(60) NOT NULL,
  floor VARCHAR(40),
  nurse_station VARCHAR(100),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(branch_id,code)
);

CREATE TABLE IF NOT EXISTS beds (
  id UUID PRIMARY KEY,
  ward_id UUID NOT NULL REFERENCES wards(id),
  bed_number VARCHAR(40) NOT NULL,
  bed_type VARCHAR(60) NOT NULL DEFAULT 'Standard',
  status VARCHAR(30) NOT NULL DEFAULT 'Available',
  daily_rate NUMERIC(12,2) NOT NULL DEFAULT 0,
  notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(ward_id,bed_number)
);

CREATE TABLE IF NOT EXISTS admissions (
  id UUID PRIMARY KEY,
  admission_number VARCHAR(50) UNIQUE NOT NULL,
  patient_id VARCHAR(30) NOT NULL REFERENCES patients(id),
  attending_doctor_id UUID NOT NULL REFERENCES users(id),
  bed_id UUID REFERENCES beds(id),
  admission_type VARCHAR(40) NOT NULL DEFAULT 'Planned',
  reason TEXT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Admitted',
  admitted_by UUID NOT NULL REFERENCES users(id),
  admitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expected_discharge_date DATE,
  discharged_at TIMESTAMPTZ,
  discharge_summary TEXT,
  discharge_instructions TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bed_transfers (
  id UUID PRIMARY KEY,
  admission_id UUID NOT NULL REFERENCES admissions(id),
  from_bed_id UUID REFERENCES beds(id),
  to_bed_id UUID NOT NULL REFERENCES beds(id),
  reason TEXT,
  transferred_by UUID NOT NULL REFERENCES users(id),
  transferred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS nursing_observations (
  id UUID PRIMARY KEY,
  admission_id UUID NOT NULL REFERENCES admissions(id) ON DELETE CASCADE,
  recorded_by UUID NOT NULL REFERENCES users(id),
  systolic INTEGER,
  diastolic INTEGER,
  heart_rate INTEGER,
  respiratory_rate INTEGER,
  temperature NUMERIC(4,1),
  spo2 INTEGER,
  pain_score INTEGER CHECK(pain_score BETWEEN 0 AND 10),
  consciousness VARCHAR(40),
  notes TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS emergency_visits (
  id UUID PRIMARY KEY,
  visit_number VARCHAR(50) UNIQUE NOT NULL,
  patient_id VARCHAR(30) REFERENCES patients(id),
  patient_name VARCHAR(150),
  age INTEGER,
  gender VARCHAR(30),
  chief_complaint TEXT NOT NULL,
  triage_level INTEGER NOT NULL CHECK(triage_level BETWEEN 1 AND 5),
  arrival_mode VARCHAR(50),
  assigned_doctor_id UUID REFERENCES users(id),
  status VARCHAR(40) NOT NULL DEFAULT 'Waiting',
  disposition VARCHAR(60),
  created_by UUID NOT NULL REFERENCES users(id),
  arrived_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS psg_channels (
  id UUID PRIMARY KEY,
  study_id UUID NOT NULL REFERENCES psg_studies(id) ON DELETE CASCADE,
  channel_index INTEGER NOT NULL,
  label VARCHAR(100) NOT NULL,
  channel_type VARCHAR(40) NOT NULL DEFAULT 'Other',
  physical_dimension VARCHAR(30),
  physical_minimum NUMERIC(16,6),
  physical_maximum NUMERIC(16,6),
  digital_minimum INTEGER,
  digital_maximum INTEGER,
  sample_rate NUMERIC(12,4),
  samples_per_record INTEGER,
  transducer TEXT,
  prefilter TEXT,
  visible BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE(study_id,channel_index)
);

CREATE TABLE IF NOT EXISTS psg_annotations (
  id UUID PRIMARY KEY,
  study_id UUID NOT NULL REFERENCES psg_studies(id) ON DELETE CASCADE,
  channel_index INTEGER,
  annotation_type VARCHAR(60) NOT NULL,
  start_seconds NUMERIC(12,3) NOT NULL,
  duration_seconds NUMERIC(12,3) NOT NULL DEFAULT 0,
  label VARCHAR(250),
  notes TEXT,
  created_by UUID NOT NULL REFERENCES users(id),
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patients_doctor ON patients(assigned_doctor_id);
CREATE INDEX IF NOT EXISTS idx_patients_status ON patients(status);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_consultations_patient ON consultations(patient_id);
CREATE INDEX IF NOT EXISTS idx_consultations_doctor ON consultations(doctor_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_consultation ON prescriptions(consultation_id);
CREATE INDEX IF NOT EXISTS idx_lab_orders_patient ON lab_orders(patient_id);
CREATE INDEX IF NOT EXISTS idx_inventory_expiry ON medicine_inventory(expiry_date);
CREATE INDEX IF NOT EXISTS idx_dispensing_patient ON medicine_dispensing(patient_id);
CREATE INDEX IF NOT EXISTS idx_invoices_patient ON invoices(patient_id);
CREATE INDEX IF NOT EXISTS idx_claims_status ON insurance_claims(status);
CREATE INDEX IF NOT EXISTS idx_psg_patient ON psg_studies(patient_id);
CREATE INDEX IF NOT EXISTS idx_psg_status ON psg_studies(status);
CREATE INDEX IF NOT EXISTS idx_psg_events_study ON psg_events(study_id);
CREATE INDEX IF NOT EXISTS idx_reports_patient ON clinical_reports(patient_id);
CREATE INDEX IF NOT EXISTS idx_transfers_recipient ON file_transfers(recipient_id);
CREATE INDEX IF NOT EXISTS idx_messages_recipient ON messages(recipient_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_referrals_patient ON referrals(patient_id);
CREATE INDEX IF NOT EXISTS idx_users_branch ON users(branch_id);
CREATE INDEX IF NOT EXISTS idx_compliance_framework ON compliance_controls(framework,status);
CREATE INDEX IF NOT EXISTS idx_beds_ward_status ON beds(ward_id,status);
CREATE INDEX IF NOT EXISTS idx_admissions_patient ON admissions(patient_id,status);
CREATE INDEX IF NOT EXISTS idx_admissions_bed ON admissions(bed_id,status);
CREATE INDEX IF NOT EXISTS idx_observations_admission ON nursing_observations(admission_id,recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_emergency_status ON emergency_visits(status,triage_level);
CREATE INDEX IF NOT EXISTS idx_psg_channels_study ON psg_channels(study_id,channel_index);
CREATE INDEX IF NOT EXISTS idx_psg_annotations_study ON psg_annotations(study_id,start_seconds);


-- Phase 10: payer, pre-authorisation, adjudication and settlement workflows
CREATE TABLE IF NOT EXISTS payer_organisations (
  id UUID PRIMARY KEY,
  code VARCHAR(40) NOT NULL UNIQUE,
  name VARCHAR(180) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('INSURER','TPA','GOVERNMENT','CORPORATE')),
  contact_email VARCHAR(180),
  contact_phone VARCHAR(40),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS organisation_id UUID REFERENCES payer_organisations(id);

CREATE TABLE IF NOT EXISTS insurance_claims_v2 (
  id UUID PRIMARY KEY,
  claim_number VARCHAR(60) NOT NULL UNIQUE,
  patient_id VARCHAR(30) NOT NULL REFERENCES patients(id),
  invoice_id UUID REFERENCES invoices(id) ON DELETE SET NULL,
  organisation_id UUID NOT NULL REFERENCES payer_organisations(id),
  workflow_type VARCHAR(40) NOT NULL DEFAULT 'Pre-authorisation',
  policy_number VARCHAR(100) NOT NULL,
  preauth_number VARCHAR(100),
  admission_date DATE,
  expected_discharge_date DATE,
  diagnosis TEXT NOT NULL,
  treatment_summary TEXT,
  claimed_amount NUMERIC(14,2) NOT NULL CHECK (claimed_amount >= 0),
  approved_amount NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (approved_amount >= 0),
  settled_amount NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (settled_amount >= 0),
  status VARCHAR(50) NOT NULL DEFAULT 'Draft',
  review_notes TEXT,
  reviewer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  settlement_reference VARCHAR(120),
  settled_at TIMESTAMPTZ,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS claim_status_history (
  id UUID PRIMARY KEY,
  claim_id UUID NOT NULL REFERENCES insurance_claims_v2(id) ON DELETE CASCADE,
  from_status VARCHAR(50),
  to_status VARCHAR(50) NOT NULL,
  notes TEXT,
  changed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_phase10_claims_patient ON insurance_claims_v2(patient_id);
CREATE INDEX IF NOT EXISTS idx_phase10_claims_org ON insurance_claims_v2(organisation_id);
CREATE INDEX IF NOT EXISTS idx_phase10_claims_status ON insurance_claims_v2(status);
CREATE INDEX IF NOT EXISTS idx_phase10_claim_history ON claim_status_history(claim_id,changed_at DESC);


-- Phase 11: advanced claims operations
ALTER TABLE insurance_claims_v2 ADD COLUMN IF NOT EXISTS sla_due_at TIMESTAMPTZ;
ALTER TABLE insurance_claims_v2 ADD COLUMN IF NOT EXISTS deduction_amount NUMERIC(14,2) NOT NULL DEFAULT 0;
ALTER TABLE insurance_claims_v2 ADD COLUMN IF NOT EXISTS deduction_reason VARCHAR(120);
ALTER TABLE insurance_claims_v2 ADD COLUMN IF NOT EXISTS consent_confirmed BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS claim_document_checklist (
  id UUID PRIMARY KEY,
  claim_id UUID NOT NULL REFERENCES insurance_claims_v2(id) ON DELETE CASCADE,
  document_type VARCHAR(100) NOT NULL,
  required BOOLEAN NOT NULL DEFAULT TRUE,
  status VARCHAR(30) NOT NULL DEFAULT 'Missing' CHECK(status IN ('Missing','Uploaded','Verified','Rejected')),
  notes TEXT,
  updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(claim_id,document_type)
);

CREATE TABLE IF NOT EXISTS claim_documents (
  id UUID PRIMARY KEY,
  claim_id UUID NOT NULL REFERENCES insurance_claims_v2(id) ON DELETE CASCADE,
  checklist_id UUID REFERENCES claim_document_checklist(id) ON DELETE SET NULL,
  document_type VARCHAR(100) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  stored_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(120),
  size_bytes BIGINT NOT NULL DEFAULT 0,
  iv VARCHAR(64) NOT NULL,
  auth_tag VARCHAR(64) NOT NULL,
  sha256 VARCHAR(64) NOT NULL,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS claim_queries (
  id UUID PRIMARY KEY,
  claim_id UUID NOT NULL REFERENCES insurance_claims_v2(id) ON DELETE CASCADE,
  query_text TEXT NOT NULL,
  response_text TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'Open' CHECK(status IN ('Open','Responded','Closed')),
  raised_by UUID REFERENCES users(id) ON DELETE SET NULL,
  responded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  raised_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  responded_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS claim_consent_disclosures (
  id UUID PRIMARY KEY,
  claim_id UUID NOT NULL REFERENCES insurance_claims_v2(id) ON DELETE CASCADE,
  consent_type VARCHAR(80) NOT NULL,
  purpose TEXT NOT NULL,
  recipient VARCHAR(180) NOT NULL,
  lawful_basis VARCHAR(100),
  confirmed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  confirmed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_phase11_checklist_claim ON claim_document_checklist(claim_id);
CREATE INDEX IF NOT EXISTS idx_phase11_documents_claim ON claim_documents(claim_id,uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_phase11_queries_claim ON claim_queries(claim_id,raised_at DESC);
CREATE INDEX IF NOT EXISTS idx_phase11_disclosures_claim ON claim_consent_disclosures(claim_id,confirmed_at DESC);
CREATE TABLE IF NOT EXISTS hft_events (
  id UUID PRIMARY KEY,
  study_id VARCHAR(100) NOT NULL,
  patient_id VARCHAR(100) NOT NULL,
  channel VARCHAR(100) NOT NULL,
  start_time_seconds DOUBLE PRECISION,
  end_time_seconds DOUBLE PRECISION,
  sleep_stage VARCHAR(10) NOT NULL,
  burst_count INTEGER NOT NULL CHECK (burst_count > 0),
  burst_frequency_hz DOUBLE PRECISION NOT NULL CHECK (burst_frequency_hz >= 0),
  burst_durations_ms JSONB NOT NULL,
  bursts JSONB NOT NULL,
  signal_quality VARCHAR(20) NOT NULL,
  rule_version VARCHAR(50) NOT NULL,
  scoring_manual_version VARCHAR(100) NOT NULL,
  candidate_status VARCHAR(30) NOT NULL,
  explanation JSONB NOT NULL,
  limitations JSONB NOT NULL DEFAULT '[]',
  review_status VARCHAR(30) NOT NULL DEFAULT 'pending',
  reviewer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  review_reason TEXT,
  reviewed_at TIMESTAMPTZ,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_hft_events_study ON hft_events(study_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_hft_events_patient ON hft_events(patient_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_hft_events_review ON hft_events(review_status,created_at DESC);
