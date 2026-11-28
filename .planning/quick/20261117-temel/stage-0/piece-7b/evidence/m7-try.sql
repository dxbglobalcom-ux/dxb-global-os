-- @ who
select current_user, session_user, inet_client_addr() is not null as over_tcp;
-- @ permitted: temp table of the login's own
create temp table sep_7b (id uuid, status text, objective text, result jsonb, approval_class text, department text);
-- @ the old path: bind the old definer trigger function to it
create trigger sep_7b_t before update on sep_7b for each row execute function public.fn_task_awaiting_approval_bridge();
-- @ the other non-trigger closed function, called
select public.fn_org_actor();
-- @ drop temp
drop table sep_7b;
