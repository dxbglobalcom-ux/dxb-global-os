-- A grant to another seat cannot meet this need. The claim asks for all
-- books together so that jobs sharing a version share the cost of the test.
create or replace function os.fn_needs_unmet(book pg_catalog.uuid) returns table (
  book pg_catalog.uuid, seat_role pg_catalog.uuid, tool pg_catalog.uuid)
  language sql stable security definer set search_path = pg_catalog, pg_temp
as $door$
  select n.book_id, n.seat_role_id, n.tool_id
    from os.book_tools n
   where ($1 is null or n.book_id = $1)
     and not exists (
       select 1 from os.seat_role_tools g where g.seat_role_id = n.seat_role_id and g.tool_id = n.tool_id
     )
$door$;
revoke all on function os.fn_needs_unmet(pg_catalog.uuid) from public;
comment on function os.fn_needs_unmet(pg_catalog.uuid) is 'door of doors: list the tools missing from their seats for one book or all books';
