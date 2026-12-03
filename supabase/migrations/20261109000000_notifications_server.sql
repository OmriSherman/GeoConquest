-- Feature 11 (Notifications), stage 3: what to send, to whom, and when.
-- Run AFTER 20261108000000_push_tokens.sql. The send-notifications edge function calls notif_claim_due() every ~15 minutes.
--
--   * notification_copy: the texts (key x language), editable from the dashboard. Missing language falls back to English.
--     Placeholders: %{rank} %{pct} %{mult}.
--   * notif_claim_due(): picks at most ONE notification per player per run and records it in notification_log (so it is never sent
--     twice and the daily cap holds). Rules:
--       - only 08:00-22:00 in the player's own time zone (quiet hours), at most 2 per local day, per-category switches respected
--       - priority: weekly results/win (1) > last day of the week (2) > event / sale (3) > weekly started (4) > daily challenge (5)
--       - weekly results: Mon-Tue after the week closes, only players with a standing; 'win' when they got a prize
--       - last day: Sunday (UTC week) evening, only players on the weekly board, with their rank
--       - weekly started: Mon-Tue, everybody
--       - event / sale: once per event, while it is running (not cancelled)
--       - announcements (dashboard one-offs, table below): once per announcement while it is live
--       - daily challenge: evening, only players who played it in the last 14 days and haven't played today
--   * Service role only. Safe to re-run.

ALTER TABLE public.notification_log ADD COLUMN IF NOT EXISTS key text NOT NULL DEFAULT '';
CREATE UNIQUE INDEX IF NOT EXISTS notification_log_once ON public.notification_log (user_id, type, key);

-- Bad time zones would break every run: fall back to UTC.
CREATE OR REPLACE FUNCTION public.register_push_token(p_token TEXT, p_platform TEXT, p_tz TEXT, p_locale TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_tz TEXT := coalesce(p_tz, 'UTC');
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF p_token IS NULL OR length(p_token) < 10 THEN RAISE EXCEPTION 'bad token'; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_timezone_names WHERE name = v_tz) THEN v_tz := 'UTC'; END IF;
  INSERT INTO push_tokens (token, user_id, platform, tz, locale)
  VALUES (p_token, auth.uid(), left(p_platform, 16), v_tz, left(coalesce(p_locale, 'en'), 16))
  ON CONFLICT (token) DO UPDATE
    SET user_id = EXCLUDED.user_id, platform = EXCLUDED.platform, tz = EXCLUDED.tz,
        locale = EXCLUDED.locale, updated_at = now(),
        prefs = CASE WHEN push_tokens.user_id = EXCLUDED.user_id THEN push_tokens.prefs
                     ELSE '{"weekly":true,"events":true,"daily":true,"announcements":true}'::jsonb END;
END $$;

CREATE TABLE IF NOT EXISTS public.notification_copy (
  key    text NOT NULL,
  locale text NOT NULL,
  title  text NOT NULL,
  body   text NOT NULL,
  PRIMARY KEY (key, locale)
);
ALTER TABLE public.notification_copy ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.notification_copy FROM PUBLIC, anon, authenticated;

INSERT INTO public.notification_copy (key, locale, title, body) VALUES
 ('weekly_start','en','New Weekly Challenge','A fresh week, a fresh leaderboard. Jump in and climb the ranks!'),
 ('weekly_start','es','Nuevo Reto Semanal','Semana nueva, clasificación nueva. ¡Entra y sube puestos!'),
 ('weekly_start','fr','Nouveau Défi hebdo','Nouvelle semaine, nouveau classement. Lancez-vous et grimpez !'),
 ('weekly_start','hi','नई साप्ताहिक चुनौती','नया हफ़्ता, नया लीडरबोर्ड। उतरिए और ऊपर चढ़िए!'),
 ('weekly_start','zh-Hans','新的每周挑战','新的一周，新的排行榜。快来冲榜吧！'),
 ('weekly_start','he','אתגר שבועי חדש','שבוע חדש, טבלה חדשה. קפצו פנימה ועלו בדירוג!'),
 ('weekly_start','ar','تحدٍّ أسبوعي جديد','أسبوع جديد ولوحة ترتيب جديدة. انضم وتسلّق الترتيب!'),

 ('weekly_last_day','en','One day left','You are #%{rank} this week. Can you climb higher before it ends?'),
 ('weekly_last_day','es','Queda un día','Vas en el puesto #%{rank} esta semana. ¿Puedes subir antes de que acabe?'),
 ('weekly_last_day','fr','Plus qu''un jour','Vous êtes #%{rank} cette semaine. Pouvez-vous monter avant la fin ?'),
 ('weekly_last_day','hi','सिर्फ़ एक दिन बाकी','इस हफ़्ते आप #%{rank} पर हैं। खत्म होने से पहले ऊपर चढ़ सकते हैं?'),
 ('weekly_last_day','zh-Hans','只剩一天','本周你排名第 %{rank}。结束前还能再往上冲吗？'),
 ('weekly_last_day','he','נשאר יום אחד','אתם במקום #%{rank} השבוע. אפשר לעלות עוד לפני שזה נגמר?'),
 ('weekly_last_day','ar','تبقّى يوم واحد','أنت في المركز #%{rank} هذا الأسبوع. هل تستطيع الصعود قبل النهاية؟'),

 ('weekly_results','en','Weekly results are in','You placed #%{rank}. See how the week ended!'),
 ('weekly_results','es','Ya están los resultados','Quedaste en el puesto #%{rank}. ¡Mira cómo terminó la semana!'),
 ('weekly_results','fr','Les résultats sont là','Vous finissez #%{rank}. Découvrez comment la semaine s''est terminée !'),
 ('weekly_results','hi','साप्ताहिक नतीजे आ गए','आप #%{rank} पर रहे। देखिए हफ़्ता कैसे खत्म हुआ!'),
 ('weekly_results','zh-Hans','每周结果出炉','你获得第 %{rank} 名。来看看这一周的结果吧！'),
 ('weekly_results','he','התוצאות השבועיות כאן','סיימתם במקום #%{rank}. בואו לראות איך נגמר השבוע!'),
 ('weekly_results','ar','صدرت نتائج الأسبوع','أنهيت في المركز #%{rank}. اكتشف كيف انتهى الأسبوع!'),

 ('weekly_win','en','You won!','You finished #%{rank} this week. Your prize is waiting.'),
 ('weekly_win','es','¡Ganaste!','Terminaste en el puesto #%{rank} esta semana. Tu premio te espera.'),
 ('weekly_win','fr','Vous avez gagné !','Vous finissez #%{rank} cette semaine. Votre prix vous attend.'),
 ('weekly_win','hi','आप जीत गए!','इस हफ़्ते आप #%{rank} पर रहे। आपका इनाम इंतज़ार कर रहा है।'),
 ('weekly_win','zh-Hans','你赢了！','本周你获得第 %{rank} 名，奖励正在等你领取。'),
 ('weekly_win','he','ניצחתם!','סיימתם במקום #%{rank} השבוע. הפרס שלכם מחכה.'),
 ('weekly_win','ar','لقد فزت!','أنهيت في المركز #%{rank} هذا الأسبوع. جائزتك في انتظارك.'),

 ('event_double','en','Bonus rewards today','Rewards are boosted (x%{mult}) on one quiz today. Go find out which!'),
 ('event_double','es','Recompensas extra hoy','Hoy las recompensas se multiplican (x%{mult}) en un cuestionario. ¡Descubre cuál!'),
 ('event_double','fr','Récompenses bonus aujourd''hui','Les récompenses sont boostées (x%{mult}) sur un quiz aujourd''hui. À vous de trouver lequel !'),
 ('event_double','hi','आज बोनस इनाम','आज एक क्विज़ पर इनाम बढ़े हुए हैं (x%{mult})। जाकर पता लगाइए कौन सा!'),
 ('event_double','zh-Hans','今日奖励加成','今天有一个测验奖励提升（x%{mult}）。快去看看是哪个！'),
 ('event_double','he','בונוס פרסים היום','היום הפרסים מוגברים (x%{mult}) בחידון אחד. לכו לגלות איזה!'),
 ('event_double','ar','مكافآت إضافية اليوم','المكافآت مضاعفة (x%{mult}) في اختبار واحد اليوم. اكتشف أيّها!'),

 ('event_sale','en','Shop sale','Up to %{pct}% off in the shop today. Treat yourself!'),
 ('event_sale','es','Oferta en la tienda','Hasta un %{pct}% de descuento en la tienda hoy. ¡Date un capricho!'),
 ('event_sale','fr','Soldes en boutique','Jusqu''à -%{pct}% dans la boutique aujourd''hui. Faites-vous plaisir !'),
 ('event_sale','hi','शॉप में सेल','आज शॉप में %{pct}% तक की छूट। खुद को ट्रीट दीजिए!'),
 ('event_sale','zh-Hans','商店特卖','今天商店最高 %{pct}% 折扣，犒劳一下自己吧！'),
 ('event_sale','he','מבצע בחנות','עד %{pct}% הנחה בחנות היום. פנקו את עצמכם!'),
 ('event_sale','ar','تخفيضات في المتجر','خصم يصل إلى %{pct}% في المتجر اليوم. دلّل نفسك!'),

 ('daily_challenge','en','Today''s Daily Challenge','Three quick questions are waiting. Keep your streak alive!'),
 ('daily_challenge','es','El Reto Diario de hoy','Te esperan tres preguntas rápidas. ¡Mantén tu racha!'),
 ('daily_challenge','fr','Le Défi du jour','Trois questions rapides vous attendent. Gardez votre série !'),
 ('daily_challenge','hi','आज की दैनिक चुनौती','तीन छोटे सवाल इंतज़ार कर रहे हैं। अपनी स्ट्रीक बनाए रखिए!'),
 ('daily_challenge','zh-Hans','今日每日挑战','三道小问题在等你。保持连胜！'),
 ('daily_challenge','he','האתגר היומי של היום','שלוש שאלות קצרות מחכות. שמרו על הרצף!'),
 ('daily_challenge','ar','تحدي اليوم','ثلاثة أسئلة سريعة بانتظارك. حافظ على سلسلتك!')
ON CONFLICT (key, locale) DO NOTHING;

-- One-off announcements to everybody (news, updates). The dashboard INSERTs a row; the next run picks it up for every player whose
-- 'announcements' switch is on (quiet hours, daily cap and one-per-player still apply; priority above everything else).
--   INSERT INTO announcements (title, body, translations, screen) VALUES ('New update', 'Wonders are here!',
--     '{"es":{"title":"Novedad","body":"¡Llegan las Maravillas!"}}', 'Passport');   -- screen is optional
-- Cancel with UPDATE announcements SET cancelled = true WHERE id = ...; it also expires by itself after expires_at.
CREATE TABLE IF NOT EXISTS public.announcements (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title        text NOT NULL,
  body         text NOT NULL,
  translations jsonb NOT NULL DEFAULT '{}'::jsonb,   -- {"es": {"title": "...", "body": "..."}, ...}; missing language uses title/body
  screen       text,                                  -- tab / screen to open on tap (Passport, Quizzes, Shop, Leaderboard, DailyChallenge)
  starts_at    timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL DEFAULT now() + interval '2 days',
  cancelled    boolean NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.announcements FROM PUBLIC, anon, authenticated;

-- Open rate per notification type (dashboard: SELECT * FROM notification_stats).
CREATE OR REPLACE VIEW public.notification_stats AS
  SELECT type, count(*) AS sent, count(opened_at) AS opened, round(100.0 * count(opened_at) / count(*), 1) AS open_pct
    FROM public.notification_log GROUP BY type;
REVOKE ALL ON public.notification_stats FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.notif_claim_due(p_now timestamptz DEFAULT now())
RETURNS TABLE (log_id uuid, user_id uuid, token text, title text, body text, data jsonb)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
#variable_conflict use_column
DECLARE
  v_week    date := (date_trunc('week', p_now AT TIME ZONE 'UTC'))::date;        -- Monday (UTC), same as the weekly challenge
  v_week_ts timestamptz := v_week::timestamp AT TIME ZONE 'UTC';
  v_prev    date := v_week - 7;
  v_today   date := (p_now AT TIME ZONE 'UTC')::date;                            -- the Daily Challenge day
  v_cap     int  := 2;                                                           -- max notifications per player per local day
BEGIN
  IF NOT pg_try_advisory_xact_lock(7311001) THEN RETURN; END IF;                 -- one run at a time
  RETURN QUERY
  WITH me AS (  -- one row per player: newest device's zone / language / switches, and their local clock
    SELECT DISTINCT ON (t.user_id) t.user_id AS uid, t.tz, t.locale, t.prefs,
           extract(hour FROM p_now AT TIME ZONE t.tz)::int AS h,
           (p_now AT TIME ZONE t.tz)::date AS ldate
    FROM push_tokens t ORDER BY t.user_id, t.updated_at DESC
  ), ok AS (    -- outside quiet hours (08:00-22:00 local) and under the daily cap
    SELECT m.* FROM me m
    WHERE m.h >= 8 AND m.h < 22
      AND (SELECT count(*) FROM notification_log l WHERE l.user_id = m.uid AND (l.sent_at AT TIME ZONE m.tz)::date = m.ldate) < v_cap
  ), cand AS (
    SELECT o.uid, CASE WHEN s.prize_gold > 0 OR s.prize_tickets > 0 THEN 'weekly_win' ELSE 'weekly_results' END AS ntype,
           'weekly' AS cat, v_prev::text AS k, 1 AS prio, 'Leaderboard' AS screen,
           jsonb_build_object('rank', s.rank) AS prm, NULL::text AS xt, NULL::text AS xb
      FROM ok o JOIN weekly_standings s ON s.user_id = o.uid AND s.week_start = v_prev
     WHERE o.h BETWEEN 10 AND 20 AND p_now < v_week_ts + interval '2 days'
       AND EXISTS (SELECT 1 FROM weekly_results r WHERE r.week_start = v_prev)
    UNION ALL
    SELECT o.uid, 'announcement', 'announcements', a.id::text, 0, coalesce(a.screen, ''), '{}'::jsonb,
           coalesce(a.translations -> o.locale ->> 'title', a.title), coalesce(a.translations -> o.locale ->> 'body', a.body)
      FROM ok o JOIN announcements a ON NOT a.cancelled AND p_now >= a.starts_at AND p_now < a.expires_at
     WHERE o.h BETWEEN 9 AND 20
    UNION ALL
    SELECT o.uid, 'weekly_last_day', 'weekly', v_week::text, 2, 'Leaderboard', jsonb_build_object('rank', b.rank), NULL::text, NULL::text
      FROM ok o JOIN weekly_board b ON b.user_id = o.uid AND b.week_start = v_week
     WHERE o.h BETWEEN 17 AND 20 AND p_now >= v_week_ts + interval '6 days'
    UNION ALL
    SELECT o.uid, CASE WHEN e.kind = 'sale' THEN 'event_sale' ELSE 'event_double' END, 'events', e.id::text, 3,
           CASE WHEN e.kind = 'sale' THEN 'Shop' ELSE 'Quizzes' END,
           jsonb_build_object('pct', e.discount_pct, 'mult', trim_scale(e.multiplier)), NULL::text, NULL::text
      FROM ok o JOIN events e ON NOT e.cancelled AND p_now >= e.starts_at AND p_now < e.ends_at
     WHERE o.h BETWEEN 9 AND 20
    UNION ALL
    SELECT o.uid, 'weekly_start', 'weekly', v_week::text, 4, 'Leaderboard', '{}'::jsonb, NULL::text, NULL::text
      FROM ok o WHERE o.h BETWEEN 10 AND 20 AND p_now < v_week_ts + interval '2 days'
    UNION ALL
    SELECT o.uid, 'daily_challenge', 'daily', v_today::text, 5, 'DailyChallenge', '{}'::jsonb, NULL::text, NULL::text
      FROM ok o JOIN daily_challenge_streaks d ON d.user_id = o.uid AND d.last_day >= v_today - 14
     WHERE o.h BETWEEN 17 AND 20
       AND NOT EXISTS (SELECT 1 FROM daily_challenge_runs r WHERE r.user_id = o.uid AND r.day = v_today)
  ), pick AS (
    SELECT DISTINCT ON (c.uid) c.*, o.locale
      FROM cand c JOIN ok o ON o.uid = c.uid
     WHERE coalesce((o.prefs ->> c.cat)::boolean, true)
       AND NOT EXISTS (SELECT 1 FROM notification_log l WHERE l.user_id = c.uid AND l.type = c.ntype AND l.key = c.k)
     ORDER BY c.uid, c.prio
  ), logged AS (
    INSERT INTO notification_log (user_id, type, key) SELECT p.uid, p.ntype, p.k FROM pick p
    ON CONFLICT (user_id, type, key) DO NOTHING
    RETURNING id, notification_log.user_id AS uid, type
  )
  SELECT lg.id, p.uid, t.token,
         coalesce(p.xt, replace(replace(replace(coalesce(cl.title, ce.title), '%{rank}', coalesce(p.prm ->> 'rank', '')), '%{pct}', coalesce(p.prm ->> 'pct', '')), '%{mult}', coalesce(p.prm ->> 'mult', ''))),
         coalesce(p.xb, replace(replace(replace(coalesce(cl.body,  ce.body),  '%{rank}', coalesce(p.prm ->> 'rank', '')), '%{pct}', coalesce(p.prm ->> 'pct', '')), '%{mult}', coalesce(p.prm ->> 'mult', ''))),
         jsonb_build_object('type', p.ntype, 'screen', p.screen, 'logId', lg.id)
    FROM logged lg
    JOIN pick p ON p.uid = lg.uid AND p.ntype = lg.type
    JOIN push_tokens t ON t.user_id = lg.uid
    LEFT JOIN notification_copy cl ON cl.key = p.ntype AND cl.locale = p.locale
    LEFT JOIN notification_copy ce ON ce.key = p.ntype AND ce.locale = 'en';
END $$;
REVOKE ALL ON FUNCTION public.notif_claim_due(timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notif_claim_due(timestamptz) TO service_role;

-- ── Schedule (run by hand ONCE, after deploying the function; needs pg_cron + pg_net, Database -> Extensions) ──
-- Replace <PROJECT_REF> and <SECRET> (the same value you set as NOTIF_CRON_SECRET). Every 15 minutes:
--
-- SELECT cron.schedule('send-notifications', '*/15 * * * *', $c$
--   SELECT net.http_post(
--     url := 'https://<PROJECT_REF>.supabase.co/functions/v1/send-notifications',
--     headers := '{"Content-Type":"application/json","x-cron-secret":"<SECRET>"}'::jsonb,
--     body := '{}'::jsonb);
-- $c$);
