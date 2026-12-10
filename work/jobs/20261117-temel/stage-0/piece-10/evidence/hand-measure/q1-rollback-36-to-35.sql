
    BEGIN;
    SET LOCAL lock_timeout = 30000;
    SET LOCAL idle_in_transaction_session_timeout = 30000;
    SELECT pg_advisory_xact_lock(
      ('x' || encode(sha224((current_database() || '.pgboss.os_clock')::bytea), 'hex'))::bit(64)::bigint
  );
SELECT version::int/(version::int-35) from os_clock.version;
UPDATE os_clock.version SET version = '35';
    COMMIT;
  