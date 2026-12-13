-- Founder Firewall is PostgreSQL-only. All demo data is synthetic.
CREATE TABLE IF NOT EXISTS organizations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT,
  role TEXT NOT NULL CHECK (role IN ('founder','lead','employee')),
  department TEXT NOT NULL DEFAULT 'Operations',
  avatar_color TEXT NOT NULL DEFAULT '#587dc2',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;
CREATE INDEX IF NOT EXISTS idx_users_organization ON users(organization_id);
CREATE TABLE IF NOT EXISTS documents (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  source_type TEXT NOT NULL DEFAULT 'text',
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_documents_org ON documents(organization_id);
CREATE TABLE IF NOT EXISTS knowledge_chunks (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  chunk_number INT NOT NULL,
  content TEXT NOT NULL,
  search_vector TSVECTOR GENERATED ALWAYS AS (to_tsvector('english', content)) STORED,
  UNIQUE(document_id,chunk_number)
);
CREATE INDEX IF NOT EXISTS idx_chunks_fts ON knowledge_chunks USING GIN(search_vector);
CREATE INDEX IF NOT EXISTS idx_chunks_org ON knowledge_chunks(organization_id);
CREATE TABLE IF NOT EXISTS requests (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  requester_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  assigned_reviewer_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT 'General',
  status TEXT NOT NULL DEFAULT 'triage' CHECK (status IN ('triage','review','approved','rejected','escalated','needs_info')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low','normal','urgent')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_requests_org_status ON requests(organization_id,status,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_requests_requester ON requests(requester_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_requests_assigned ON requests(assigned_reviewer_id,status);
CREATE TABLE IF NOT EXISTS agent_runs (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  revision INT NOT NULL DEFAULT 1,
  mode TEXT NOT NULL CHECK (mode IN ('gemini_free','offline_demo','seeded_example')),
  model TEXT NOT NULL,
  summary TEXT NOT NULL,
  category TEXT NOT NULL,
  risk TEXT NOT NULL CHECK (risk IN ('low','medium','high')),
  confidence INT NOT NULL DEFAULT 0 CHECK (confidence BETWEEN 0 AND 100),
  suggested_owner TEXT NOT NULL DEFAULT 'Founder',
  proposed_reply TEXT NOT NULL,
  counterargument TEXT NOT NULL,
  challenge_question TEXT NOT NULL,
  uncertainty TEXT NOT NULL,
  evidence_status TEXT NOT NULL DEFAULT 'no_evidence',
  recommendation TEXT NOT NULL DEFAULT 'escalate',
  citations JSONB NOT NULL DEFAULT '[]',
  steps JSONB NOT NULL DEFAULT '[]',
  input_tokens INT NOT NULL DEFAULT 0,
  output_tokens INT NOT NULL DEFAULT 0,
  processing_ms INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(request_id,revision)
);
CREATE INDEX IF NOT EXISTS idx_runs_request ON agent_runs(request_id,revision DESC);
CREATE TABLE IF NOT EXISTS decisions (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  run_id TEXT REFERENCES agent_runs(id) ON DELETE SET NULL,
  reviewer_id TEXT NOT NULL REFERENCES users(id),
  action TEXT NOT NULL CHECK (action IN ('approve','edit','reject','escalate','needs_info','challenge')),
  final_reply TEXT,
  rationale TEXT NOT NULL DEFAULT '',
  reviewed_sources BOOLEAN NOT NULL DEFAULT FALSE,
  review_seconds INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_decisions_request ON decisions(request_id,created_at DESC);
CREATE TABLE IF NOT EXISTS delegation_rules (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  owner_role TEXT NOT NULL,
  scope_text TEXT NOT NULL,
  approved_by TEXT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS audit_events (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  request_id TEXT REFERENCES requests(id) ON DELETE SET NULL,
  actor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  kind TEXT NOT NULL,
  detail JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_audit_org_time ON audit_events(organization_id,created_at DESC);
