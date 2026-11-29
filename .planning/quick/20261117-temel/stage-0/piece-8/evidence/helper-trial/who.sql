select session_user, current_user, current_setting('role')
;;
select has_schema_privilege('os', 'USAGE') as usage_os, has_schema_privilege('os', 'CREATE') as create_os, has_schema_privilege('public','CREATE') as create_public, has_database_privilege(current_database(),'TEMP') as temp_db, has_database_privilege(current_database(), 'CREATE') as create_db
