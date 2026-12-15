-- Configura los secretos desde Vault antes de ejecutar este archivo:
-- trama_project_url: https://TU-PROYECTO.supabase.co
-- trama_cron_secret: el mismo valor secreto que TRAMA_CRON_SECRET en la Edge Function
-- Activa previamente las extensiones pg_cron y pg_net desde Supabase.
select cron.schedule(
  'trama-avisos', '*/30 * * * *',
  $$ select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'trama_project_url') || '/functions/v1/send-notifications',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-trama-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'trama_cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 55000
  ); $$
);
