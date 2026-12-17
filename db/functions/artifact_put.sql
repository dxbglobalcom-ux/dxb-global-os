-- The job lock orders versions of every name, including abandoned attempts.
-- A retry gets the first answer even if another run now holds the part.
create or replace function os.artifact_put(run pg_catalog.uuid, name pg_catalog.text,
  base pg_catalog.int4, about pg_catalog.text, files pg_catalog.text) returns pg_catalog.int4
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  controls constant pg_catalog.text := E'[\\u0001-\\u001f\\u007f-\\u009f\\u2028\\u2029\\U000e0000-\\U000e007f]';
  edges    constant pg_catalog.text := E'[\\u0020\\u00a0\\u00ad\\u061c\\u1680\\u180e\\u2000-\\u200f\\u202a-\\u202f\\u205f-\\u206f\\u3000\\ufeff]';
  service pg_catalog.uuid;
  opener  pg_catalog.uuid;
  parent  pg_catalog.uuid;
  child   pg_catalog.uuid;
  acting  pg_catalog.uuid;
  lines    pg_catalog.text[];
  line     pg_catalog.text;
  path     pg_catalog.text;
  paths    pg_catalog.text[] := '{}';
  previous pg_catalog.text;
  total    pg_catalog.int8 := 0;
  original pg_catalog.record;
  current_version pg_catalog.int4;
  highest  pg_catalog.int4;
  made     pg_catalog.int4;
begin
  if artifact_put.files is null or pg_catalog.octet_length(artifact_put.files) > 600000 then
    raise exception 'os.artifact_put: give a list of at most 600000 bytes' using errcode = 'invalid_parameter_value';
  end if;
  if artifact_put.run is null or artifact_put.name is null or pg_catalog.char_length(artifact_put.name) not between 1 and 64 or
     artifact_put.name collate pg_catalog."C" !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or
     artifact_put.base is null or artifact_put.base not between 0 and 2147483646 then
    raise exception 'os.artifact_put: give a run, a name and a valid base' using errcode = 'invalid_parameter_value';
  end if;
  if artifact_put.about is null or pg_catalog.char_length(artifact_put.about) not between 1 and 200 or
     artifact_put.about collate pg_catalog."C" ~ controls or
     (pg_catalog.left(artifact_put.about, 1) || pg_catalog.right(artifact_put.about, 1)) collate pg_catalog."C" ~ edges then
    raise exception 'os.artifact_put: give one visible line of at most 200 characters as the description'
      using errcode = 'invalid_parameter_value';
  end if;

  -- The final line feed leaves one empty field after the last file.
  lines := pg_catalog.string_to_array(artifact_put.files, E'\n');
  if pg_catalog.cardinality(lines) not between 3 and 2002 or lines[1] <> 'artifact 1' or
     lines[pg_catalog.cardinality(lines)] <> '' then
    raise exception 'os.artifact_put: give a complete list of 1 to 2000 files' using errcode = 'invalid_parameter_value';
  end if;
  foreach line in array lines[2:pg_catalog.cardinality(lines)-1] loop
    if pg_catalog.octet_length(line) > 276 or
       line collate pg_catalog."C" !~ '^[0-9a-f]{64} (0|[1-9][0-9]{0,9}) [A-Za-z0-9_][A-Za-z0-9_./-]*$' then
      raise exception 'os.artifact_put: give a hash, size and path per line' using errcode = 'invalid_parameter_value';
    end if;
    total := total + pg_catalog.split_part(line, ' ', 2)::pg_catalog.int8;
    path := pg_catalog.split_part(line, ' ', 3);
    if total > 2147483648 or pg_catalog.octet_length(path) > 200 or
       path collate pg_catalog."C" ~ '/($|[./-])' or path collate pg_catalog."C" <= previous then
      raise exception 'os.artifact_put: check the total size, paths and their order' using errcode = 'invalid_parameter_value';
    end if;
    paths := pg_catalog.array_append(paths, path);
    previous := path;
  end loop;

  -- Sort the separator before every legal character. A file used as
  -- a folder then stands beside its first descendant, even with x-y
  -- between x and x/y in the original order.
  if exists (
    select 1 from (
      select p.value, pg_catalog.lag(p.value) over (
        order by pg_catalog.translate(p.value, '/', '!') collate pg_catalog."C") as prior_path
        from pg_catalog.unnest(paths) p(value)
    ) ordered where pg_catalog.starts_with(ordered.value, ordered.prior_path || '/')
  ) then
    raise exception 'os.artifact_put: a file cannot also be a folder' using errcode = 'invalid_parameter_value';
  end if;
  if pg_catalog.current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'os.artifact_put: law.read_committed: use a read committed transaction' using errcode = 'OS001';
  end if;
  if os.fn_looks_secret(artifact_put.name) then
    raise exception 'os.artifact_put: artifact.looks_secret: check the name' using errcode = 'OS001';
  end if;
  if os.fn_looks_secret(artifact_put.about) then
    raise exception 'os.artifact_put: artifact.looks_secret: check the description' using errcode = 'OS001';
  end if;
  for i in 1 .. pg_catalog.cardinality(paths) loop
    if os.fn_looks_secret(paths[i]) then
      raise exception 'os.artifact_put: artifact.looks_secret: check file %', i using errcode = 'OS001';
    end if;
  end loop;
  service := os.fn_actor();
  if service is null then
    raise exception 'os.artifact_put: the session has no principal' using errcode = 'insufficient_privilege';
  end if;

  -- Only these two facts are fixed before the waits. A foreign run never holds the job.
  select r.job_id, r.opened_by into parent, opener from os.runs r where r.id = artifact_put.run;
  if not found then
    raise exception 'os.artifact_put: the run has no row' using errcode = 'invalid_parameter_value';
  end if;
  if opener <> service then
    raise exception 'os.artifact_put: run.not_yours: another service opened this run' using errcode = 'OS001';
  end if;
  perform j.id from os.jobs j where j.id = parent for no key update;

  select v.number, v.base, v.about, v.files into original from os.artifacts v
   where v.run_id = artifact_put.run and v.name = artifact_put.name;
  if found then
    if original.base = artifact_put.base and original.about = artifact_put.about and original.files = artifact_put.files then
      return original.number;
    end if;
    raise exception 'os.artifact_put: artifact.already_in: this run already used the name' using errcode = 'OS001';
  end if;
  begin
    select a.part, a.actor into strict child, acting from os.fn_run_may_act(artifact_put.run) a;
  exception when sqlstate 'OS001' or invalid_parameter_value or insufficient_privilege then
    raise exception using errcode = sqlstate,
      message = pg_catalog.replace(sqlerrm, 'os.fn_run_may_act:', 'os.artifact_put:');
  end;
  if not exists (select 1 from os.parts p where p.id = child and p.kind = 'work') then
    raise exception 'os.artifact_put: artifact.not_a_maker: only a work part may hand in a version' using errcode = 'OS001';
  end if;

  select pg_catalog.max(v.version) filter (where v.in_force), pg_catalog.max(v.version)
    into current_version, highest from os.fn_artifacts(parent) v where v.name = artifact_put.name;
  if coalesce(current_version, 0) <> artifact_put.base then
    raise exception 'os.artifact_put: artifact.moved_on: check the version in force' using errcode = 'OS001';
  end if;
  if exists (
    select 1 from os.artifacts v join os.runs r on r.id = v.run_id
     where v.job_id = parent and v.name = artifact_put.name and v.version > artifact_put.base
       and v.part_id <> child and r.ended_at is null
  ) then
    raise exception 'os.artifact_put: artifact.name_taken: another part is using that name' using errcode = 'OS001';
  end if;

  select coalesce(pg_catalog.max(v.number), 0) + 1 into made from os.artifacts v where v.job_id = parent;
  insert into os.artifacts (job_id, number, name, base, version, about, files, hash, part_id, run_id, made_by, made_at)
  values (parent, made, artifact_put.name, artifact_put.base, coalesce(highest, 0) + 1, artifact_put.about,
          artifact_put.files, pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(artifact_put.files, 'UTF8')), 'hex'),
          child, artifact_put.run, acting, pg_catalog.clock_timestamp());
  perform os.fn_event('artifact.added', acting, null, null, null, child, artifact_put.run,
                      pg_catalog.jsonb_build_object('artifact', made), false);
  return made;
end
$door$;
revoke all on function os.artifact_put(pg_catalog.uuid, pg_catalog.text, pg_catalog.int4, pg_catalog.text, pg_catalog.text) from public;
grant execute on function os.artifact_put(pg_catalog.uuid, pg_catalog.text, pg_catalog.int4, pg_catalog.text, pg_catalog.text) to os_engine;
comment on function os.artifact_put(pg_catalog.uuid, pg_catalog.text, pg_catalog.int4, pg_catalog.text, pg_catalog.text) is 'door: record a version and return its number on this job';
