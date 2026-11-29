\set VERBOSITY verbose
begin;
set role os_owner;
drop function os.trial_look();
drop function os.trial_send(text, text, jsonb);
reset role;
commit;
select oid::regprocedure from pg_proc where pronamespace='os'::regnamespace;
