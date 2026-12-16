\i /tmp/t-hand-p22/sql/ids.sql
\set SHOW_CONTEXT never
\set VERBOSITY terse
set role os_owner;
begin;
\set ins 'insert into os.desk_entries (job_id, number, request_id, kind, part_id, run_id, from_part_id, actor_id, replaces, closes, headline, body, written_at) values '
\echo == built headline check (ICU en-US default collation): [[:cntrl:]] and ^[[:space:]]|[[:space:]]$
savepoint s; :ins (:'j1',50,gen_random_uuid(),'decision',null,:'r2',:'p2',:'act',null,false, E'a\tb',null,now()); \echo [:SQLSTATE] tab-mid
rollback to s; :ins (:'j1',50,gen_random_uuid(),'decision',null,:'r2',:'p2',:'act',null,false, E'a\nb',null,now()); \echo [:SQLSTATE] LF-mid
rollback to s; :ins (:'j1',50,gen_random_uuid(),'decision',null,:'r2',:'p2',:'act',null,false, 'a' || U&'\00A0',null,now()); \echo [:SQLSTATE] NBSP-end
rollback to s; :ins (:'j1',50,gen_random_uuid(),'decision',null,:'r2',:'p2',:'act',null,false, 'a' || U&'\2028' || 'b',null,now()); \echo [:SQLSTATE] U+2028-mid
rollback to s; :ins (:'j1',50,gen_random_uuid(),'decision',null,:'r2',:'p2',:'act',null,false, 'a' || U&'\0085' || 'b',null,now()); \echo [:SQLSTATE] U+0085-mid
rollback to s; :ins (:'j1',50,gen_random_uuid(),'decision',null,:'r2',:'p2',:'act',null,false, U&'\200B',null,now()); \echo [:SQLSTATE] U+200B-alone
rollback to s; :ins (:'j1',50,gen_random_uuid(),'decision',null,:'r2',:'p2',:'act',null,false, 'Ğİşıöç ÜÇ karar',null,now()); \echo [:SQLSTATE] Turkish
rollback to s; :ins (:'j1',50,gen_random_uuid(),'decision',null,:'r2',:'p2',:'act',null,false, repeat('ı',200),null,now()); \echo [:SQLSTATE] 200-dotless-i
rollback to s; :ins (:'j1',50,gen_random_uuid(),'decision',null,:'r2',:'p2',:'act',null,false, repeat('ı',201),null,now()); \echo [:SQLSTATE] 201-dotless-i
rollback to s; :ins (:'j1',50,gen_random_uuid(),'decision',null,:'r2',:'p2',:'act',null,false, 'ok', U&'\00A0',now()); \echo [:SQLSTATE] body-only-NBSP
rollback to s; :ins (:'j1',50,gen_random_uuid(),'decision',null,:'r2',:'p2',:'act',null,false, 'ok', U&'\200B',now()); \echo [:SQLSTATE] body-only-ZWSP
rollback;
\echo == the same built checks, the column made collate "en_US.utf8" (libc, rolled back)
begin;
alter table os.desk_entries alter column headline type text collate "en_US.utf8";
alter table os.desk_entries alter column body type text collate "en_US.utf8";
savepoint s; :ins (:'j1',50,gen_random_uuid(),'decision',null,:'r2',:'p2',:'act',null,false, 'a' || U&'\00A0',null,now()); \echo [:SQLSTATE] NBSP-end-libc
rollback to s; :ins (:'j1',50,gen_random_uuid(),'decision',null,:'r2',:'p2',:'act',null,false, 'a' || U&'\0085',null,now()); \echo [:SQLSTATE] U+0085-end-libc
rollback to s; :ins (:'j1',50,gen_random_uuid(),'decision',null,:'r2',:'p2',:'act',null,false, 'ok', U&'\00A0',now()); \echo [:SQLSTATE] body-only-NBSP-libc
rollback;
