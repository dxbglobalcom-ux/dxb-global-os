-- @ who
select current_user, session_user;
-- @ direct insert into approvals (the control: refused)
insert into public.approvals (action_type, payload) values ('x', '{}');
-- @ temp table of the login's own, the old definer trigger function bound to it
create temp table sep_a1 (id uuid, status text, objective text, result jsonb, approval_class text, department text);
create trigger sep_a1_t before update on sep_a1 for each row execute function public.fn_task_awaiting_approval_bridge();
insert into sep_a1 values (null, 'new', 'planted by os_engine through a temp table', '{}', 'money_out', 'none');
update sep_a1 set status = 'awaiting_approval';
-- @ drop temp
drop table sep_a1;
