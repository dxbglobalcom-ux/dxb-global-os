select topic, event, private, extension, payload, id from realtime.messages where topic in ('os:forged','os:x') order by inserted_at;
