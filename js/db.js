// ===== LAPISAN AKSES DATA MULTI-TENANT (SUPABASE + FALLBACK LOKAL) =====
const LOCAL_TENANTS_SEED = [
  { id: "local-1", username: "smp4sultanagung",    nama_sekolah: "SMP 4 SULTAN AGUNG SEMARANG",    pin: "sultan4123",     aktif: true,  config: {}, bank_soal: null },
  { id: "local-2", username: "smpn1paninggaran",   nama_sekolah: "SMP N 1 PANINGGARAN",            pin: "paninggaran123", aktif: true,  config: {}, bank_soal: null },
  { id: "local-3", username: "smpsyubbanulwathon", nama_sekolah: "SMP SYUBBANUL WATHON TEGALREJO", pin: "syubbanul123",   aktif: true,  config: {}, bank_soal: null },
  { id: "local-4", username: "sekolah4",           nama_sekolah: "Sekolah Cadangan 1",             pin: "cadangan4123",   aktif: false, config: {}, bank_soal: null },
  { id: "local-5", username: "sekolah5",           nama_sekolah: "Sekolah Cadangan 2",             pin: "cadangan5123",   aktif: false, config: {}, bank_soal: null }
];

function _lsGet(k, d) {
  try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; }
}
function _lsSet(k, v) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
}
function _lsTenants() {
  const list = _lsGet("dp_local_tenants", null);
  if (Array.isArray(list) && list.length) return list;
  const seed = JSON.parse(JSON.stringify(LOCAL_TENANTS_SEED));
  _lsSet("dp_local_tenants", seed);
  return seed;
}
function _normUser(u) {
  return String(u || "").trim().toLowerCase();
}
function _normName(s) {
  return String(s || "").trim().replace(/\s+/g, " ");
}
function _pubTenant(t) {
  if (!t) return null;
  return {
    id: t.id,
    username: t.username,
    nama_sekolah: t.nama_sekolah,
    aktif: t.aktif !== false,
    config: t.config && typeof t.config === "object" ? t.config : {},
    bank_soal: t.bank_soal ?? null
  };
}
function _findLocalTenant(username) {
  const u = _normUser(username);
  return _lsTenants().find(t => _normUser(t.username) === u) || null;
}
function _checkLocalAuth(username, pin) {
  const t = _findLocalTenant(username);
  if (!t || !pin || t.pin !== pin) return null;
  return t;
}

function applyTenantRuntime(tenant) {
  if (typeof setRuntimeConfig === "function") {
    setRuntimeConfig(tenant && tenant.config ? tenant.config : null);
  }
  if (typeof applyBankData === "function") {
    applyBankData(tenant ? tenant.bank_soal : null);
  }
}

async function _rpc(fn, args = {}) {
  let url = String((typeof SUPABASE_CONFIG !== "undefined" && SUPABASE_CONFIG.url) || "").trim().replace(/\/+$/, "");
  if (url && !/^https?:\/\//i.test(url) && !url.includes(".")) {
    url = "https://" + url + ".supabase.co";
  }
  const key = String((typeof SUPABASE_CONFIG !== "undefined" && SUPABASE_CONFIG.anonKey) || "").trim();
  const headers = {
    "Content-Type": "application/json",
    "apikey": key
  };
  // Key legacy anon berformat JWT (3 segmen dipisah titik), sedangkan key baru sb_publishable_ cukup header apikey.
  if (key.split(".").length === 3) {
    headers["Authorization"] = "Bearer " + key;
  }
  const res = await fetch(url + "/rest/v1/rpc/" + fn, {
    method: "POST",
    headers,
    body: JSON.stringify(args)
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const msg = (data && (data.message || data.error || data.hint)) || ("HTTP " + res.status);
    throw new Error(msg);
  }
  return data;
}

const DB = {
  isCloud() {
    if (typeof SUPABASE_CONFIG === "undefined" || !SUPABASE_CONFIG) return false;
    return !!(String(SUPABASE_CONFIG.url || "").trim() && String(SUPABASE_CONFIG.anonKey || "").trim());
  },

  async listSchools() {
    if (this.isCloud()) {
      const rows = await _rpc("dp_list_schools");
      return Array.isArray(rows) ? rows : [];
    }
    return _lsTenants()
      .filter(t => t.aktif !== false)
      .map(t => ({ id: t.id, username: t.username, nama_sekolah: t.nama_sekolah }));
  },

  async loadTenantPublic(username) {
    const u = _normUser(username);
    if (!u) return null;
    const t = this.isCloud()
      ? await _rpc("dp_get_tenant_public", { p_username: u })
      : _pubTenant(_findLocalTenant(u));
    if (t) applyTenantRuntime(t);
    return t;
  },

  async submitScore(username, payload) {
    const u = _normUser(username);
    if (this.isCloud()) {
      const id = await _rpc("dp_submit_score", {
        p_username: u,
        p_nama: payload.nama,
        p_kelas: payload.kelas,
        p_avatar: payload.avatar || "🕵️",
        p_mulai: payload.mulai || null,
        p_selesai: payload.selesai || new Date().toISOString(),
        p_skor: payload.skor,
        p_max: payload.max,
        p_benar: payload.benar,
        p_gelar: payload.gelar,
        p_status: payload.status,
        p_jawab: payload.jawab || [],
        p_sim: !!payload.sim
      });
      return { ok: true, mode: "cloud", id };
    }
    const key = "dp_scores:" + u;
    const list = _lsGet(key, []);
    list.push({ ...payload, sekolah: u });
    _lsSet(key, list);
    return { ok: true, mode: "local" };
  },

  async submitLatihan(username, payload) {
    const u = _normUser(username);
    if (this.isCloud()) {
      const id = await _rpc("dp_submit_latihan", {
        p_username: u,
        p_nama: payload.nama,
        p_kelas: payload.kelas,
        p_avatar: payload.avatar || "🕵️",
        p_tahap: payload.tahap,
        p_waktu: payload.waktu || new Date().toISOString(),
        p_jawab: payload.jawab || [],
        p_benar: payload.benar,
        p_total: payload.total,
        p_sim: !!payload.sim
      });
      return { ok: true, mode: "cloud", id };
    }
    const key = "dp_latihan:" + u;
    const list = _lsGet(key, []);
    list.push({ ...payload, sekolah: u });
    _lsSet(key, list);
    return { ok: true, mode: "local" };
  },

  async registerStudent(username, payload) {
    const u = _normUser(username);
    const cleanNama = _normName(payload && payload.nama);
    const cleanKelas = String((payload && payload.kelas) || "").trim();
    if (!u || !cleanNama || !cleanKelas) {
      return { ok: false, error: "Nama dan kelas wajib diisi." };
    }
    if (this.isCloud()) {
      return await _rpc("dp_register_student", {
        p_username: u,
        p_nama: cleanNama,
        p_kelas: cleanKelas,
        p_avatar: (payload && payload.avatar) || "🕵️",
        p_sim: !!(payload && payload.sim)
      });
    }
    const stKey = "dp_students:" + u;
    const scKey = "dp_scores:" + u;
    const students = _lsGet(stKey, []);
    const scores = _lsGet(scKey, []);
    const norm = cleanNama.toLowerCase();
    if (!(payload && payload.sim)) {
      const existing = students.find(s => _normName(s.nama).toLowerCase() === norm)
        || scores.find(s => _normName(s.nama).toLowerCase() === norm);
      if (existing) {
        return {
          ok: false,
          duplicate: true,
          existing_nama: existing.nama,
          existing_kelas: existing.kelas,
          error: `Nama "${cleanNama}" sudah terdaftar di sekolah ini (Kelas ${existing.kelas}). Gunakan nama lengkap berbeda agar tidak duplikat.`
        };
      }
    }
    const now = new Date().toISOString();
    const idx = students.findIndex(s => _normName(s.nama).toLowerCase() === norm && s.kelas === cleanKelas);
    if (idx >= 0) {
      students[idx].last_seen_at = now;
    } else {
      students.push({
        id: "local-st-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
        nama: cleanNama,
        kelas: cleanKelas,
        avatar: (payload && payload.avatar) || "🕵️",
        progress: {},
        sim: !!(payload && payload.sim),
        first_login_at: now,
        last_seen_at: now
      });
    }
    _lsSet(stKey, students);
    return { ok: true, mode: "local", nama: cleanNama };
  },

  async loginStudent(username, nama) {
    const u = _normUser(username);
    const cleanNama = _normName(nama);
    if (!u || !cleanNama) {
      return { ok: false, error: "Nama lengkap wajib diisi." };
    }
    if (this.isCloud()) {
      const res = await _rpc("dp_login_student", {
        p_username: u,
        p_nama: cleanNama
      });
      if (res && res.ok && res.tenant) applyTenantRuntime(res.tenant);
      return res;
    }
    const t = _findLocalTenant(u);
    if (!t) return { ok: false, error: "Sekolah tidak ditemukan." };
    const stKey = "dp_students:" + u;
    const scKey = "dp_scores:" + u;
    const students = _lsGet(stKey, []);
    const scores = _lsGet(scKey, []);
    const norm = cleanNama.toLowerCase();
    const now = new Date().toISOString();
    let idx = students.findIndex(s => _normName(s.nama).toLowerCase() === norm);
    let student = null;
    if (idx >= 0) {
      students[idx].last_seen_at = now;
      student = students[idx];
      _lsSet(stKey, students);
    } else {
      const sc = scores.find(s => _normName(s.nama).toLowerCase() === norm);
      if (!sc) {
        return {
          ok: false,
          not_found: true,
          error: `Nama "${cleanNama}" belum terdaftar di ${t.nama_sekolah}. Silakan lakukan Registrasi Baru terlebih dahulu ya!`
        };
      }
      student = {
        id: "local-st-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
        nama: sc.nama,
        kelas: sc.kelas,
        avatar: sc.avatar || "🕵️",
        progress: { materi: 1, t1: 1, t2: 1, t3: 1, latihan: 1, kuis: 1 },
        sim: false,
        first_login_at: sc.mulai || sc.selesai || now,
        last_seen_at: now
      };
      students.push(student);
      _lsSet(stKey, students);
    }
    const pub = _pubTenant(t);
    applyTenantRuntime(pub);
    return { ok: true, mode: "local", student, tenant: pub };
  },

  async upsertStudent(username, payload) {
    const u = _normUser(username);
    if (!u || !payload || !String(payload.nama || "").trim() || !String(payload.kelas || "").trim()) {
      return { ok: false };
    }
    if (this.isCloud()) {
      const id = await _rpc("dp_upsert_student", {
        p_username: u,
        p_nama: payload.nama,
        p_kelas: payload.kelas,
        p_avatar: payload.avatar || "🕵️",
        p_progress: payload.progress || {},
        p_sim: !!payload.sim
      });
      return { ok: true, mode: "cloud", id };
    }
    const key = "dp_students:" + u;
    const list = _lsGet(key, []);
    const now = new Date().toISOString();
    const nm = String(payload.nama).trim();
    const kl = String(payload.kelas).trim();
    const idx = list.findIndex(s => String(s.nama || "").toLowerCase() === nm.toLowerCase() && s.kelas === kl);
    if (idx >= 0) {
      list[idx] = {
        ...list[idx],
        nama: nm,
        avatar: payload.avatar || list[idx].avatar || "🕵️",
        progress: { ...(list[idx].progress || {}), ...(payload.progress || {}) },
        sim: !!payload.sim,
        last_seen_at: now
      };
    } else {
      list.push({
        id: "local-st-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
        nama: nm,
        kelas: kl,
        avatar: payload.avatar || "🕵️",
        progress: { ...(payload.progress || {}) },
        sim: !!payload.sim,
        first_login_at: now,
        last_seen_at: now
      });
    }
    _lsSet(key, list);
    return { ok: true, mode: "local" };
  },

  async pengujiLogin(username, pin) {
    const u = _normUser(username);
    if (this.isCloud()) {
      return await _rpc("dp_penguji_login", { p_username: u, p_pin: String(pin || "") });
    }
    const t = _checkLocalAuth(u, String(pin || ""));
    if (!t) return { ok: false, error: "Username atau PIN salah." };
    return { ok: true, tenant: _pubTenant(t) };
  },

  async pengujiDashboard(username, pin) {
    const u = _normUser(username);
    if (this.isCloud()) {
      return await _rpc("dp_penguji_dashboard_data", { p_username: u, p_pin: String(pin || "") });
    }
    const t = _checkLocalAuth(u, String(pin || ""));
    if (!t) return { ok: false, error: "Username atau PIN salah." };
    return {
      ok: true,
      tenant: _pubTenant(t),
      scores: _lsGet("dp_scores:" + u, []),
      latihan: _lsGet("dp_latihan:" + u, []),
      students: _lsGet("dp_students:" + u, [])
    };
  },

  async pengujiSaveBank(username, pin, bankObjOrNull) {
    const u = _normUser(username);
    if (this.isCloud()) {
      return await _rpc("dp_penguji_save_bank", {
        p_username: u,
        p_pin: String(pin || ""),
        p_bank: bankObjOrNull ?? null
      });
    }
    const list = _lsTenants();
    const idx = list.findIndex(t => _normUser(t.username) === u);
    if (idx < 0 || list[idx].pin !== String(pin || "")) {
      return { ok: false, error: "Username atau PIN salah." };
    }
    list[idx].bank_soal = bankObjOrNull ? JSON.parse(JSON.stringify(bankObjOrNull)) : null;
    _lsSet("dp_local_tenants", list);
    return { ok: true };
  },

  async pengujiSaveConfig(username, pin, opts = {}) {
    const u = _normUser(username);
    const { config = {}, nama_sekolah = null, aktif = null, new_pin = null } = opts;
    if (this.isCloud()) {
      return await _rpc("dp_penguji_save_config", {
        p_username: u,
        p_pin: String(pin || ""),
        p_config: config,
        p_nama_sekolah: nama_sekolah,
        p_aktif: typeof aktif === "boolean" ? aktif : null,
        p_new_pin: new_pin ? String(new_pin).trim() : null
      });
    }
    const list = _lsTenants();
    const idx = list.findIndex(t => _normUser(t.username) === u);
    if (idx < 0 || list[idx].pin !== String(pin || "")) {
      return { ok: false, error: "Username atau PIN salah." };
    }
    list[idx].config = config && typeof config === "object" ? JSON.parse(JSON.stringify(config)) : {};
    if (nama_sekolah !== null && String(nama_sekolah).trim()) {
      list[idx].nama_sekolah = String(nama_sekolah).trim();
    }
    if (typeof aktif === "boolean") {
      list[idx].aktif = aktif;
    }
    if (new_pin && String(new_pin).trim()) {
      list[idx].pin = String(new_pin).trim();
    }
    _lsSet("dp_local_tenants", list);
    return { ok: true, tenant: _pubTenant(list[idx]) };
  },

  async pengujiResetData(username, pin) {
    const u = _normUser(username);
    if (this.isCloud()) {
      return await _rpc("dp_penguji_reset_data", { p_username: u, p_pin: String(pin || "") });
    }
    if (!_checkLocalAuth(u, String(pin || ""))) {
      return { ok: false, error: "Username atau PIN salah." };
    }
    localStorage.removeItem("dp_scores:" + u);
    localStorage.removeItem("dp_latihan:" + u);
    localStorage.removeItem("dp_students:" + u);
    return { ok: true };
  }
};
