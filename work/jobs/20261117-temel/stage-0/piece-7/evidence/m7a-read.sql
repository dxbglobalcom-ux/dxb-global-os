-- @ new connection carries
select current_user, current_setting('search_path'), current_setting('statement_timeout'), current_setting('row_security'), current_setting('work_mem'), current_setting('role');
