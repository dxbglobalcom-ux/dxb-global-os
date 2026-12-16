\i /tmp/t-hand-p22/sql/ids.sql
set role os_owner;
\set VERBOSITY default
\set SHOW_CONTEXT never
\set ins 'insert into os.desk_entries (job_id, number, request_id, kind, part_id, run_id, from_part_id, actor_id, replaces, closes, headline, body, written_at) values '
\echo == keys as the catalogue holds them
select conname, confdeltype, confmatchtype, condeferrable, pg_get_constraintdef(oid) from pg_constraint where conrelid='os.desk_entries'::regclass and contype='f' order by conname;
\echo == T-a.1 decision #1 (R1), #2 closes it, #3 successor of the closing #2
:ins (:'j1',1,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',null,false,'Use A','why A',now());
\echo [:SQLSTATE]
:ins (:'j1',2,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',1,true,'Withdrawn',null,now());
\echo [:SQLSTATE]
:ins (:'j1',3,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',2,false,'Reopen',null,now());
\echo [:SQLSTATE]
\echo == T-a.1b a second closing of the closed #1 (replaces 1 again)
:ins (:'j1',3,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',1,true,'Close again',null,now());
\echo [:SQLSTATE]
\echo == T-a.2 another kind: open_item #4, decision #5 replaces 4
:ins (:'j1',4,gen_random_uuid(),'open_item',null,:'r1',:'p1',:'act',null,false,'Open thing',null,now());
\echo [:SQLSTATE]
:ins (:'j1',5,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',4,false,'Decision over an item',null,now());
\echo [:SQLSTATE]
\echo == T-a.3 another job: on J2 (no #1), decision #2 replaces 1 (J1 has decision #1)
:ins (:'j2',2,gen_random_uuid(),'decision',null,:'rq',:'q1',:'act',1,false,'Over another desk',null,now());
\echo [:SQLSTATE]
\echo == T-a.3b another job with J2 holding an open decision #1 of its own: J2 #2 replaces 1 is J2s own #1 — the number cannot name J1
:ins (:'j2',1,gen_random_uuid(),'decision',null,:'rq',:'q1',:'act',null,false,'J2 decision',null,now());
\echo [:SQLSTATE]
\echo == T-a.4 itself: #6 replaces 6
:ins (:'j1',6,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',6,false,'Self',null,now());
\echo [:SQLSTATE]
\echo == T-a.5 two that replace each other in one statement: #7 replaces 8, #8 replaces 7
:ins (:'j1',7,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',8,false,'Loop a',null,now()), (:'j1',8,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',7,false,'Loop b',null,now());
\echo [:SQLSTATE]
\echo == T-a.6 younger: #10 decision, then #9 replaces 10
:ins (:'j1',10,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',null,false,'Ten',null,now());
\echo [:SQLSTATE]
:ins (:'j1',9,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',10,false,'Nine over ten',null,now());
\echo [:SQLSTATE]
\echo == T-a.7 second replacer: #11 replaces 10, #12 replaces 10
:ins (:'j1',11,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',10,false,'Eleven over ten',null,now());
\echo [:SQLSTATE]
:ins (:'j1',12,gen_random_uuid(),'decision',null,:'r1',:'p1',:'act',10,false,'Twelve over ten',null,now());
\echo [:SQLSTATE]
\echo == T-a.8 replaces_part_fkey with a part: note #13 P1->P2; note #14 P1->P3 replaces 13
:ins (:'j1',13,gen_random_uuid(),'note',:'p2',:'r1',:'p1',:'act',null,false,'Note to P2',null,now());
\echo [:SQLSTATE]
:ins (:'j1',14,gen_random_uuid(),'note',:'p3',:'r1',:'p1',:'act',13,false,'Note moved to P3',null,now());
\echo [:SQLSTATE]
\echo == T-a.8b result #15 of P1 (R1); result #16 of P2 (R2) replaces 15
:ins (:'j1',15,gen_random_uuid(),'result',:'p1',:'r1',:'p1',:'act',null,false,'P1 made X',null,now());
\echo [:SQLSTATE]
:ins (:'j1',16,gen_random_uuid(),'result',:'p2',:'r2',:'p2',:'act',15,false,'P2 over P1',null,now());
\echo [:SQLSTATE]
\echo == T-a.8c same part: note #17 P1->P2 replaces 13 (taken); a note P3->P2 replacing #17 (same addressee, another author)
:ins (:'j1',17,gen_random_uuid(),'note',:'p2',:'r1',:'p1',:'act',13,false,'Note to P2 again',null,now());
\echo [:SQLSTATE]
:ins (:'j1',18,gen_random_uuid(),'note',:'p2',:'r3',:'p3',:'act',17,false,'P3 over P1 note',null,now());
\echo [:SQLSTATE]
\echo == T-a.8d without a part: decision #19 replaces 1? (1 is closed) -> use #10 line end #11: #19 replaces 11
:ins (:'j1',19,gen_random_uuid(),'decision',null,:'r2',:'p2',:'act',11,false,'Nineteen over eleven',null,now());
\echo [:SQLSTATE]
select number, kind, part_id is not null as has_part, replaces, closes, stands_open, replaces_open, headline from os.desk_entries order by job_id=:'j1' desc, number;
