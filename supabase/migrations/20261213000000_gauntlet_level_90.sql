-- The Gauntlet unlocks at level 90 (was 60). The app and the daily-quest checks both read this key.
UPDATE public.game_config SET value = 90 WHERE key = 'level.gauntlet';
