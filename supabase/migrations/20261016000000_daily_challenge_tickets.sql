-- Daily Challenge: 3 correct out of 3 now grants 3 tickets. RUN AFTER 20261015000000_daily_challenge_rewards2.sql.
UPDATE public.game_config SET value = 3 WHERE key = 'dc.ticket_bonus';
