-- @ extensions: name | schema | owner | version | trusted (control) | relocatable
select e.extname, n.nspname, pg_get_userbyid(e.extowner), e.extversion, a.trusted, e.extrelocatable from pg_extension e join pg_namespace n on n.oid=e.extnamespace left join pg_available_extension_versions a on a.name=e.extname and a.version=e.extversion order by 1;
-- @ privileged extensions list (supautils), as the platform says
select current_setting('supautils.privileged_extensions', true);
-- @ event triggers: name | event | function | owner | enabled | tags
select evtname, evtevent, evtfoid::regprocedure, pg_get_userbyid(evtowner), evtenabled, evttags from pg_event_trigger order by 1;
-- @ event trigger functions' source
select p.oid::regprocedure, p.prosecdef, pg_get_userbyid(p.proowner), regexp_replace(p.prosrc, '\s+', ' ', 'g') from pg_event_trigger t join pg_proc p on p.oid=t.evtfoid order by 1;
