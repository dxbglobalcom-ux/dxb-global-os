-- The clock's own schema: pg-boss 12.25.1's objects, schema version 36, owned by os_owner.
-- Between the two marked lines stands the library's own construction text for this schema — made without its
-- CREATE SCHEMA line (the installer makes the schema; the owner may not) and without its BEGIN and COMMIT (the chain
-- holds the transaction). Not one byte of it is ours. A test holds it equal to what the installed library gives.
-- The library's last statement writes its schema version into os_clock.version: that row is this step's record.
create schema os_clock authorization os_owner;
set local role os_owner;
-- >>> pg-boss construction text

    SET LOCAL lock_timeout = 30000;
    SET LOCAL idle_in_transaction_session_timeout = 30000;
    SELECT pg_advisory_xact_lock(
      ('x' || encode(sha224((current_database() || '.pgboss.os_clock')::bytea), 'hex'))::bit(64)::bigint
  );
;

    CREATE TYPE os_clock.job_state AS ENUM (
      'created',
      'retry',
      'active',
      'completed',
      'cancelled',
      'failed'
    )
  ;

    CREATE TABLE os_clock.version (
      version int primary key,
      cron_on timestamp with time zone,
      bam_on timestamp with time zone,
      flow_on timestamp with time zone
    )
  ;

    CREATE TABLE os_clock.queue (
      name text NOT NULL,
      policy text NOT NULL,
      retry_limit int NOT NULL,
      retry_delay int NOT NULL,
      retry_backoff bool NOT NULL,
      retry_delay_max int,
      expire_seconds int NOT NULL,
      retention_seconds int NOT NULL,
      deletion_seconds int NOT NULL,
      dead_letter text REFERENCES os_clock.queue (name) CHECK (dead_letter IS DISTINCT FROM name),
      partition bool NOT NULL,
      table_name text NOT NULL,
      deferred_count int NOT NULL default 0,
      queued_count int NOT NULL default 0,
      ready_count int NOT NULL default 0,
      warning_queued int NOT NULL default 0,
      active_count int NOT NULL default 0,
      failed_count int NOT NULL default 0,
      total_count int NOT NULL default 0,
      ready_history int[] NOT NULL default '{}',
      heartbeat_seconds int,
      notify bool NOT NULL DEFAULT false,
      singletons_active text[],
      monitor_on timestamp with time zone,
      maintain_on timestamp with time zone,
      created_on timestamp with time zone not null default now(),
      updated_on timestamp with time zone not null default now(),
      PRIMARY KEY (name)
    )
  ;

    CREATE TABLE os_clock.schedule (
      name text REFERENCES os_clock.queue ON DELETE CASCADE,
      key text not null DEFAULT '',
      cron text not null,
      timezone text,
      data jsonb,
      options jsonb,
      created_on timestamp with time zone not null default now(),
      updated_on timestamp with time zone not null default now(),
      PRIMARY KEY (name, key)
    )
  ;

    CREATE TABLE os_clock.subscription (
      event text not null,
      name text not null REFERENCES os_clock.queue ON DELETE CASCADE,
      created_on timestamp with time zone not null default now(),
      updated_on timestamp with time zone not null default now(),
      PRIMARY KEY(event, name)
    )
  ;

    CREATE TABLE os_clock.bam (
      id uuid PRIMARY KEY default gen_random_uuid(),
      name text NOT NULL,
      version int NOT NULL,
      status text NOT NULL DEFAULT 'pending',
      queue text,
      table_name text NOT NULL,
      command text NOT NULL,
      error text,
      -- clock_timestamp() (not now()) so multiple job_table_run_async() enqueues within a single
      -- migration transaction keep their insertion order — BAM applies queued commands in created_on
      -- order, and some migrations enqueue an ordered drop-then-rebuild pair (see migration v33).
      created_on timestamp with time zone NOT NULL DEFAULT clock_timestamp(),
      started_on timestamp with time zone,
      completed_on timestamp with time zone
    )
  ;

    CREATE FUNCTION os_clock.job_table_format(command text, table_name text)
    RETURNS text AS
    $$
      SELECT format(
        replace(
          replace(command, '.job', '.%1$I'),
          'job_i', '%1$s_i'
        ),
        table_name
      );
    $$
    LANGUAGE sql IMMUTABLE;
  ;

    CREATE FUNCTION os_clock.job_table_run(command text, tbl_name text DEFAULT NULL, queue_name text DEFAULT NULL)
    RETURNS VOID AS
    $$
    DECLARE
      tbl RECORD;
    BEGIN
      IF queue_name IS NOT NULL THEN
        SELECT table_name INTO tbl_name FROM os_clock.queue WHERE name = queue_name;
      END IF;

      IF tbl_name IS NOT NULL THEN
        EXECUTE os_clock.job_table_format(command, tbl_name);
        RETURN;
      END IF;

      EXECUTE os_clock.job_table_format(command, 'job_common');

      FOR tbl IN SELECT table_name FROM os_clock.queue WHERE partition = true
      LOOP
        EXECUTE os_clock.job_table_format(command, tbl.table_name);
      END LOOP;
    END;
    $$
    LANGUAGE plpgsql;
  ;

    CREATE FUNCTION os_clock.job_table_run_async(command_name text, version int, command text, tbl_name text DEFAULT NULL, queue_name text DEFAULT NULL)
    RETURNS VOID AS
    $$
    BEGIN
      IF queue_name IS NOT NULL THEN
        SELECT table_name INTO tbl_name FROM os_clock.queue WHERE name = queue_name;
      END IF;

      IF tbl_name IS NOT NULL THEN
        INSERT INTO os_clock.bam (name, version, status, queue, table_name, command)
        VALUES (
          command_name,
          version,
          'pending',
          queue_name,
          tbl_name,
          os_clock.job_table_format(command, tbl_name)
        );
        RETURN;
      END IF;

      INSERT INTO os_clock.bam (name, version, status, queue, table_name, command)
      SELECT
        command_name,
        version,
        'pending',
        NULL,
        'job_common',
        os_clock.job_table_format(command, 'job_common')
      UNION ALL
      SELECT
        command_name,
        version,
        'pending',
        queue.name,
        queue.table_name,
        os_clock.job_table_format(command, queue.table_name)
      FROM os_clock.queue
      WHERE partition = true;
    END;
    $$
    LANGUAGE plpgsql;
  ;

    CREATE TABLE os_clock.job (
      id uuid not null default gen_random_uuid(),
      name text not null,
      priority integer not null default(0),
      data jsonb,
      state os_clock.job_state not null default 'created',
      retry_limit integer not null default 2,
      retry_count integer not null default 0,
      retry_delay integer not null default 0,
      retry_backoff boolean not null default false,
      retry_delay_max integer,
      expire_seconds int not null default 900,
      deletion_seconds int not null default 604800,
      singleton_key text,
      singleton_on timestamp without time zone,
      group_id text,
      group_tier text,
      start_after timestamp with time zone not null default now(),
      created_on timestamp with time zone not null default now(),
      started_on timestamp with time zone,
      completed_on timestamp with time zone,
      keep_until timestamp with time zone NOT NULL default now() + interval '1209600',
      output jsonb,
      dead_letter text,
      policy text,
      heartbeat_on timestamp with time zone,
      heartbeat_seconds int,
      blocked boolean not null default false,
      blocking boolean not null default false,
      pending_dependencies int not null default 0,
      source_name text,
      source_id uuid,
      source_created_on timestamp with time zone,
      source_retry_count int
    ) PARTITION BY LIST (name)
  ;
ALTER TABLE os_clock.job ADD PRIMARY KEY (name, id);

    CREATE TABLE os_clock.job_common (LIKE os_clock.job INCLUDING GENERATED INCLUDING DEFAULTS);

    SELECT os_clock.job_table_run($cmd$ALTER TABLE os_clock.job ADD PRIMARY KEY (name, id)$cmd$, 'job_common');
    SELECT os_clock.job_table_run($cmd$ALTER TABLE os_clock.job ADD CONSTRAINT q_fkey FOREIGN KEY (name) REFERENCES os_clock.queue (name) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED$cmd$, 'job_common');
    SELECT os_clock.job_table_run($cmd$ALTER TABLE os_clock.job ADD CONSTRAINT dlq_fkey FOREIGN KEY (dead_letter) REFERENCES os_clock.queue (name) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED$cmd$, 'job_common');
    SELECT os_clock.job_table_run($cmd$CREATE UNIQUE INDEX job_i1 ON os_clock.job (name, COALESCE(singleton_key, '')) WHERE state = 'created' AND policy = 'short'$cmd$, 'job_common');
    SELECT os_clock.job_table_run($cmd$CREATE UNIQUE INDEX job_i2 ON os_clock.job (name, COALESCE(singleton_key, '')) WHERE state = 'active' AND policy = 'singleton'$cmd$, 'job_common');
    SELECT os_clock.job_table_run($cmd$CREATE UNIQUE INDEX job_i3 ON os_clock.job (name, state, COALESCE(singleton_key, '')) WHERE state <= 'active' AND policy = 'stately'$cmd$, 'job_common');
    SELECT os_clock.job_table_run($cmd$CREATE UNIQUE INDEX job_i6 ON os_clock.job (name, COALESCE(singleton_key, '')) WHERE state <= 'active' AND policy = 'exclusive'$cmd$, 'job_common');
    SELECT os_clock.job_table_run($cmd$CREATE UNIQUE INDEX job_i8 ON os_clock.job (name, singleton_key) WHERE state IN ('active', 'retry', 'failed') AND policy = 'key_strict_fifo'$cmd$, 'job_common');
    SELECT os_clock.job_table_run($cmd$ALTER TABLE os_clock.job ADD CONSTRAINT job_key_strict_fifo_singleton_key_check CHECK (NOT (policy = 'key_strict_fifo' AND singleton_key IS NULL))$cmd$, 'job_common');
    SELECT os_clock.job_table_run($cmd$CREATE UNIQUE INDEX job_i4 ON os_clock.job (name, singleton_on, COALESCE(singleton_key, '')) WHERE state <> 'cancelled' AND singleton_on IS NOT NULL$cmd$, 'job_common');
    SELECT os_clock.job_table_run($cmd$CREATE INDEX job_i5 ON os_clock.job (name, start_after) WHERE state < 'active' AND NOT blocked$cmd$, 'job_common');
    SELECT os_clock.job_table_run($cmd$CREATE INDEX job_i7 ON os_clock.job (name, group_id) WHERE state = 'active' AND group_id IS NOT NULL$cmd$, 'job_common');
    SELECT os_clock.job_table_run($cmd$CREATE INDEX job_i9 ON os_clock.job (name, id) WHERE blocking AND state = 'completed'$cmd$, 'job_common');

    ALTER TABLE os_clock.job ATTACH PARTITION os_clock.job_common DEFAULT;
  ;

    CREATE TABLE os_clock.warning (
      id uuid PRIMARY KEY default gen_random_uuid(),
      type text NOT NULL,
      message text NOT NULL,
      data jsonb,
      created_on timestamp with time zone NOT NULL DEFAULT now()
    )
  ;
CREATE INDEX warning_i1 ON os_clock.warning (created_on DESC);

    CREATE TABLE os_clock.queue_stats (
      id uuid NOT NULL DEFAULT gen_random_uuid(),
      name text NOT NULL,
      deferred_count int NOT NULL DEFAULT 0,
      queued_count   int NOT NULL DEFAULT 0,
      ready_count    int NOT NULL DEFAULT 0,
      active_count   int NOT NULL DEFAULT 0,
      failed_count   int NOT NULL DEFAULT 0,
      total_count    int NOT NULL DEFAULT 0,
      captured_on timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (id, captured_on)
    ) PARTITION BY RANGE (captured_on)
  ;
CREATE INDEX queue_stats_i1 ON os_clock.queue_stats (name, captured_on DESC) INCLUDE (deferred_count, queued_count, ready_count, active_count, failed_count, total_count);

    DO $$
    DECLARE
      d date;
      i int;
      part_name text;
    BEGIN
      FOR i IN 0..1 LOOP
        d := (now() AT TIME ZONE 'UTC')::date + i;
        part_name := 'queue_stats_' || to_char(d, 'YYYYMMDD');
        IF NOT EXISTS (
          SELECT 1 FROM pg_class c
          JOIN pg_namespace n ON n.oid = c.relnamespace
          WHERE n.nspname = 'os_clock' AND c.relname = part_name
        ) THEN
          EXECUTE format(
            'CREATE TABLE os_clock.%I PARTITION OF os_clock.queue_stats FOR VALUES FROM (%L) TO (%L)',
            part_name,
            to_char(d, 'YYYY-MM-DD') || ' 00:00:00+00',
            to_char(d + 1, 'YYYY-MM-DD') || ' 00:00:00+00'
          );
        END IF;
      END LOOP;
    END;
    $$
  ;

    CREATE TABLE os_clock.job_dependency (
      child_name text NOT NULL,
      child_id uuid NOT NULL,
      parent_name text NOT NULL,
      parent_id uuid NOT NULL,
      PRIMARY KEY (child_name, child_id, parent_name, parent_id)
    )
  ;
CREATE INDEX IF NOT EXISTS job_dep_parent_idx ON os_clock.job_dependency (parent_name, parent_id);

    CREATE FUNCTION os_clock.create_queue(queue_name text, options jsonb)
    RETURNS VOID AS
    $$
    DECLARE
      tablename varchar := CASE WHEN options->>'partition' = 'true'
                            THEN 'j' || encode(sha224(queue_name::bytea), 'hex')
                            ELSE 'job_common'
                            END;
      queue_created_on timestamptz;
    BEGIN

      WITH q as (
        INSERT INTO os_clock.queue (
          name,
          policy,
          retry_limit,
          retry_delay,
          retry_backoff,
          retry_delay_max,
          expire_seconds,
          retention_seconds,
          deletion_seconds,
          warning_queued,
          dead_letter,
          partition,
          table_name,
          heartbeat_seconds,
          notify
        )
        VALUES (
          queue_name,
          options->>'policy',
          COALESCE((options->>'retryLimit')::int, 2),
          COALESCE((options->>'retryDelay')::int, 0),
          COALESCE((options->>'retryBackoff')::bool, false),
          (options->>'retryDelayMax')::int,
          COALESCE((options->>'expireInSeconds')::int, 900),
          COALESCE((options->>'retentionSeconds')::int, 1209600),
          COALESCE((options->>'deleteAfterSeconds')::int, 604800),
          COALESCE((options->>'warningQueueSize')::int, 0),
          options->>'deadLetter',
          COALESCE((options->>'partition')::bool, false),
          tablename,
          (options->>'heartbeatSeconds')::int,
          COALESCE((options->>'notify')::bool, false)
        )
        ON CONFLICT DO NOTHING
        RETURNING created_on
      )
      SELECT created_on into queue_created_on from q;

      IF queue_created_on IS NULL OR options->>'partition' IS DISTINCT FROM 'true' THEN
        RETURN;
      END IF;

      EXECUTE format('CREATE TABLE os_clock.%I (LIKE os_clock.job INCLUDING DEFAULTS)', tablename);

      EXECUTE os_clock.job_table_format($cmd$ALTER TABLE os_clock.job ADD PRIMARY KEY (name, id)$cmd$, tablename);
      EXECUTE os_clock.job_table_format($cmd$ALTER TABLE os_clock.job ADD CONSTRAINT q_fkey FOREIGN KEY (name) REFERENCES os_clock.queue (name) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED$cmd$, tablename);
      EXECUTE os_clock.job_table_format($cmd$ALTER TABLE os_clock.job ADD CONSTRAINT dlq_fkey FOREIGN KEY (dead_letter) REFERENCES os_clock.queue (name) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED$cmd$, tablename);

      EXECUTE os_clock.job_table_format($cmd$CREATE INDEX job_i5 ON os_clock.job (name, start_after) WHERE state < 'active' AND NOT blocked$cmd$, tablename);
      EXECUTE os_clock.job_table_format($cmd$CREATE UNIQUE INDEX job_i4 ON os_clock.job (name, singleton_on, COALESCE(singleton_key, '')) WHERE state <> 'cancelled' AND singleton_on IS NOT NULL$cmd$, tablename);
      EXECUTE os_clock.job_table_format($cmd$CREATE INDEX job_i7 ON os_clock.job (name, group_id) WHERE state = 'active' AND group_id IS NOT NULL$cmd$, tablename);
      EXECUTE os_clock.job_table_format($cmd$CREATE INDEX job_i9 ON os_clock.job (name, id) WHERE blocking AND state = 'completed'$cmd$, tablename);

      IF options->>'policy' = 'short' THEN
        EXECUTE os_clock.job_table_format($cmd$CREATE UNIQUE INDEX job_i1 ON os_clock.job (name, COALESCE(singleton_key, '')) WHERE state = 'created' AND policy = 'short'$cmd$, tablename);
      ELSIF options->>'policy' = 'singleton' THEN
        EXECUTE os_clock.job_table_format($cmd$CREATE UNIQUE INDEX job_i2 ON os_clock.job (name, COALESCE(singleton_key, '')) WHERE state = 'active' AND policy = 'singleton'$cmd$, tablename);
      ELSIF options->>'policy' = 'stately' THEN
        EXECUTE os_clock.job_table_format($cmd$CREATE UNIQUE INDEX job_i3 ON os_clock.job (name, state, COALESCE(singleton_key, '')) WHERE state <= 'active' AND policy = 'stately'$cmd$, tablename);
      ELSIF options->>'policy' = 'exclusive' THEN
        EXECUTE os_clock.job_table_format($cmd$CREATE UNIQUE INDEX job_i6 ON os_clock.job (name, COALESCE(singleton_key, '')) WHERE state <= 'active' AND policy = 'exclusive'$cmd$, tablename);
      ELSIF options->>'policy' = 'key_strict_fifo' THEN
        EXECUTE os_clock.job_table_format($cmd$CREATE UNIQUE INDEX job_i8 ON os_clock.job (name, singleton_key) WHERE state IN ('active', 'retry', 'failed') AND policy = 'key_strict_fifo'$cmd$, tablename);
        EXECUTE os_clock.job_table_format($cmd$ALTER TABLE os_clock.job ADD CONSTRAINT job_key_strict_fifo_singleton_key_check CHECK (NOT (policy = 'key_strict_fifo' AND singleton_key IS NULL))$cmd$, tablename);
      END IF;

      EXECUTE format('ALTER TABLE os_clock.%I ADD CONSTRAINT cjc CHECK (name=%L)', tablename, queue_name);
      EXECUTE format('ALTER TABLE os_clock.job ATTACH PARTITION os_clock.%I FOR VALUES IN (%L)', tablename, queue_name);
    END;
    $$
    LANGUAGE plpgsql;
  ;

    CREATE FUNCTION os_clock.delete_queue(queue_name text)
    RETURNS VOID AS
    $$
    DECLARE
      v_table varchar;
      v_partition bool;
    BEGIN
      
      SELECT table_name, partition
      FROM os_clock.queue
      WHERE name = queue_name
      INTO v_table, v_partition;

      IF v_partition THEN
        EXECUTE format('DROP TABLE IF EXISTS os_clock.%I', v_table);
      ELSE
        EXECUTE format('DELETE FROM os_clock.%I WHERE name = %L', v_table, queue_name);
      END IF;
    
      DELETE FROM os_clock.queue WHERE name = queue_name;
    END;
    $$
    LANGUAGE plpgsql;
  ;
INSERT INTO os_clock.version(version) VALUES ('36');
-- <<< pg-boss construction text
-- Ours, on the library's table. The engine's login writes rows of queue, and the library puts two of a row's values
-- into SQL text that a later, more privileged session would run — table_name unquoted, name between single quotes
-- (piece 10 SPEC §9). So a row can only name the one shared job table, and a queue's name can only be what the
-- library's own rule allows (attorney.js: letters, digits, underscore, period, hyphen, slash). The foundation's clock
-- has no partitioned queue.
alter table os_clock.queue add constraint queue_in_job_common check (not partition and table_name = 'job_common');
alter table os_clock.queue add constraint queue_name_plain check (name ~ '^[A-Za-z0-9_./-]+$');
-- The library makes two partitions of queue_stats named by the day of the install. They are dropped, so that the
-- schema is the same on every day; the statistics they would hold are never switched on.
do $os$
declare p pg_catalog.regclass;
begin
  for p in select i.inhrelid::pg_catalog.regclass from pg_catalog.pg_inherits i
           where i.inhparent = 'os_clock.queue_stats'::pg_catalog.regclass loop
    execute pg_catalog.format('drop table %s', p);
  end loop;
end $os$;
