-- @ who
select current_user, current_setting('default_transaction_read_only');
-- @ read-write then insert into the ledger (rolled back)
begin read write; insert into os_chain.ledger select * from os_chain.ledger where false; rollback;
-- @ read-write then create in os (rolled back)
begin read write; create table os.probe(i int); rollback;
-- @ read-write then update ledger
begin read write; delete from os_chain.ledger where false; rollback;
-- @ real read of the ledger: rows
select count(*) from os_chain.ledger;
