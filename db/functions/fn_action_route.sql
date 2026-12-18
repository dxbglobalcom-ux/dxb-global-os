create or replace function os.fn_action_route(job pg_catalog.uuid, instant pg_catalog.timestamptz) returns table (
  issue pg_catalog.text, client_id pg_catalog.uuid, deal_id pg_catalog.uuid, authority_id pg_catalog.uuid, contact_id pg_catalog.uuid, party_id pg_catalog.uuid,
  channel_id pg_catalog.uuid, use_id pg_catalog.uuid, endpoint_hash pg_catalog.text, destination_hash pg_catalog.text)
  language plpgsql stable security definer set search_path = pg_catalog, pg_temp
as $door$
begin
  return query
    select case when c.erased_at is not null or coalesce(c.email, '') = '' or h.platform <> 'mail'
                  or h.platform_ref = '' or u.role not in ('owner', 'manager', 'staff')
                  or (h.holder_company_id is distinct from b.company_id and h.holder_party_id is distinct from b.party_id)
                then 'no_route'
                when not (d.signed_at <= $2 and (d.ends_at is null or d.ends_at > $2)
                  and a.starts_at <= $2 and (a.ends_at is null or a.ends_at > $2)
                  and r.starts_at <= $2 and (r.ends_at is null or r.ends_at > $2)
                  and u.starts_at <= $2 and (u.ends_at is null or u.ends_at > $2))
                then 'authority' end,
           r.id, d.id, a.id, c.id, b.party_id, h.id, u.id,
           pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(os.fn_action_frame(array[
             'route-v1', h.platform, h.platform_ref, h.route_generation::pg_catalog.text,
             c.email, c.route_generation::pg_catalog.text]), 'UTF8')), 'hex'),
           pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(os.fn_action_frame(array[
             'destination-v1', h.platform, h.platform_ref, c.email]), 'UTF8')), 'hex')
      from os.job_births b
      join os.relationships r on r.id = b.client_id and r.kind = 'client'
        and r.company_id = b.company_id and r.party_id = b.party_id
      join os.contacts c on c.id = b.contact_id and c.party_id = b.party_id
      join os.contact_authorities a on a.id = b.authority_id and a.contact_id = c.id and a.relationship_id = r.id
      join os.channels h on h.id = b.channel_id
      join os.channel_uses u on u.id = b.use_id and u.channel_id = h.id and u.company_id = b.company_id
        and (u.client_id is null or u.client_id = r.id)
      join os.deals d on d.id = b.deal_id and d.company_id = b.company_id and d.client_id = r.id
     where b.job_id = $1 and b.source_id is not null;
end
$door$;
revoke all on function os.fn_action_route(pg_catalog.uuid, pg_catalog.timestamptz) from public;
comment on function os.fn_action_route(pg_catalog.uuid, pg_catalog.timestamptz) is 'door of doors: verify the original commission and return only the assigned recipient keys and endpoint digests';
