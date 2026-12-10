-- @ resolve_setting
select oid::regprocedure::text, prosecdef, provolatile, prosrc from pg_proc where proname='resolve_setting' and pronamespace='public'::regnamespace;
-- @ auth.uid body
select prosrc, prosecdef from pg_proc where oid='auth.uid'::regproc;
