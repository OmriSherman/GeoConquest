-- Compass Quiz: lower the good (5-10 deg) and close (10-30 deg) reward shares.
UPDATE public.game_config SET value = 0.4  WHERE key = 'compass.w.good';
UPDATE public.game_config SET value = 0.15 WHERE key = 'compass.w.close';
