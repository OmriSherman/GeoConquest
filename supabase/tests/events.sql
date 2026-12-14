-- Run after 20261105000000_events.sql and 20261106000000_shop_sales.sql, in a disposable database or inside BEGIN / ROLLBACK.
DO $$
DECLARE e uuid; s uuid; n integer;
BEGIN
  DELETE FROM public.events;
  ASSERT private.event_mult('flag') = 1, 'no event = x1';
  INSERT INTO public.events(kind, target, multiplier, starts_at, ends_at) VALUES ('double_rewards', 'flag', 2, now() - interval '1 hour', now() + interval '1 hour') RETURNING id INTO e;
  ASSERT private.event_mult('flag') = 2, 'running event = x2';
  ASSERT private.event_mult('shape') = 1, 'other quiz types are unaffected';
  UPDATE public.events SET cancelled = true WHERE id = e;
  ASSERT private.event_mult('flag') = 1, 'cancelled event is ignored';

  ASSERT private.sale_price(1000, 'tickets') = 1000, 'no sale = full price';
  INSERT INTO public.events(kind, target, discount_pct, starts_at, ends_at) VALUES ('sale', 'tickets', 30, now() - interval '1 hour', now() + interval '1 hour') RETURNING id INTO s;
  ASSERT private.sale_price(1000, 'tickets') = 700, '30% off 1000 = 700';
  ASSERT private.sale_price(1000, 'upgrades') = 1000, 'other items unaffected';
  ASSERT private.sale_price(1, 'tickets') = 1, 'price never below 1';

  -- the weekly scheduler fills the week once, never puts a sale on a double-rewards day
  DELETE FROM public.events;
  PERFORM private.ensure_week_events();
  SELECT count(*) INTO n FROM public.events;
  PERFORM private.ensure_week_events();
  ASSERT (SELECT count(*) FROM public.events) = n, 'scheduler is idempotent within a week';
  ASSERT NOT EXISTS (SELECT 1 FROM public.events d JOIN public.events x ON x.kind = 'sale' AND d.kind = 'double_rewards' AND d.starts_at < x.ends_at AND x.starts_at < d.ends_at), 'sale overlaps a double-rewards day';
  -- daily item sale (20261107): 1 avatar + 1 conq avatar + 3 flags + 2 countries, all 50%, picked from game_config avatar.price rows, the countries table for flags and countries
  DELETE FROM public.events;
  PERFORM private.ensure_day_sales();
  ASSERT (SELECT count(*) FROM public.events WHERE kind = 'sale' AND NOT cancelled AND target LIKE 'avatar:%' AND discount_pct = 50) = 5, 'expected 1 avatar + 1 conq + 3 flags';
  ASSERT (SELECT count(*) FROM public.events WHERE kind = 'sale' AND NOT cancelled AND target LIKE 'country:%') <= 2, 'at most 2 countries';
  ASSERT (SELECT count(*) FROM public.events e JOIN public.game_config c ON c.key = 'avatar.conq.' || substr(e.target, 8) AND c.value = 1 WHERE e.kind = 'sale' AND e.target LIKE 'avatar:%') = 1, 'exactly one conq avatar';
  RAISE NOTICE 'events tests passed (% events generated)', n;
END $$;
