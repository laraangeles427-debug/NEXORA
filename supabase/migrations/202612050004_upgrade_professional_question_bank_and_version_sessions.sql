ALTER TABLE public.nexora_assessment_sessions
  ADD COLUMN IF NOT EXISTS bank_version integer NOT NULL DEFAULT 1 CHECK (bank_version > 0);

UPDATE public.nexora_assessment_questions
SET options = CASE skill
      WHEN 'Comprensión' THEN jsonb_build_array(options -> correct_index, 'Interpretar '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' desde una definición general, sin revisar qué condiciones del caso cambian su significado.', 'Tomar el resultado final de '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' como explicación suficiente, sin identificar sus componentes.', 'Confundir los objetivos de '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' con una lista de tareas, sin precisar qué problema se busca resolver.')
      WHEN 'Aplicación' THEN jsonb_build_array(options -> correct_index, 'Ejecutar los pasos previstos para '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' sin comprobar la calidad de los datos de entrada.', 'Aplicar el mismo procedimiento a '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' aunque cambien los recursos, las restricciones o las condiciones del escenario.', 'Completar la actividad de '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' omitiendo verificaciones intermedias que permiten detectar errores.')
      WHEN 'Análisis' THEN jsonb_build_array(options -> correct_index, 'Atribuir los resultados de '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' a una sola causa, sin contrastar otras variables del caso.', 'Comparar componentes aislados de '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' sin examinar cómo se afectan entre sí.', 'Elegir una explicación para '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' antes de contrastar las hipótesis con la evidencia disponible.')
      WHEN 'Evaluación' THEN jsonb_build_array(options -> correct_index, 'Elegir la alternativa para '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' por su rapidez inmediata, sin comparar riesgos y consecuencias.', 'Aceptar una propuesta sobre '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' por su presentación, aunque no cumpla los objetivos establecidos.', 'Valorar '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' únicamente por el costo inicial y omitir sus efectos a mediano plazo.')
      WHEN 'Evidencia' THEN jsonb_build_array(options -> correct_index, 'Sustentar '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' en información sin verificar su origen, fecha, integridad y relación con el caso.', 'Usar una estimación de '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' como respaldo suficiente cuando existen registros que deben comprobarse.', 'Conservar solo el resultado de '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' y descartar los soportes que permitirían reproducir el análisis.')
      WHEN 'Control' THEN jsonb_build_array(options -> correct_index, 'Continuar con '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' ante una diferencia sin documentar la incidencia ni asignar responsable.', 'Corregir un dato de '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' directamente y omitir el registro de la causa y del ajuste.', 'Revisar '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' solo al finalizar, sin controles intermedios ni trazabilidad del proceso.')
      WHEN 'Comunicación' THEN jsonb_build_array(options -> correct_index, 'Presentar '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' con términos técnicos sin explicar los supuestos ni las limitaciones del caso.', 'Comunicar únicamente los resultados favorables de '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' y dejar fuera las incertidumbres relevantes.', 'Entregar una conclusión sobre '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' sin adaptar el mensaje a quienes deben utilizarlo.')
      WHEN 'Mejora' THEN jsonb_build_array(options -> correct_index, 'Modificar '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' sin comparar resultados antes y después ni comprobar el efecto del cambio.', 'Introducir varios cambios en '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' a la vez, sin identificar cuál produjo la mejora observada.', 'Dar por terminado el trabajo sobre '' || (CASE area WHEN ''finanzas'' THEN ''el presupuesto, los costos y el flujo de caja'' WHEN ''contabilidad'' THEN ''los registros, los saldos y los soportes contables'' WHEN ''tributacion'' THEN ''los comprobantes, las obligaciones y el período fiscal'' WHEN ''tecnologia'' THEN ''las herramientas, los datos y los permisos digitales'' WHEN ''inclusion'' THEN ''las barreras, los apoyos y las necesidades de acceso'' END) || '' después de una prueba, sin revisar los hallazgos.')
      ELSE options
    END,
    correct_index = 0,
    bank_version = 2,
    updated_at = now()
WHERE active
  AND level IN ('nivel_16','nivel_17','nivel_18','nivel_19','nivel_20')
  AND jsonb_array_length(options) >= 2
  AND skill IN ('Comprensión', 'Aplicación', 'Análisis', 'Evaluación', 'Evidencia', 'Control', 'Comunicación', 'Mejora');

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
    v_session.user_id, v_session.request_id, v_session.area, v_session.level, v_session.bank_version,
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
