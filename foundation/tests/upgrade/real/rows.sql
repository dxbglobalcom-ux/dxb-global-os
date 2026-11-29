-- The rows the real chain's upgrade is owed with (piece 6b §7, piece 8 §7): given by the bench's superuser to the
-- chain at from.txt, before the upgrade. Of the three rows of os.liveness that 0004 writes, the engine's is observed
-- answering and the executor's failed with its text, each at a fixed time; the intake's is never observed.
update os.liveness set observed_at = '2026-11-29 01:00:00+00', observed = 'answers' where id = 'engine';
update os.liveness set observed_at = '2026-11-29 01:05:00+00', observed = 'failed', failure = 'the socket closed' where id = 'executor';
