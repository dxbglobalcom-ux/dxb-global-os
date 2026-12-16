\set RA 'd17354d1-ab3d-4e96-adbf-72c46a7f01f3'
\set RB '406e7e4b-70c4-40a7-bac6-e1d5676258b5'
\timing on
\o /dev/null
\echo == one write on A (200,000) x5, then B (20,000) x5
select os.desk_write(:'RA', gen_random_uuid(), 'open_item', null, 'A new item', null, null, false, null, null, null);
select os.desk_write(:'RA', gen_random_uuid(), 'open_item', null, 'A new item', null, null, false, null, null, null);
select os.desk_write(:'RA', gen_random_uuid(), 'open_item', null, 'A new item', null, null, false, null, null, null);
select os.desk_write(:'RA', gen_random_uuid(), 'open_item', null, 'A new item', null, null, false, null, null, null);
select os.desk_write(:'RA', gen_random_uuid(), 'open_item', null, 'A new item', null, null, false, null, null, null);
select os.desk_write(:'RB', gen_random_uuid(), 'open_item', null, 'A new item', null, null, false, null, null, null);
select os.desk_write(:'RB', gen_random_uuid(), 'open_item', null, 'A new item', null, null, false, null, null, null);
select os.desk_write(:'RB', gen_random_uuid(), 'open_item', null, 'A new item', null, null, false, null, null, null);
select os.desk_write(:'RB', gen_random_uuid(), 'open_item', null, 'A new item', null, null, false, null, null, null);
select os.desk_write(:'RB', gen_random_uuid(), 'open_item', null, 'A new item', null, null, false, null, null, null);
\echo == a replacement of the plan on A (the 5,001st replacement) x1
select os.desk_write(:'RA', gen_random_uuid(), 'plan', null, 'Plan again', 'The plan, once more', 200000, false, null, null, null);
