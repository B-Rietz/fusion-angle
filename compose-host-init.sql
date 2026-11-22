-- The host step, run once per fresh data directory by
-- the image's first login, a superuser (compose's
-- fa_root). A non-superuser host grants itself fa_owner
-- WITH SET TRUE, INHERIT FALSE after creating it and
-- before the two ALTERs (spec decision 14). The owner
-- login's password comes from the environment, never
-- this file.
\getenv owner_pw FA_POSTGRES_OWNER_PASSWORD
SELECT to_regrole('fa_owner') IS NULL AS absent \gset
\if :absent
CREATE ROLE fa_owner NOLOGIN CREATEROLE;
\endif
SELECT to_regrole('fa_owner_compose') IS NULL AS absent \gset
\if :absent
CREATE ROLE fa_owner_compose LOGIN PASSWORD :'owner_pw'
    IN ROLE fa_owner;
\endif
ALTER DATABASE fa_ledger OWNER TO fa_owner;
ALTER SCHEMA public OWNER TO fa_owner;
