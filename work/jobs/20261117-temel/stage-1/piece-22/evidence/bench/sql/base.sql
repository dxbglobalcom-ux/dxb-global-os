begin;
set local role os_owner;
insert into os.companies (id, slug, name, kind, currency, jurisdiction) values ('c0000000-0000-4000-8000-000000000001','u-tbench-1','A unit of the holding','legal','EUR','DE');
insert into os.parties (id, kind, name, erased_at) values ('c0000000-0000-4000-8000-000000000002','person','A party',null);
insert into os.relationships (id, company_id, party_id, kind, client_id, starts_at, ends_at) values ('c0000000-0000-4000-8000-000000000003','c0000000-0000-4000-8000-000000000001','c0000000-0000-4000-8000-000000000002','client','c0000000-0000-4000-8000-000000000003','2026-01-01T00:00:00+00',null);
insert into os.clients (id, company_id, party_id) values ('c0000000-0000-4000-8000-000000000003','c0000000-0000-4000-8000-000000000001','c0000000-0000-4000-8000-000000000002');
insert into os.principals (id, kind, login, sign_in, is_ceo, agent_id) values
 ('c0000000-0000-4000-8000-000000000010','human',null,null,false,null),
 ('c0000000-0000-4000-8000-000000000011','human',null,null,false,null);
insert into os.departments (id, slug, name) values ('c0000000-0000-4000-8000-000000000020','tbench','A department');
insert into os.seat_roles (id, slug, name, does, wall) values ('c0000000-0000-4000-8000-000000000021','tbench','A seat role','Does one kind of work.','walled');
insert into os.agents (id, slug, name, seat_role_id, home_department_id, status) values ('c0000000-0000-4000-8000-000000000022','tbench','An agent','c0000000-0000-4000-8000-000000000021','c0000000-0000-4000-8000-000000000020','active');
insert into os.principals (id, kind, login, sign_in, is_ceo, agent_id) values ('c0000000-0000-4000-8000-000000000023','agent',null,null,false,'c0000000-0000-4000-8000-000000000022');
insert into os.job_types (id, slug, name_en, name_tr, owner_seat_role_id) values ('c0000000-0000-4000-8000-000000000024','tbench','A kind of job','Bir iş türü','c0000000-0000-4000-8000-000000000021');
insert into os.books (id, job_type_id, version, path, hash) values ('c0000000-0000-4000-8000-000000000025','c0000000-0000-4000-8000-000000000024',1,'law/tbench/v1.md',repeat('0123456789abcdef',4));
commit;
