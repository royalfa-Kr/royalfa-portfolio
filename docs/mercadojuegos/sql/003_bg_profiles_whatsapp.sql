-- Sprint 4: Contacto opcional por WhatsApp en perfiles de usuario
alter table public.bg_profiles
  add column if not exists whatsapp_phone text;

-- Validar que, si se captura un número, sean exactamente 10 dígitos (formato México)
alter table public.bg_profiles
  drop constraint if exists bg_profiles_whatsapp_phone_check;

alter table public.bg_profiles
  add constraint bg_profiles_whatsapp_phone_check
  check (
    whatsapp_phone is null
    or whatsapp_phone ~ '^[0-9]{10}$'
  );