select os.broadcast('os:x', 'look', '{"mark":"c4-fn"}'::pg_catalog.jsonb);
--;;
insert into os.realtime_messages (topic, extension, private, event, payload) values ('os:x','broadcast',true,'look','{"mark":"c4-ins"}');
--;;
select * from os.realtime_messages limit 1;
