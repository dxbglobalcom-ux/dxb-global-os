create or replace function os.fn_action_lock(job pg_catalog.uuid, request pg_catalog.uuid, effect pg_catalog.text, skip_busy pg_catalog.bool) returns pg_catalog.bool
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
declare
  b os.job_births%rowtype;
begin
  -- The caller holds the job, then the active run when applicable. Only
  -- immutable keys are resolved here. All checks use a later snapshot.
  select x.* into b from os.job_births x where x.job_id = $1;
  if skip_busy then
    perform a.id from os.action_requests a where a.id = $2 for no key update nowait;
    perform o.request_id from os.outbox o where o.request_id = $2 for no key update nowait;
    perform p.id from os.parts p where p.job_id = $1 order by p.id for no key update nowait;
    if $3 = 'delivery' then
      perform c.id from os.contacts c where c.id = b.contact_id for share nowait;
      perform r.id from os.relationships r where r.id = b.client_id for share nowait;
      perform a.id from os.contact_authorities a where a.id = b.authority_id for share nowait;
      perform h.id from os.channels h where h.id = b.channel_id for share nowait;
      perform u.id from os.channel_uses u where u.id = b.use_id for share nowait;
      perform s.id from os.principals s where s.is_ceo for share nowait;
      perform d.id from os.deals d where d.id = b.deal_id for share nowait;
    end if;
    perform r.effect from os.action_rules r where r.effect = $3 for share nowait;
    perform h.slug from os.action_handlers h where h.slug = 'test' for share nowait;
  else
    perform a.id from os.action_requests a where a.id = $2 for no key update;
    perform o.request_id from os.outbox o where o.request_id = $2 for no key update;
    perform p.id from os.parts p where p.job_id = $1 order by p.id for no key update;
    if $3 = 'delivery' then
      perform c.id from os.contacts c where c.id = b.contact_id for share;
      perform r.id from os.relationships r where r.id = b.client_id for share;
      perform a.id from os.contact_authorities a where a.id = b.authority_id for share;
      perform h.id from os.channels h where h.id = b.channel_id for share;
      perform u.id from os.channel_uses u where u.id = b.use_id for share;
      perform s.id from os.principals s where s.is_ceo for share;
      perform d.id from os.deals d where d.id = b.deal_id for share;
    end if;
    perform r.effect from os.action_rules r where r.effect = $3 for share;
    perform h.slug from os.action_handlers h where h.slug = 'test' for share;
  end if;
  return true;
exception when lock_not_available then
  if not skip_busy then raise; end if;
  return false;
end
$door$;
revoke all on function os.fn_action_lock(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.bool) from public;
comment on function os.fn_action_lock(pg_catalog.uuid, pg_catalog.uuid, pg_catalog.text, pg_catalog.bool) is 'door of doors: order request and delivery locks and let the sweep skip a busy resource';
