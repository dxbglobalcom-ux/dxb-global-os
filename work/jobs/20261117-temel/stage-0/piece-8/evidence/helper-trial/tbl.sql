select * from os.liveness
;;
insert into os.liveness (part, login) values ('x', 'os_reader')
;;
update os.liveness set beats = 99
;;
delete from os.liveness
;;
truncate os.liveness
;;
select os.liveness_beat('item 4 door call')
