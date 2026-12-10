select topic, event, extension, private, count(*), min(inserted_at)::text, max(inserted_at)::text from realtime.messages group by 1,2,3,4 order by 1,2;
