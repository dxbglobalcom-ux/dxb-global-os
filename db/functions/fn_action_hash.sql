create or replace function os.fn_action_hash(proposal os.action_requests) returns pg_catalog.text
  language plpgsql immutable security definer set search_path = pg_catalog, pg_temp
as $door$
begin
  return pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(os.fn_action_frame(array[
    'action-v1', proposal.effect, proposal.purpose, proposal.handler, proposal.class,
    proposal.rule_revision::pg_catalog.text, proposal.company_id::pg_catalog.text, proposal.job_id::pg_catalog.text,
    proposal.part_id::pg_catalog.text, proposal.client_id::pg_catalog.text, proposal.deal_id::pg_catalog.text,
    proposal.authority_id::pg_catalog.text, proposal.contact_id::pg_catalog.text, proposal.party_id::pg_catalog.text,
    proposal.channel_id::pg_catalog.text, proposal.use_id::pg_catalog.text, proposal.endpoint_hash, null,
    proposal.artifact::pg_catalog.text, proposal.manifest_hash, proposal.screening_id::pg_catalog.text,
    proposal.ruling_at::pg_catalog.text, proposal.evidence_hash
  ]), 'UTF8')), 'hex');
end
$door$;
revoke all on function os.fn_action_hash(os.action_requests) from public;
comment on function os.fn_action_hash(os.action_requests) is 'door of doors: identify one classified operation independently of its label and retry';
