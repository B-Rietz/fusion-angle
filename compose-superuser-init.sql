-- The superuser step, run once per fresh data directory
-- after the host step: the four rights PUBLIC holds that
-- only a superuser can take back. plpgsql and the
-- catalogs return to fa_owner, which creates a plpgsql
-- function and reads the catalogs. Functions are named
-- in their regprocedure text.
REVOKE USAGE ON LANGUAGE plpgsql FROM PUBLIC;
GRANT USAGE ON LANGUAGE plpgsql TO fa_owner;
REVOKE EXECUTE ON FUNCTION
    lo_creat(integer),
    lo_create(oid),
    lo_from_bytea(oid,bytea),
    lo_import(text),
    lo_import(text,oid)
    FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION
    pg_advisory_lock(bigint),
    pg_advisory_lock(integer,integer),
    pg_advisory_lock_shared(bigint),
    pg_advisory_lock_shared(integer,integer),
    pg_advisory_unlock(bigint),
    pg_advisory_unlock(integer,integer),
    pg_advisory_unlock_shared(bigint),
    pg_advisory_unlock_shared(integer,integer),
    pg_advisory_xact_lock(bigint),
    pg_advisory_xact_lock(integer,integer),
    pg_advisory_xact_lock_shared(bigint),
    pg_advisory_xact_lock_shared(integer,integer),
    pg_try_advisory_lock(bigint),
    pg_try_advisory_lock(integer,integer),
    pg_try_advisory_lock_shared(bigint),
    pg_try_advisory_lock_shared(integer,integer),
    pg_try_advisory_xact_lock(bigint),
    pg_try_advisory_xact_lock(integer,integer),
    pg_try_advisory_xact_lock_shared(bigint),
    pg_try_advisory_xact_lock_shared(integer,integer),
    pg_advisory_unlock_all()
    FROM PUBLIC;
REVOKE SELECT ON ALL TABLES IN SCHEMA pg_catalog FROM PUBLIC;
REVOKE SELECT ON ALL TABLES IN SCHEMA information_schema
    FROM PUBLIC;
GRANT SELECT ON ALL TABLES IN SCHEMA pg_catalog TO fa_owner;
GRANT SELECT ON ALL TABLES IN SCHEMA information_schema
    TO fa_owner;
