ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'en';

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_language_check CHECK (language IN ('en','pt-BR'));

ALTER TABLE public.practice_logs
  DROP CONSTRAINT IF EXISTS practice_logs_sadhana_id_fkey;

ALTER TABLE public.practice_logs
  ADD CONSTRAINT practice_logs_sadhana_id_fkey
  FOREIGN KEY (sadhana_id) REFERENCES public.sadhanas(id) ON DELETE CASCADE;