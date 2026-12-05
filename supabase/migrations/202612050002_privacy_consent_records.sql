CREATE TABLE IF NOT EXISTS public.nexora_privacy_consents (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  policy_version text NOT NULL CHECK (char_length(policy_version) BETWEEN 1 AND 40),
  consented_at timestamptz NOT NULL,
  age_authorization_confirmed boolean NOT NULL CHECK (age_authorization_confirmed = true),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.nexora_privacy_consents ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.nexora_privacy_consents FROM anon, authenticated;
GRANT SELECT, INSERT ON TABLE public.nexora_privacy_consents TO authenticated;

DROP POLICY IF EXISTS "Users can read own privacy consent" ON public.nexora_privacy_consents;
CREATE POLICY "Users can read own privacy consent"
  ON public.nexora_privacy_consents
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can record own privacy consent" ON public.nexora_privacy_consents;
CREATE POLICY "Users can record own privacy consent"
  ON public.nexora_privacy_consents
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);
