select (select id from os.jobs where id='e48cd0c3-6a4a-41b3-9687-df4daf41671f') as j1, '22a8e5a7-d0f3-44b9-a4c8-60b0a0001b72'::uuid as j2,
 'c0000000-0000-4000-8000-000000000023'::uuid as act \gset
select r.part_id as p1, r.id as r1 from os.runs r where r.id='af446889-efc5-40c4-b7eb-76be944191fc' \gset
select r.part_id as p2, r.id as r2 from os.runs r where r.id='f9f4e0e6-b119-4c3e-8f00-573a197b0b15' \gset
select r.part_id as p3, r.id as r3 from os.runs r where r.id='4e3b7766-4077-4c6b-90e9-6710bdfcc4e3' \gset
select r.part_id as q1, r.id as rq from os.runs r where r.id='b5be691f-7cc8-46c9-be55-2e974e73c4f1' \gset
