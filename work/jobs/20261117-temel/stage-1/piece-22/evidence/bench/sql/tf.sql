\set A '64ce33c6-f17c-4752-b551-fa18d0938eb5'
\set B 'd426efa1-3a21-4c0d-ad04-05f375765281'
\pset pager off
select job_id = :'A' as is_a, count(*) as entries, count(*) filter (where kind='plan') as plans,
  count(*) filter (where not closes and not exists (select 1 from os.desk_entries s where s.job_id=e.job_id and s.replaces=e.number)) as in_force
 from os.desk_entries e where job_id in (:'A', :'B') group by 1;
\timing on
\echo == Q1 what is in force, whole (A then B), three times each
\set q1 'select count(*), sum(char_length(e.headline)) from os.desk_entries e where e.job_id = $1 and not e.closes and not exists (select 1 from os.desk_entries s where s.job_id = e.job_id and s.replaces = e.number)'
prepare q1(uuid) as :q1;
execute q1(:'A'); execute q1(:'A'); execute q1(:'A');
execute q1(:'B'); execute q1(:'B'); execute q1(:'B');
\echo == Q1b the plan in force (A), three times
prepare q1b(uuid) as select e.number from os.desk_entries e where e.job_id = $1 and e.kind = 'plan' and not e.closes and not exists (select 1 from os.desk_entries s where s.job_id = e.job_id and s.replaces = e.number);
execute q1b(:'A'); execute q1b(:'A'); execute q1b(:'A');
\echo == Q2 the last of a line from its first entry (A plan #1: 5,000 steps), three times
prepare q2(uuid, int) as with recursive l(n, steps) as (select $2, 0 union all select s.number, l.steps + 1 from l join os.desk_entries s on s.job_id = $1 and s.replaces = l.n) select n, steps from l order by steps desc limit 1;
execute q2(:'A', 1); execute q2(:'A', 1); execute q2(:'A', 1);
\echo == Q3 a page of fifty of everything in force, deep (A after 190000; B after 19950), three times each
prepare q3(uuid, int) as select e.number, e.kind, e.headline from os.desk_entries e where e.job_id = $1 and e.number > $2 and not e.closes and not exists (select 1 from os.desk_entries s where s.job_id = e.job_id and s.replaces = e.number) order by e.number limit 50;
\o /dev/null
execute q3(:'A', 190000); execute q3(:'A', 190000); execute q3(:'A', 190000);
execute q3(:'B', 19950); execute q3(:'B', 19950); execute q3(:'B', 19950);
\echo == Q3b a page of fifty of a section by position (open_item, positions after 19950 on B, after 29950 on A), three times each
prepare q3b(uuid, int) as select * from (select e.number, e.headline, (row_number() over (order by e.number))::int as pos from os.desk_entries e where e.job_id = $1 and e.kind = 'open_item' and not e.closes and not exists (select 1 from os.desk_entries s where s.job_id = e.job_id and s.replaces = e.number)) q where q.pos > $2 order by q.pos limit 50;
execute q3b(:'B', 19950); execute q3b(:'B', 19950); execute q3b(:'B', 19950);
execute q3b(:'A', 29950); execute q3b(:'A', 29950); execute q3b(:'A', 29950);
\o
\timing off
