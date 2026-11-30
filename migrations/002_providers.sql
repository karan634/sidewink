alter table users alter column password_hash drop not null;

alter table users add column provider text not null default 'email';

create table identities (
  provider text not null,
  subject text not null,
  user_id text not null references users (id),
  primary key (provider, subject)
);

create index identities_user_idx on identities (user_id);

create table oauth_states (
  state text primary key,
  provider text not null,
  verifier text not null,
  nonce text not null,
  intent text not null,
  expires_at timestamptz not null
);
