create table users (
  id text primary key,
  email text not null unique,
  password_hash text not null,
  email_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table sessions (
  token_hash text primary key,
  user_id text not null references users (id),
  expires_at timestamptz not null
);

create table email_codes (
  id text primary key,
  user_id text not null references users (id),
  purpose text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0
);

create index email_codes_user_idx on email_codes (user_id, purpose);
