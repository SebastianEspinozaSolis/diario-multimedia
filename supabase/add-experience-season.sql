-- Ejecutar una vez en proyectos existentes; conserva todos los recuerdos.
alter table public.experiences
  add column if not exists season text check (season in ('invierno','primavera','verano','otoño'));
