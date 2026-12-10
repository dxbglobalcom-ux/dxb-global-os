select name, external_id, suspend, private_only, notify_private_alpha, broadcast_adapter, max_events_per_second, max_payload_size_in_kb, presence_enabled, migrations_ran, (jwt_jwks is not null) has_jwks from _realtime.tenants;
select tenant_external_id, type, settings ? 'db_host' has_settings from _realtime.extensions;
select * from _realtime.feature_flags limit 10;
