-- profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  username TEXT NOT NULL UNIQUE,
  avatar_url TEXT,
  theme_preference TEXT NOT NULL DEFAULT 'dark',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- sadhanas
CREATE TABLE public.sadhanas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  nome_sadhana TEXT NOT NULL,
  mantra_executado TEXT NOT NULL,
  meta_total_mantras INTEGER NOT NULL DEFAULT 0,
  voltas_por_sessao_padrao INTEGER NOT NULL DEFAULT 108,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sadhanas TO authenticated;
GRANT ALL ON public.sadhanas TO service_role;
ALTER TABLE public.sadhanas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own sadhanas" ON public.sadhanas FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- practice_logs
CREATE TABLE public.practice_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sadhana_id UUID NOT NULL REFERENCES public.sadhanas(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  voltas_realizadas INTEGER NOT NULL,
  mantras_desta_sessao INTEGER NOT NULL DEFAULT 0,
  data_pratica TIMESTAMPTZ NOT NULL DEFAULT now(),
  observacoes TEXT
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.practice_logs TO authenticated;
GRANT ALL ON public.practice_logs TO service_role;
ALTER TABLE public.practice_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own logs" ON public.practice_logs FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX practice_logs_sadhana_idx ON public.practice_logs (sadhana_id, data_pratica DESC);

CREATE OR REPLACE FUNCTION public.set_mantras_desta_sessao()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.mantras_desta_sessao := NEW.voltas_realizadas * 108;
  RETURN NEW;
END;
$$;
CREATE TRIGGER practice_logs_compute_mantras
BEFORE INSERT OR UPDATE ON public.practice_logs
FOR EACH ROW EXECUTE FUNCTION public.set_mantras_desta_sessao();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, username)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'username', 'user_' || substr(NEW.id::text, 1, 8))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();