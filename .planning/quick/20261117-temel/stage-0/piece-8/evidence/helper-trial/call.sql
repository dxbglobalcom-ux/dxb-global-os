select has_schema_privilege('os','USAGE') as usage_os, has_function_privilege('os.liveness_beat(text)','EXECUTE') as exec_door
;;
select os.liveness_beat('state probe')
