-- Gäste, die die Gastgeber duzen: Mails (Einladung, Bestätigung, Absage) in der Du-Form
alter table public.event_guests add column if not exists du boolean not null default false;
