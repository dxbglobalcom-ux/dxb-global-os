with n(name, where_) as (values
 ('section','read,headlines(arg)'),('position','read,headlines'),('entry','read,headlines,open(arg)'),('part','read,headlines,open,write,fn'),('headline','read,headlines,open,write,fn'),
 ('body','read,open,write,fn'),('whole','read'),('place','read,headlines'),('why','read,headlines'),('outcome','read,headlines,open'),('now','read,headlines'),('ended','read,headlines'),
 ('left_out','read'),('desk_at','read,headlines'),('run','all args'),('budget','read arg'),('after','headlines arg'),('request','write,fn'),('kind','write,fn,headlines,open'),
 ('replaces','write,fn,open'),('closes','write,fn,open'),('inputs','write,fn,open'),('places','write,fn,open'),('reasons','write,fn,open'),('job','fn'),('from_part','fn,open'),('actor','fn'),
 ('written_at','open'),('replaced_by','open'))
select n.name, n.where_, coalesce(k.catdesc, 'not a keyword') as keyword, k.barelabel,
  (select string_agg(distinct c.table_name, ',' order by c.table_name) from information_schema.columns c where c.table_schema='os' and c.column_name=n.name) as column_of_os_table
from n left join pg_get_keywords() k on k.word = n.name order by keyword desc, n.name;
