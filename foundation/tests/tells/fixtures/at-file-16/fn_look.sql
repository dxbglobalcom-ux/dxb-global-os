-- The guarded "look" (PLAN.md §2 E, N.2): one private broadcast with no content on a topic of os, through
-- os.broadcast, that never undoes the work of the door that asked for it. It answers nothing when the row of the
-- "look" was written, and the server's five-character code for why when it was not — the refusal is caught.
-- Two failures are not caught, and undo the caller's work as they must: one that dooms the transaction itself
-- (class 40), and a cancellation — a statement's time run out, a cancel — which no handler of this kind sees.
-- It is granted to no one: the owner's doors call it — the writer of events for every event, and a door whose
-- write is no event (a desk entry, a tool call's start) for that write. The topic is the caller's to form from its
-- own rows, never from a caller's text; a topic that is no topic of os is the caller's fault and is raised.
-- Two settings its work depends on are fixed here, by name: row security is on, so the send's own rules judge it
-- whatever the session said; the time zone is UTC, so the send's row lands in the day the platform keeps.
-- The send waits for no lock longer than a quarter of a second — a "look" is never worth a door's wait, and a wait
-- given up is a send that failed; the bound is given back before the door goes on.
-- A row written is not a message delivered: a surface reads the state again on a clock of its own.
create or replace function os.fn_look(topic pg_catalog.text) returns pg_catalog.text
  language plpgsql security definer set search_path = pg_catalog, pg_temp set row_security = on set timezone = 'UTC'
as $door$
declare
  waits pg_catalog.text := pg_catalog.current_setting('lock_timeout');
begin
  if topic is null or topic not like 'os:_%' then
    raise exception 'os.fn_look: % is not a topic of os', pg_catalog.quote_nullable(topic) using errcode = 'invalid_parameter_value';
  end if;
  begin
    perform pg_catalog.set_config('lock_timeout', '250ms', true);
    perform os.broadcast(topic, 'look', '{}'::pg_catalog.jsonb);
    perform pg_catalog.set_config('lock_timeout', waits, true);
  exception when others then
    if pg_catalog.left(sqlstate, 2) = '40' then
      raise;
    end if;
    return sqlstate;
  end;
  return null;
end
$door$;
revoke all on function os.fn_look(pg_catalog.text) from public;
comment on function os.fn_look(pg_catalog.text) is 'door of doors: says "look" on a topic of os and never undoes its caller''s work — it answers the code of a send that failed';
