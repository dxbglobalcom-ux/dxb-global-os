\set VERBOSITY verbose
\set SHOW_CONTEXT never
select (select count(*) from os.desk_entries) as entries, (select count(*) from os.desk_inputs) as inputs, (select count(*) from os.desk_reads) as reads;
\echo == the three in one statement
begin; set local role os_owner; truncate os.desk_entries, os.desk_inputs, os.desk_reads; rollback;
\echo == the three in the other order
begin; set local role os_owner; truncate os.desk_reads, os.desk_inputs, os.desk_entries; rollback;
\echo == desk_entries alone
begin; set local role os_owner; truncate os.desk_entries; rollback;
\echo == desk_entries alone, cascade
begin; set local role os_owner; truncate os.desk_entries cascade; rollback;
\echo == desk_inputs alone
begin; set local role os_owner; truncate os.desk_inputs; rollback;
\echo == desk_reads alone
begin; set local role os_owner; truncate os.desk_reads; rollback;
\echo == the installer itself (not os_owner), the three
begin; truncate os.desk_entries, os.desk_inputs, os.desk_reads; rollback;
select (select count(*) from os.desk_entries) as entries, (select count(*) from os.desk_inputs) as inputs, (select count(*) from os.desk_reads) as reads;
