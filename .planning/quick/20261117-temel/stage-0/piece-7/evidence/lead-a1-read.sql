-- @ bridge
select prosrc from pg_proc where proname='fn_task_awaiting_approval_bridge';
-- @ approvals columns
select string_agg(attname||' '||format_type(atttypid,atttypmod)||case when attnotnull then ' NN' else '' end||case when atthasdef then ' D' else '' end, ', ' order by attnum) from pg_attribute where attrelid='public.approvals'::regclass and attnum>0 and not attisdropped;
-- @ approvals count
select count(*) from public.approvals;
