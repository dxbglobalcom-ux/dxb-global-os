-- @ who
select current_user, session_user;
-- @ fn_org_actor as os login (read only txn)
begin read only; select public.fn_org_actor(); rollback;
-- @ fn_setting_numeric unknown key
begin read only; select public.fn_setting_numeric('no.such.key', 7); rollback;
-- @ resolve_setting directly
begin read only; select public.resolve_setting('revenue.score_weights'); rollback;
-- @ an invoker fn that reads a table: fn_default_company_id
begin read only; select public.fn_default_company_id(); rollback;
-- @ a trigger definer called directly
begin read only; select public.broadcast_approvals(); rollback;
-- @ settings table direct
begin read only; select count(*) from public.settings; rollback;
