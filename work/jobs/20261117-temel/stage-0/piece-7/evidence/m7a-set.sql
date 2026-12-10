-- @ search_path
alter role os_engine set search_path = public, net;
-- @ statement_timeout
alter role os_engine set statement_timeout = '7s';
-- @ row_security
alter role os_engine set row_security = off;
-- @ session_authorization
alter role os_engine set session_authorization = 'os_reader';
-- @ role
alter role os_engine set role = 'os_reader';
-- @ in database
alter role os_engine in database postgres set work_mem = '5MB';
-- @ another login's setting
alter role os_reader set search_path = public;
-- @ all roles (not the crash form: as a login)
alter role all set work_mem = '6MB';
