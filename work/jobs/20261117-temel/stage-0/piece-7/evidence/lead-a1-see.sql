-- @ approvals as the installer
select count(*), max(action_type), max(status), max(risk_class), max(payload->>'objective') from public.approvals;
-- @ clean
delete from public.approvals where payload->>'source' = 'fn_task_awaiting_approval_bridge';
