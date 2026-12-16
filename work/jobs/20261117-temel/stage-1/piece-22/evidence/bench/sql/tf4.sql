\set A '64ce33c6-f17c-4752-b551-fa18d0938eb5'
\echo == after VACUUM: Q3 page after 190000, A
explain (analyze, buffers, costs off) select e.number, e.kind, e.headline from os.desk_entries e where e.job_id = :'A' and e.number > 190000 and not e.closes and not exists (select 1 from os.desk_entries s where s.job_id = e.job_id and s.replaces = e.number) order by e.number limit 50;
\echo == Q3 with the bound said on the replacer too (s.replaces > 190000), A
explain (analyze, buffers, costs off) select e.number, e.kind, e.headline from os.desk_entries e where e.job_id = :'A' and e.number > 190000 and not e.closes and not exists (select 1 from os.desk_entries s where s.job_id = e.job_id and s.replaces = e.number and s.replaces > 190000) order by e.number limit 50;
\echo == after VACUUM: Q1 in force, A
explain (analyze, buffers, costs off) select count(*), sum(char_length(e.headline)) from os.desk_entries e where e.job_id = :'A' and not e.closes and not exists (select 1 from os.desk_entries s where s.job_id = e.job_id and s.replaces = e.number);
