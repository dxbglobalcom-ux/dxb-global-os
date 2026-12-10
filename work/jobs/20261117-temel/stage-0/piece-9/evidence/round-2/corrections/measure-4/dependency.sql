\set VERBOSITY default
begin; alter table realtime.messages alter column topic type varchar; rollback;
begin; alter table realtime.messages alter column payload type json using payload::json; rollback;
begin; alter table realtime.messages drop column extension; rollback;
begin; alter table realtime.messages rename column event to event_name; select pg_get_viewdef('os.realtime_messages'::regclass); rollback;
begin; alter table realtime.messages add column m4_added text; rollback;
begin; alter table realtime.messages alter column inserted_at type timestamptz; rollback;
begin; alter table realtime.messages drop column updated_at; rollback;
select count(*) as partitions, min(c.relname) as first, max(c.relname) as last from pg_inherits i join pg_class c on c.oid = i.inhrelid where i.inhparent = 'realtime.messages'::regclass;
show timezone;
