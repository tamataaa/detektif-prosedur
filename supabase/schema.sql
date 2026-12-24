-- ============================================================
-- DETEKTIF PROSEDUR — SKEMA MULTI-TENANT SUPABASE
-- 5 Akun Penguji (3 Sekolah Aktif + 2 Cadangan)
-- Jalankan seluruh skrip ini di Supabase Dashboard -> SQL Editor
-- ============================================================

create extension if not exists pgcrypto;

-- ===== 1. TABEL UTAMA =====
create table if not exists public.dp_tenants (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  nama_sekolah text not null,
  pin_hash text not null,
  aktif boolean not null default true,
  config jsonb not null default '{}'::jsonb,
  bank_soal jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.dp_scores (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.dp_tenants(id) on delete cascade,
  nama text not null,
  kelas text not null,
  avatar text not null default '🕵️',
  mulai timestamptz,
  selesai timestamptz not null default now(),
  skor integer not null,
  max_skor integer not null,
  benar integer not null,
  gelar text not null,
  status text not null,
  jawab jsonb not null default '[]'::jsonb,
  sim boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_dp_scores_tenant_created
  on public.dp_scores (tenant_id, created_at asc);

create table if not exists public.dp_latihan (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.dp_tenants(id) on delete cascade,
  nama text not null,
  kelas text not null,
  avatar text not null default '🕵️',
  tahap smallint not null check (tahap in (2, 3)),
  waktu timestamptz not null default now(),
  jawab jsonb not null default '[]'::jsonb,
  benar integer not null,
  total integer not null,
  sim boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_dp_latihan_tenant_created
  on public.dp_latihan (tenant_id, created_at asc);

create table if not exists public.dp_students (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.dp_tenants(id) on delete cascade,
  nama text not null,
  kelas text not null,
  avatar text not null default '🕵️',
  progress jsonb not null default '{}'::jsonb,
  sim boolean not null default false,
  first_login_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create unique index if not exists idx_dp_students_unique
  on public.dp_students (tenant_id, lower(nama), kelas);

create index if not exists idx_dp_students_tenant_seen
  on public.dp_students (tenant_id, last_seen_at desc);

-- ===== 2. KEAMANAN: AKTIFKAN RLS (TANPA AKSES LANGSUNG ANON) =====
-- Seluruh baca/tulis dari browser melewati fungsi RPC SECURITY DEFINER di bawah
-- sehingga pin_hash tidak pernah terekspos dan data antar sekolah tetap terisolasi.
alter table public.dp_tenants enable row level security;
alter table public.dp_scores enable row level security;
alter table public.dp_latihan enable row level security;
alter table public.dp_students enable row level security;

-- ===== 3. FUNGSI RPC =====

-- 3.1 Daftar sekolah aktif untuk dropdown siswa
create or replace function public.dp_list_schools()
returns table(id uuid, username text, nama_sekolah text)
language sql
security definer
set search_path = public, extensions
as $$
  select t.id, t.username, t.nama_sekolah
  from public.dp_tenants t
  where t.aktif = true
  order by t.created_at asc;
$$;

-- 3.2 Data publik satu sekolah (config & bank soal, TANPA pin_hash)
create or replace function public.dp_get_tenant_public(p_username text)
returns jsonb
language sql
security definer
set search_path = public, extensions
as $$
  select jsonb_build_object(
    'id', t.id,
    'username', t.username,
    'nama_sekolah', t.nama_sekolah,
    'aktif', t.aktif,
    'config', t.config,
    'bank_soal', t.bank_soal
  )
  from public.dp_tenants t
  where lower(t.username) = lower(trim(p_username))
  limit 1;
$$;

-- 3.3 Simpan nilai kuis siswa
create or replace function public.dp_submit_score(
  p_username text,
  p_nama text,
  p_kelas text,
  p_avatar text,
  p_mulai timestamptz,
  p_selesai timestamptz,
  p_skor int,
  p_max int,
  p_benar int,
  p_gelar text,
  p_status text,
  p_jawab jsonb,
  p_sim boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_tenant_id uuid;
  v_id uuid;
begin
  if coalesce(trim(p_nama), '') = '' or coalesce(trim(p_kelas), '') = '' then
    raise exception 'Nama dan kelas wajib diisi.';
  end if;

  select id into v_tenant_id
  from public.dp_tenants
  where lower(username) = lower(trim(p_username))
  limit 1;

  if v_tenant_id is null then
    raise exception 'Sekolah tidak ditemukan.';
  end if;

  insert into public.dp_scores (
    tenant_id, nama, kelas, avatar, mulai, selesai,
    skor, max_skor, benar, gelar, status, jawab, sim
  ) values (
    v_tenant_id,
    trim(p_nama),
    trim(p_kelas),
    coalesce(nullif(trim(p_avatar), ''), '🕵️'),
    p_mulai,
    coalesce(p_selesai, now()),
    coalesce(p_skor, 0),
    coalesce(p_max, 100),
    coalesce(p_benar, 0),
    coalesce(p_gelar, ''),
    coalesce(p_status, ''),
    coalesce(p_jawab, '[]'::jsonb),
    coalesce(p_sim, false)
  )
  returning id into v_id;

  return v_id;
end;
$$;

-- 3.4 Simpan hasil latihan siswa (Tahap 2 & 3)
create or replace function public.dp_submit_latihan(
  p_username text,
  p_nama text,
  p_kelas text,
  p_avatar text,
  p_tahap smallint,
  p_waktu timestamptz,
  p_jawab jsonb,
  p_benar int,
  p_total int,
  p_sim boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_tenant_id uuid;
  v_id uuid;
begin
  if coalesce(trim(p_nama), '') = '' or coalesce(trim(p_kelas), '') = '' then
    raise exception 'Nama dan kelas wajib diisi.';
  end if;

  if p_tahap not in (2, 3) then
    raise exception 'Tahap latihan tidak valid.';
  end if;

  select id into v_tenant_id
  from public.dp_tenants
  where lower(username) = lower(trim(p_username))
  limit 1;

  if v_tenant_id is null then
    raise exception 'Sekolah tidak ditemukan.';
  end if;

  insert into public.dp_latihan (
    tenant_id, nama, kelas, avatar, tahap, waktu,
    jawab, benar, total, sim
  ) values (
    v_tenant_id,
    trim(p_nama),
    trim(p_kelas),
    coalesce(nullif(trim(p_avatar), ''), '🕵️'),
    p_tahap,
    coalesce(p_waktu, now()),
    coalesce(p_jawab, '[]'::jsonb),
    coalesce(p_benar, 0),
    coalesce(p_total, 0),
    coalesce(p_sim, false)
  )
  returning id into v_id;

  return v_id;
end;
$$;

-- 3.4b Catat/perbarui siswa masuk & progresnya (langsung muncul di dashboard penguji)
create or replace function public.dp_upsert_student(
  p_username text,
  p_nama text,
  p_kelas text,
  p_avatar text default '🕵️',
  p_progress jsonb default '{}'::jsonb,
  p_sim boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_tenant_id uuid;
  v_id uuid;
begin
  if coalesce(trim(p_nama), '') = '' or coalesce(trim(p_kelas), '') = '' then
    raise exception 'Nama dan kelas wajib diisi.';
  end if;

  select id into v_tenant_id
  from public.dp_tenants
  where lower(username) = lower(trim(p_username))
  limit 1;

  if v_tenant_id is null then
    raise exception 'Sekolah tidak ditemukan.';
  end if;

  insert into public.dp_students (
    tenant_id, nama, kelas, avatar, progress, sim, first_login_at, last_seen_at
  ) values (
    v_tenant_id,
    trim(p_nama),
    trim(p_kelas),
    coalesce(nullif(trim(p_avatar), ''), '🕵️'),
    coalesce(p_progress, '{}'::jsonb),
    coalesce(p_sim, false),
    now(),
    now()
  )
  on conflict (tenant_id, lower(nama), kelas)
  do update set
    nama = excluded.nama,
    avatar = excluded.avatar,
    progress = public.dp_students.progress || coalesce(excluded.progress, '{}'::jsonb),
    sim = excluded.sim,
    last_seen_at = now()
  returning id into v_id;

  return v_id;
end;
$$;

-- 3.5 Login penguji (Username + PIN)
create or replace function public.dp_penguji_login(
  p_username text,
  p_pin text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_t public.dp_tenants%rowtype;
begin
  select * into v_t
  from public.dp_tenants
  where lower(username) = lower(trim(p_username))
  limit 1;

  if v_t.id is null or coalesce(p_pin, '') = '' or crypt(p_pin, v_t.pin_hash) <> v_t.pin_hash then
    return jsonb_build_object('ok', false, 'error', 'Username atau PIN salah.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'tenant', jsonb_build_object(
      'id', v_t.id,
      'username', v_t.username,
      'nama_sekolah', v_t.nama_sekolah,
      'aktif', v_t.aktif,
      'config', v_t.config,
      'bank_soal', v_t.bank_soal
    )
  );
end;
$$;

-- 3.6 Ambil seluruh data dashboard milik satu penguji
create or replace function public.dp_penguji_dashboard_data(
  p_username text,
  p_pin text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_t public.dp_tenants%rowtype;
  v_scores jsonb;
  v_latihan jsonb;
  v_students jsonb;
begin
  select * into v_t
  from public.dp_tenants
  where lower(username) = lower(trim(p_username))
  limit 1;

  if v_t.id is null or coalesce(p_pin, '') = '' or crypt(p_pin, v_t.pin_hash) <> v_t.pin_hash then
    return jsonb_build_object('ok', false, 'error', 'Username atau PIN salah.');
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', s.id,
      'nama', s.nama,
      'kelas', s.kelas,
      'avatar', s.avatar,
      'mulai', s.mulai,
      'selesai', s.selesai,
      'skor', s.skor,
      'max', s.max_skor,
      'benar', s.benar,
      'gelar', s.gelar,
      'status', s.status,
      'jawab', s.jawab,
      'sim', s.sim
    ) order by s.created_at asc
  ), '[]'::jsonb)
  into v_scores
  from public.dp_scores s
  where s.tenant_id = v_t.id;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', l.id,
      'nama', l.nama,
      'kelas', l.kelas,
      'avatar', l.avatar,
      'tahap', l.tahap,
      'waktu', l.waktu,
      'jawab', l.jawab,
      'benar', l.benar,
      'total', l.total,
      'sim', l.sim
    ) order by l.created_at asc
  ), '[]'::jsonb)
  into v_latihan
  from public.dp_latihan l
  where l.tenant_id = v_t.id;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', st.id,
      'nama', st.nama,
      'kelas', st.kelas,
      'avatar', st.avatar,
      'progress', st.progress,
      'sim', st.sim,
      'first_login_at', st.first_login_at,
      'last_seen_at', st.last_seen_at
    ) order by st.first_login_at asc
  ), '[]'::jsonb)
  into v_students
  from public.dp_students st
  where st.tenant_id = v_t.id;

  return jsonb_build_object(
    'ok', true,
    'tenant', jsonb_build_object(
      'id', v_t.id,
      'username', v_t.username,
      'nama_sekolah', v_t.nama_sekolah,
      'aktif', v_t.aktif,
      'config', v_t.config,
      'bank_soal', v_t.bank_soal
    ),
    'scores', v_scores,
    'latihan', v_latihan,
    'students', v_students
  );
end;
$$;

-- 3.7 Simpan bank soal khusus sekolah ini
create or replace function public.dp_penguji_save_bank(
  p_username text,
  p_pin text,
  p_bank jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_t public.dp_tenants%rowtype;
begin
  select * into v_t
  from public.dp_tenants
  where lower(username) = lower(trim(p_username))
  limit 1;

  if v_t.id is null or coalesce(p_pin, '') = '' or crypt(p_pin, v_t.pin_hash) <> v_t.pin_hash then
    return jsonb_build_object('ok', false, 'error', 'Username atau PIN salah.');
  end if;

  update public.dp_tenants
  set bank_soal = p_bank,
      updated_at = now()
  where id = v_t.id;

  return jsonb_build_object('ok', true);
end;
$$;

-- 3.8 Simpan pengaturan, nama sekolah, status aktif, dan/atau PIN baru
create or replace function public.dp_penguji_save_config(
  p_username text,
  p_pin text,
  p_config jsonb,
  p_nama_sekolah text default null,
  p_aktif boolean default null,
  p_new_pin text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_t public.dp_tenants%rowtype;
begin
  select * into v_t
  from public.dp_tenants
  where lower(username) = lower(trim(p_username))
  limit 1;

  if v_t.id is null or coalesce(p_pin, '') = '' or crypt(p_pin, v_t.pin_hash) <> v_t.pin_hash then
    return jsonb_build_object('ok', false, 'error', 'Username atau PIN salah.');
  end if;

  update public.dp_tenants
  set config = coalesce(p_config, '{}'::jsonb),
      nama_sekolah = case
        when p_nama_sekolah is not null and trim(p_nama_sekolah) <> '' then trim(p_nama_sekolah)
        else nama_sekolah
      end,
      aktif = coalesce(p_aktif, aktif),
      pin_hash = case
        when p_new_pin is not null and trim(p_new_pin) <> '' then crypt(trim(p_new_pin), gen_salt('bf'))
        else pin_hash
      end,
      updated_at = now()
  where id = v_t.id
  returning * into v_t;

  return jsonb_build_object(
    'ok', true,
    'tenant', jsonb_build_object(
      'id', v_t.id,
      'username', v_t.username,
      'nama_sekolah', v_t.nama_sekolah,
      'aktif', v_t.aktif,
      'config', v_t.config,
      'bank_soal', v_t.bank_soal
    )
  );
end;
$$;

-- 3.9 Reset seluruh data nilai & latihan khusus sekolah ini
create or replace function public.dp_penguji_reset_data(
  p_username text,
  p_pin text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_t public.dp_tenants%rowtype;
begin
  select * into v_t
  from public.dp_tenants
  where lower(username) = lower(trim(p_username))
  limit 1;

  if v_t.id is null or coalesce(p_pin, '') = '' or crypt(p_pin, v_t.pin_hash) <> v_t.pin_hash then
    return jsonb_build_object('ok', false, 'error', 'Username atau PIN salah.');
  end if;

  delete from public.dp_scores where tenant_id = v_t.id;
  delete from public.dp_latihan where tenant_id = v_t.id;
  delete from public.dp_students where tenant_id = v_t.id;

  return jsonb_build_object('ok', true);
end;
$$;

-- ===== 4. HAK EKSEKUSI RPC =====
grant execute on function public.dp_list_schools() to anon, authenticated;
grant execute on function public.dp_get_tenant_public(text) to anon, authenticated;
grant execute on function public.dp_submit_score(text, text, text, text, timestamptz, timestamptz, int, int, int, text, text, jsonb, boolean) to anon, authenticated;
grant execute on function public.dp_submit_latihan(text, text, text, text, smallint, timestamptz, jsonb, int, int, boolean) to anon, authenticated;
grant execute on function public.dp_upsert_student(text, text, text, text, jsonb, boolean) to anon, authenticated;
grant execute on function public.dp_penguji_login(text, text) to anon, authenticated;
grant execute on function public.dp_penguji_dashboard_data(text, text) to anon, authenticated;
grant execute on function public.dp_penguji_save_bank(text, text, jsonb) to anon, authenticated;
grant execute on function public.dp_penguji_save_config(text, text, jsonb, text, boolean, text) to anon, authenticated;
grant execute on function public.dp_penguji_reset_data(text, text) to anon, authenticated;

-- ===== 5. SEED 5 AKUN AWAL =====
-- Catatan: Ganti PIN default dari Dashboard Penguji -> tab Pengaturan setelah login pertama.
insert into public.dp_tenants (username, nama_sekolah, pin_hash, aktif)
values
  ('smp4sultanagung',    'SMP 4 SULTAN AGUNG SEMARANG',      crypt('sultan4123', gen_salt('bf')),      true),
  ('smpn1paninggaran',   'SMP N 1 PANINGGARAN',              crypt('paninggaran123', gen_salt('bf')),  true),
  ('smpsyubbanulwathon', 'SMP SYUBBANUL WATHON TEGALREJO',   crypt('syubbanul123', gen_salt('bf')),    true),
  ('sekolah4',           'Sekolah Cadangan 1',               crypt('cadangan4123', gen_salt('bf')),    false),
  ('sekolah5',           'Sekolah Cadangan 2',               crypt('cadangan5123', gen_salt('bf')),    false)
on conflict (username) do nothing;
