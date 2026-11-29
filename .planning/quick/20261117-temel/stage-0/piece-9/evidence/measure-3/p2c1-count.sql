select count(*) c1_rows from realtime.messages where payload::text like '%c1-%' or topic in ('dxb:x','os:','OS:x') or (topic='os:x' and inserted_at > now() - interval '5 minutes');
