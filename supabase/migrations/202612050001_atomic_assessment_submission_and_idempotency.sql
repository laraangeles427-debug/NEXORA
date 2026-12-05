ALTER TABLE public.nexora_assessment_sessions
  ADD COLUMN IF NOT EXISTS submitted_answers smallint[];

CREATE UNIQUE INDEX IF NOT EXISTS nexora_assessment_attempts_user_request_unique
  ON public.nexora_assessment_attempts (user_id, request_id);

CREATE OR REPLACE FUNCTION public.finalize_nexora_assessment(
  p_session_id uuid,
  p_user_id uuid,
  p_answers smallint[]
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_session public.nexora_assessment_sessions%ROWTYPE;
  v_total integer;
  v_correct integer;
  v_percent integer;
  v_passed boolean;
BEGIN
  SELECT * INTO v_session
  FROM public.nexora_assessment_sessions
  WHERE id = p_session_id AND user_id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'No se encontró la sesión de evaluación.'; END IF;
  IF v_session.submitted_at IS NOT NULL THEN
    IF v_session.submitted_answers IS DISTINCT FROM p_answers THEN
      RAISE EXCEPTION 'Esta evaluación ya fue enviada con otras respuestas.';
    END IF;
    RETURN jsonb_build_object('already_submitted', true, 'submitted_answers', to_jsonb(v_session.submitted_answers));
  END IF;
  IF v_session.expires_at <= now() THEN RAISE EXCEPTION 'La evaluación ha expirado.'; END IF;

  v_total := COALESCE(array_length(v_session.answer_keys, 1), 0);
  IF v_total < 4 OR v_total > 30 OR p_answers IS NULL
     OR array_length(p_answers, 1) <> v_total
     OR array_lower(p_answers, 1) <> 1
     OR array_lower(v_session.answer_keys, 1) <> 1 THEN
    RAISE EXCEPTION 'Las respuestas no corresponden a esta evaluación.';
  END IF;
  IF EXISTS (SELECT 1 FROM unnest(p_answers) AS a WHERE a < 0 OR a > 5) THEN
    RAISE EXCEPTION 'Hay respuestas fuera del rango permitido.';
  END IF;

  SELECT count(*) INTO v_correct
  FROM generate_subscripts(p_answers, 1) AS i
  WHERE p_answers[i] = v_session.answer_keys[i];

  v_percent := round((v_correct::numeric / v_total::numeric) * 100)::integer;
  v_passed := v_percent >= 70;

  INSERT INTO public.nexora_assessment_attempts (
    user_id, request_id, area, level, bank_version, question_count, correct_count, percent, passed
  ) VALUES (
    v_session.user_id, v_session.request_id, v_session.area, v_session.level, 1,
    v_total, v_correct, v_percent, v_passed
  );

  UPDATE public.nexora_assessment_sessions
  SET submitted_at = now(), submitted_answers = p_answers
  WHERE id = v_session.id;

  RETURN jsonb_build_object(
    'already_submitted', false, 'correct_count', v_correct,
    'question_count', v_total, 'percent', v_percent, 'passed', v_passed,
    'submitted_answers', to_jsonb(p_answers)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.finalize_nexora_assessment(uuid, uuid, smallint[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.finalize_nexora_assessment(uuid, uuid, smallint[]) TO service_role;
