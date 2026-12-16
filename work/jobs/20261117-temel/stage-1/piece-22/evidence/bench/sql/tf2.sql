\set A '64ce33c6-f17c-4752-b551-fa18d0938eb5'
\set B 'd426efa1-3a21-4c0d-ad04-05f375765281'
\echo == EXPLAIN Q1 in force, A
explain (analyze, buffers, costs off) select count(*), sum(char_length(e.headline)) from os.desk_entries e where e.job_id = :'A' and not e.closes and not exists (select 1 from os.desk_entries s where s.job_id = e.job_id and s.replaces = e.number);
\echo == EXPLAIN Q1b plan in force, A
explain (analyze, buffers, costs off) select e.number from os.desk_entries e where e.job_id = :'A' and e.kind = 'plan' and not e.closes and not exists (select 1 from os.desk_entries s where s.job_id = e.job_id and s.replaces = e.number);
\echo == EXPLAIN Q1c plan in force, A, newest first limit 1
explain (analyze, buffers, costs off) select e.number from os.desk_entries e where e.job_id = :'A' and e.kind = 'plan' and not e.closes and not exists (select 1 from os.desk_entries s where s.job_id = e.job_id and s.replaces = e.number) order by e.number desc limit 1;
\echo == EXPLAIN Q3 page of fifty after 190000, A
explain (analyze, buffers, costs off) select e.number, e.kind, e.headline from os.desk_entries e where e.job_id = :'A' and e.number > 190000 and not e.closes and not exists (select 1 from os.desk_entries s where s.job_id = e.job_id and s.replaces = e.number) order by e.number limit 50;
\echo == EXPLAIN Q3b section page by position after 29950, A
explain (analyze, buffers, costs off) select * from (select e.number, e.headline, (row_number() over (order by e.number))::int as pos from os.desk_entries e where e.job_id = :'A' and e.kind = 'open_item' and not e.closes and not exists (select 1 from os.desk_entries s where s.job_id = e.job_id and s.replaces = e.number)) q where q.pos > 29950 order by q.pos limit 50;
