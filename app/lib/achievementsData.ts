import { cfg } from './gameConfig';
import { CUSTOM_AVATARS } from './avatarData';

export interface AchievementRewardItem {
    type: 'avatar' | 'flag' | 'item';
    itemId: string;
    label: string;   // display name shown in UI
}

export interface Achievement {
    id: string;
    title: string;
    description: string;
    icon: string;
    rewardGold: number;
    rewardTickets?: number;              // millionaire tickets awarded on claim
    rewardGems?: number;                 // Gem Hunt gems (pigments) added to the active wonder on claim
    rewardItem?: AchievementRewardItem;   // single item (legacy / most quests)
    rewardItems?: AchievementRewardItem[]; // multiple items (e.g. World Domination)
    isPremium?: boolean;                 // continent/premium quests
    hidden?: boolean;                    // shown as ??? until condition met
    prerequisite?: string;               // quest id that must be claimed first
    // Returns [current, target]
    getProgress: (stats: {
        ownedCount: number;
        areaSqKm: number;
        loginStreak: number;
        fastFlagMastery?: boolean;
        fastCapitalsMastery?: boolean;
        nightmareCompleted?: boolean;
        ownedByRegion?: Record<string, number>;
        totalByRegion?: Record<string, number>;
        ownedItems?: Set<string>;
        ownedAvatarCount?: number;
        playerLevel?: number;
        quizCount?: number;
        excellentScoreCount?: number;
        trailBestScore?: number;
        gauntletBestScore?: number;
        dailyFirstPlaceWins?: number;
        perfectAccuracyCount?: number;
        gameMasterCompleted?: boolean;
        server?: Record<string, number>;   // counters from get_achievement_stats (stamps, wonders, hunts, daily challenge, compass, map maker)
      }) => [number, number];
}

// Max-tier avatar keys: avatars whose collection name contains "Tier 3"
const _maxTierAvatarKeys = CUSTOM_AVATARS
    .filter(a => a.collection?.toLowerCase().includes('tier 3'))
    .map(a => a.key);

// Progress for a quest measured by a server counter (get_achievement_stats). Target comes from game_config, the literal is the fallback.
function serverProgress(stats: { server?: Record<string, number> }, key: string, id: string, def: number): [number, number] {
    const t = cfg(`quest.${id}.target`, def);
    return [Math.min(stats.server?.[key] ?? 0, t), t];
}

export const ACHIEVEMENTS_DATA: Achievement[] = [

    // ─── Level Quests ─────────────────────────────────────────────────────────

    {
        id: 'level_10',
        title: 'First Ascension',
        description: 'Reach Level 10.',
        icon: 'png_star',
        rewardGold: 1000,
        getProgress: (stats) => { const t = cfg(`quest.level_10.target`, 10); return [Math.min(stats.playerLevel ?? 1, t), t]; },
    },
    {
        id: 'level_25',
        title: 'Seasoned Explorer',
        description: 'Reach Level 25.',
        icon: 'png_star2',
        rewardGold: 2500,
        rewardTickets: 1,
        getProgress: (stats) => { const t = cfg(`quest.level_25.target`, 25); return [Math.min(stats.playerLevel ?? 1, t), t]; },
    },
    {
        id: 'level_30',
        title: 'Veteran Tactician',
        description: 'Reach Level 30.',
        icon: 'png_war_medal',
        isPremium: true,
        rewardGold: 5000,
        rewardTickets: 5,
        getProgress: (stats) => { const t = cfg(`quest.level_30.target`, 30); return [Math.min(stats.playerLevel ?? 1, t), t]; },
    },
    {
        id: 'level_50',
        title: 'Elite Conqueror',
        description: 'Reach Level 50.',
        icon: 'png_diamond',
        rewardGold: 5000,
        getProgress: (stats) => { const t = cfg(`quest.level_50.target`, 50); return [Math.min(stats.playerLevel ?? 1, t), t]; },
    },
    {
        id: 'level_80',
        title: 'Legendary Commander',
        description: 'Reach Level 80.',
        icon: 'png_commando',
        rewardGold: 8000,
        rewardTickets: 5,
        getProgress: (stats) => { const t = cfg(`quest.level_80.target`, 80); return [Math.min(stats.playerLevel ?? 1, t), t]; },
    },
    {
        id: 'level_100',
        title: 'God of Geography',
        description: 'Reach Level 100.',
        icon: 'png_sun',
        rewardGold: 10000,
        rewardTickets: 10,
        getProgress: (stats) => { const t = cfg(`quest.level_100.target`, 100); return [Math.min(stats.playerLevel ?? 1, t), t]; },
    },
    // ─── Countries ────────────────────────────────────────────────────────────

    {
        id: 'first_blood',
        title: 'First Conquest',
        description: 'Claim your very first country on the map.',
        icon: 'png_flags',
        rewardGold: 100,
        getProgress: (stats) => { const t = cfg(`quest.first_blood.target`, 1); return [Math.min(stats.ownedCount, t), t]; },
    },
    {
        id: 'empire_5',
        title: 'Growing Empire',
        description: 'Claim 5 different countries.',
        icon: 'png_shape',
        rewardGold: 500,
        getProgress: (stats) => { const t = cfg(`quest.empire_5.target`, 5); return [Math.min(stats.ownedCount, t), t]; },
    },
    {
        id: 'empire_10',
        title: 'Imperial Ambitions',
        description: 'Claim 10 different countries.',
        icon: 'png_castle',
        rewardGold: 1000,
        rewardItem: { type: 'avatar', itemId: 'png_rotten_crown', label: 'Rotten Crown' },
        getProgress: (stats) => { const t = cfg(`quest.empire_10.target`, 10); return [Math.min(stats.ownedCount, t), t]; },
    },
    {
        id: 'empire_25',
        title: 'World Power',
        description: 'Claim 25 different countries.',
        icon: 'png_globe',
        rewardGold: 2500,
        rewardTickets: 1,
        getProgress: (stats) => { const t = cfg(`quest.empire_25.target`, 25); return [Math.min(stats.ownedCount, t), t]; },
    },
    {
        id: 'empire_50',
        title: 'Global Hegemon',
        description: 'Claim 50 different countries.',
        icon: 'png_crown',
        rewardGold: 1000,
        rewardTickets: 1,
        rewardItem: { type: 'avatar', itemId: 'png_meme_relic_frog', label: 'Chillin' },
        getProgress: (stats) => { const t = cfg(`quest.empire_50.target`, 50); return [Math.min(stats.ownedCount, t), t]; },
    },

    // ─── Login Streak ─────────────────────────────────────────────────────────

    {
        id: 'streak_20',
        title: 'GeoConquest Addict',
        description: 'Log in for 20 days in a row.',
        icon: 'png_calendar',
        rewardGold: 25000,
        rewardTickets: 2,
        getProgress: (stats) => { const t = cfg(`quest.streak_20.target`, 20); return [Math.min(stats.loginStreak, t), t]; },
    },

    // ─── Territory ────────────────────────────────────────────────────────────

    {
        id: 'area_1m',
        title: 'Vast Territories',
        description: 'Control over 1M sq km.',
        icon: 'png_ruler',
        rewardGold: 1500,
        getProgress: (stats) => { const t = cfg(`quest.area_1m.target`, 1_000_000); return [Math.min(stats.areaSqKm, t), t]; },
    },
    {
        id: 'area_10m',
        title: 'Continental Span',
        description: 'Control over 10M sq km.',
        icon: 'png_mountain',
        rewardGold: 2000,
        rewardTickets: 2,
        getProgress: (stats) => { const t = cfg(`quest.area_10m.target`, 10_000_000); return [Math.min(stats.areaSqKm, t), t]; },
    },
    {
        id: 'area_100m',
        title: 'Master of Earth',
        description: 'Control over 100M sq km.',
        icon: 'png_galaxy',
        rewardGold: 10000,
        rewardTickets: 3,
        getProgress: (stats) => { const t = cfg(`quest.area_100m.target`, 100_000_000); return [Math.min(stats.areaSqKm, t), t]; },
    },

    // ─── Continent Quests (Premium) ───────────────────────────────────────────

    {
        id: 'conquer_africa',
        title: 'Sovereign of Africa',
        description: 'Own every country on the African continent.',
        icon: 'png_globe',
        isPremium: true,
        rewardGold: 8000,
        rewardTickets: 7,
        rewardItem: { type: 'avatar', itemId: 'png_triboi', label: 'Triboi' },
        getProgress: (stats) => [
            stats.ownedByRegion?.['Africa'] ?? 0,
            stats.totalByRegion?.['Africa'] ?? 54,
        ],
    },
    {
        id: 'conquer_europe',
        title: 'Emperor of Europe',
        description: 'Own every country in Europe.',
        icon: 'png_castle',
        isPremium: true,
        rewardGold: 6000,
        rewardTickets: 7,
        rewardItem: { type: 'avatar', itemId: 'png_euro_bro', label: 'EuroBro' },
        getProgress: (stats) => [
            stats.ownedByRegion?.['Europe'] ?? 0,
            stats.totalByRegion?.['Europe'] ?? 44,
        ],
    },
    {
        id: 'conquer_asia',
        title: 'Sultan of Asia',
        description: 'Own every country in Asia.',
        icon: 'png_castle',
        isPremium: true,
        rewardGold: 8000,
        rewardTickets: 7,
        rewardItem: { type: 'avatar', itemId: 'png_angry_man', label: 'AngryMan' },
        getProgress: (stats) => [
            stats.ownedByRegion?.['Asia'] ?? 0,
            stats.totalByRegion?.['Asia'] ?? 48,
        ],
    },
    {
        id: 'conquer_oceania',
        title: 'Pacific Overlord',
        description: 'Own every country in Oceania.',
        icon: 'png_wave',
        isPremium: true,
        rewardGold: 4000,
        rewardTickets: 7,
        rewardItem: { type: 'avatar', itemId: 'png_osi_boi', label: 'OsiBoi' },
        getProgress: (stats) => [
            stats.ownedByRegion?.['Oceania'] ?? 0,
            stats.totalByRegion?.['Oceania'] ?? 14,
        ],
    },
    {
        id: 'conquer_americas',
        title: 'Commander of the Americas',
        description: 'Own every country in the Americas.',
        icon: 'png_eagle',
        isPremium: true,
        rewardGold: 8000,
        rewardTickets: 7,
        rewardItem: { type: 'avatar', itemId: 'png_freegle', label: 'Freegle' },
        getProgress: (stats) => [
            stats.ownedByRegion?.['Americas'] ?? 0,
            stats.totalByRegion?.['Americas'] ?? 35,
        ],
    },

    // ─── Quiz Mastery ─────────────────────────────────────────────────────────

    {
        id: 'flag_mastery_30s',
        title: 'Speed Detective',
        description: 'Finish the Flag Quiz with >90% accuracy in under 30s.',
        icon: 'png_lightning',
        rewardGold: 2500,
        getProgress: (stats) => [stats.fastFlagMastery ? 1 : 0, 1],
    },
    {
        id: 'ground_invasion',
        title: 'Ground Invasion',
        description: 'Finish the Capitals Quiz with >90% accuracy in under 30s.',
        icon: 'png_crossed_swords',
        rewardGold: 1000,
        getProgress: (stats) => [stats.fastCapitalsMastery ? 1 : 0, 1],
    },

    // ─── Quiz Milestones ──────────────────────────────────────────────────────

    {
        id: 'quiz_10',
        title: 'Quiz Rookie',
        description: 'Complete 10 quizzes of any type.',
        icon: 'png_open_scroll',
        rewardGold: 1000,
        rewardTickets: 1,
        getProgress: (stats) => { const t = cfg(`quest.quiz_10.target`, 10); return [Math.min(stats.quizCount ?? 0, t), t]; },
    },
    {
        id: 'quiz_50',
        title: 'Quiz Veteran',
        description: 'Complete 50 quizzes of any type.',
        icon: 'png_compass',
        rewardGold: 2500,
        rewardTickets: 3,
        getProgress: (stats) => { const t = cfg(`quest.quiz_50.target`, 50); return [Math.min(stats.quizCount ?? 0, t), t]; },
    },
    {
        id: 'excellence_20',
        title: 'Scholar of the World',
        description: 'Score 85% or higher in 20 different quizzes.',
        icon: 'png_hourglass',
        rewardGold: 5000,
        rewardTickets: 2,
        getProgress: (stats) => { const t = cfg(`quest.excellence_20.target`, 20); return [Math.min(stats.excellentScoreCount ?? 0, t), t]; },
    },
    {
        id: 'trail_blazer_50',
        title: 'Trail Blazer',
        description: 'Answer 30 questions correctly in a single Trail Quiz run.',
        icon: 'png_caravel',
        rewardGold: 3000,
        rewardTickets: 1,
        getProgress: (stats) => { const t = cfg(`quest.trail_blazer_50.target`, 30); return [Math.min(stats.trailBestScore ?? 0, t), t]; },
    },
    {
        id: 'gauntlet_ascendant',
        title: 'Ascendant',
        description: 'Reach level 100 in the Gauntlet.',
        icon: 'png_crucible',
        rewardGold: 10000,
        rewardTickets: 5,
        rewardItem: { type: 'avatar', itemId: 'png_doom_paladin', label: 'Doom Paladin' },
        getProgress: (stats) => { const t = cfg(`quest.gauntlet_ascendant.target`, 100); return [Math.min(stats.gauntletBestScore ?? 0, t), t]; },
    },
    {
        id: 'perfect_accuracy_15',
        title: 'Precision',
        description: 'Achieve 100% accuracy in 15 different quizzes.',
        icon: 'png_sextant',
        rewardGold: 7000,
        rewardTickets: 3,
        getProgress: (stats) => { const t = cfg(`quest.perfect_accuracy_15.target`, 15); return [Math.min(stats.perfectAccuracyCount ?? 0, t), t]; },
    },
    {
        id: 'game_master',
        title: 'Game Master',
        description: 'Complete a Millionaire Quiz perfectly without using 50/50, Audience, or Swap.',
        icon: 'png_winner',
        rewardGold: 10000,
        getProgress: (stats) => [stats.gameMasterCompleted ? 1 : 0, 1],
    },
    {
        id: 'daily_champion_5',
        title: 'Champion of the Day',
        description: 'Finish in 1st place in the daily challenge 5 times.',
        icon: 'png_trophy',
        rewardGold: 10000,
        rewardTickets: 3,
        rewardItem: { type: 'avatar', itemId: 'png_void_eye', label: 'Void Eye' },
        getProgress: (stats) => { const t = cfg(`quest.daily_champion_5.target`, 5); return [Math.min(stats.dailyFirstPlaceWins ?? 0, t), t]; },
    },

    // ─── Daily Challenge, Compass, Map Maker ──────────────────────────────────

    {
        id: 'dc_streak_7',
        title: 'Week Warrior',
        description: 'Reach a 7-day Daily Challenge streak.',
        icon: 'png_daily_week_warrior',
        rewardGold: 5000,
        rewardTickets: 2,
        getProgress: (stats) => serverProgress(stats, 'dc_best_streak', 'dc_streak_7', 7),
    },
    {
        id: 'dc_streak_30',
        title: 'Habit Formed',
        description: 'Reach a 30-day Daily Challenge streak.',
        icon: 'png_daily_habit_formed',
        rewardGold: 25000,
        rewardTickets: 8,
        getProgress: (stats) => serverProgress(stats, 'dc_best_streak', 'dc_streak_30', 30),
    },
    {
        id: 'dc_correct_100',
        title: 'Daily Scholar',
        description: 'Answer 100 Daily Challenge questions correctly.',
        icon: 'png_daily_scholar',
        rewardGold: 15000,
        rewardTickets: 5,
        getProgress: (stats) => serverProgress(stats, 'dc_correct', 'dc_correct_100', 100),
    },
    {
        id: 'compass_bull_20',
        title: 'Sharpshooter',
        description: 'Hit 20 bullseyes in Compass.',
        icon: 'png_compass_sharpshooter',
        rewardGold: 10000,
        rewardTickets: 3,
        getProgress: (stats) => serverProgress(stats, 'compass_bulls', 'compass_bull_20', 20),
    },
    {
        id: 'compass_bull_50',
        title: 'True North',
        description: 'Hit 50 bullseyes in Compass.',
        icon: 'png_compass_true_north',
        rewardGold: 40000,
        rewardTickets: 10,
        getProgress: (stats) => serverProgress(stats, 'compass_bulls', 'compass_bull_50', 50),
    },
    {
        id: 'compass_triple',
        title: 'Perfect Bearing',
        description: 'Hit 3 bullseyes in a single Compass quiz.',
        icon: 'png_compass_perfect_bearing',
        rewardGold: 15000,
        rewardTickets: 5,
        getProgress: (stats) => serverProgress(stats, 'compass_best', 'compass_triple', 3),
    },
    {
        id: 'draw_perf_20',
        title: 'Steady Hand',
        description: 'Draw 20 Perfect borders in Map Maker.',
        icon: 'png_mapmaker_steady_hand',
        rewardGold: 10000,
        rewardTickets: 3,
        getProgress: (stats) => serverProgress(stats, 'draw_perfects', 'draw_perf_20', 20),
    },
    {
        id: 'draw_perf_50',
        title: 'Master Cartographer',
        description: 'Draw 50 Perfect borders in Map Maker.',
        icon: 'png_mapmaker_master_cartographer',
        rewardGold: 40000,
        rewardTickets: 10,
        getProgress: (stats) => serverProgress(stats, 'draw_perfects', 'draw_perf_50', 50),
    },
    {
        id: 'draw_plays_50',
        title: 'Map Maker Regular',
        description: 'Play 50 Map Maker quizzes.',
        icon: 'png_mapmaker_regular',
        rewardGold: 12000,
        rewardTickets: 4,
        getProgress: (stats) => serverProgress(stats, 'draw_plays', 'draw_plays_50', 50),
    },

    // ─── Passport ─────────────────────────────────────────────────────────────

    {
        id: 'stamp_1',
        title: 'First Stamp',
        description: 'Collect 1 Passport stamp.',
        icon: 'png_passport_first_stamp',
        rewardGold: 2000,
        rewardTickets: 1,
        getProgress: (stats) => serverProgress(stats, 'stamps', 'stamp_1', 1),
    },
    {
        id: 'stamp_5',
        title: 'Frequent Flyer',
        description: 'Collect 5 Passport stamps.',
        icon: 'png_passport_frequent_flyer',
        rewardGold: 5000,
        rewardTickets: 2,
        getProgress: (stats) => serverProgress(stats, 'stamps', 'stamp_5', 5),
    },
    {
        id: 'stamp_15',
        title: 'Seasoned Traveler',
        description: 'Collect 15 Passport stamps.',
        icon: 'png_passport_seasoned_traveler',
        rewardGold: 15000,
        rewardTickets: 5,
        getProgress: (stats) => serverProgress(stats, 'stamps', 'stamp_15', 15),
    },
    {
        id: 'stamp_40',
        title: 'Passport Full',
        description: 'Collect 40 Passport stamps.',
        icon: 'png_passport_full',
        rewardGold: 50000,
        rewardTickets: 15,
        getProgress: (stats) => serverProgress(stats, 'stamps', 'stamp_40', 40),
    },

    // ─── Collection ───────────────────────────────────────────────────────────

    {
        id: 'avatar_collector_10',
        title: 'Avatar Hunter',
        description: 'Collect 10 different avatars.',
        icon: 'png_theater_mask',
        rewardGold: 3000,
        rewardTickets: 1,
        getProgress: (stats) => { const t = cfg(`quest.avatar_collector_10.target`, 10); return [Math.min(stats.ownedAvatarCount ?? 0, t), t]; },
    },
    {
        id: 'max_tier_avatar',
        title: 'Pinnacle Collector',
        description: 'Obtain the highest tier avatar in any collection.',
        icon: 'png_trophy',
        rewardGold: 5000,
        rewardTickets: 1,
        getProgress: (stats) => {
            if (!stats.ownedItems) return [0, 1];
            const hasMaxTier = _maxTierAvatarKeys.some(k => stats.ownedItems!.has(k));
            return [hasMaxTier ? 1 : 0, 1];
        },
    },

    // ─── Endgame ──────────────────────────────────────────────────────────────

    {
        id: 'complete_the_world',
        title: 'World Domination',
        description: 'Own all 250 countries in the world.',
        icon: 'png_domination',
        rewardGold: 100000,
        rewardTickets: 10,
        rewardItems: [
            { type: 'avatar', itemId: 'png_divine_high_king', label: 'Divine High King' },
            { type: 'avatar', itemId: 'png_divine_high_queen', label: 'Divine High Queen' },
        ],
        getProgress: (stats) => { const t = cfg(`quest.complete_the_world.target`, 250); return [Math.min(stats.ownedCount, t), t]; },
    },
    {
        // Hidden as ??? until the user owns the Dark Scroll upgrade
        id: 'nightmare_complete',
        title: 'Nightmare Survived',
        description: 'Well played, conqueror of the underworld.',
        icon: 'png_evil_vanquished',
        rewardGold: 25000,
        rewardItem: { type: 'avatar', itemId: 'png_beast_mark', label: 'Beast Mark' },
        getProgress: (stats) => [stats.nightmareCompleted ? 1 : 0, 1],
    },
    {
        // Hidden as ??? until nightmare_complete is claimed (Beast Mark obtained)
        id: 'true_conqueror',
        title: 'There is only one.',
        description: 'Wield the Divine High King, Divine High Queen, and Beast Mark.',
        icon: 'png_demon',
        rewardGold: 500000,
        getProgress: (stats) => {
            const hasDHK = stats.ownedItems?.has('png_divine_high_king') ? 1 : 0;
            const hasDHQ = stats.ownedItems?.has('png_divine_high_queen') ? 1 : 0;
            const hasBeastMark = stats.ownedItems?.has('png_beast_mark') ? 1 : 0;
            return [hasDHK + hasDHQ + hasBeastMark, 3];
        },
    },
    {
        // Hidden as ??? until true_conqueror is claimed
        id: 'never_enough',
        title: 'Never Enough',
        description: 'Wield the Divine High King and the Cosmic Armor.',
        icon: 'png_galaxy',
        rewardGold: 1000000,
        rewardItem: { type: 'avatar', itemId: 'png_world_ender', label: 'World Ender' },
        getProgress: (stats) => {
            const hasDivineHighKing = stats.ownedItems?.has('png_divine_high_king') ? 1 : 0;
            const hasCosmicArmor = stats.ownedItems?.has('png_cosmic_armor') ? 1 : 0;
            return [hasDivineHighKing + hasCosmicArmor, 2];
        },
    },

    // ─── Wonders + Gem Hunt (locked until World Domination claimed) ───────────

    {
        id: 'wonder_1',
        title: 'Brush of Wonder',
        description: 'Complete 1 Wonder.',
        icon: 'png_wonder_brush',
        prerequisite: 'complete_the_world',
        rewardGold: 25000,
        rewardGems: 1,
        getProgress: (stats) => serverProgress(stats, 'wonders_done', 'wonder_1', 1),
    },
    {
        id: 'wonder_3',
        title: 'Wonder Painter',
        description: 'Complete 3 Wonders.',
        icon: 'png_wonder_painter',
        prerequisite: 'complete_the_world',
        rewardGold: 75000,
        rewardTickets: 10,
        getProgress: (stats) => serverProgress(stats, 'wonders_done', 'wonder_3', 3),
    },
    {
        id: 'wonder_6',
        title: 'Wonder Curator',
        description: 'Complete 6 Wonders.',
        icon: 'png_wonder_curator',
        prerequisite: 'complete_the_world',
        rewardGold: 200000,
        rewardGems: 1,
        getProgress: (stats) => serverProgress(stats, 'wonders_done', 'wonder_6', 6),
    },
    {
        id: 'wonder_10',
        title: 'Wonder Master',
        description: 'Complete all 10 Wonders.',
        icon: 'png_wonder_master',
        prerequisite: 'complete_the_world',
        rewardGold: 500000,
        rewardTickets: 40,
        getProgress: (stats) => serverProgress(stats, 'wonders_done', 'wonder_10', 10),
    },
    {
        id: 'hunt_1',
        title: 'Gem Hunter',
        description: 'Win 1 Gem Hunt.',
        icon: 'png_gem_hunter',
        prerequisite: 'complete_the_world',
        rewardGold: 10000,
        rewardTickets: 3,
        getProgress: (stats) => serverProgress(stats, 'hunt_wins', 'hunt_1', 1),
    },
    {
        id: 'hunt_5',
        title: 'Gem Seeker',
        description: 'Win 5 Gem Hunts.',
        icon: 'png_gem_seeker',
        prerequisite: 'complete_the_world',
        rewardGold: 30000,
        rewardTickets: 8,
        getProgress: (stats) => serverProgress(stats, 'hunt_wins', 'hunt_5', 5),
    },
    {
        id: 'hunt_15',
        title: 'Gem Hoarder',
        description: 'Win 15 Gem Hunts.',
        icon: 'png_gem_hoarder',
        prerequisite: 'complete_the_world',
        rewardGold: 90000,
        rewardTickets: 15,
        getProgress: (stats) => serverProgress(stats, 'hunt_wins', 'hunt_15', 15),
    },
    {
        id: 'hunt_30',
        title: 'Gem Legend',
        description: 'Win 30 Gem Hunts.',
        icon: 'png_gem_legend',
        prerequisite: 'complete_the_world',
        rewardGold: 200000,
        rewardTickets: 30,
        getProgress: (stats) => serverProgress(stats, 'hunt_wins', 'hunt_30', 30),
    },

    // ─── Transcendent Level Quests (locked until World Domination claimed) ────

    {
        id: 'level_150',
        title: 'Ascended Mind',
        description: 'Reach Level 150.',
        icon: 'png_ascended_sigil',
        prerequisite: 'complete_the_world',
        rewardGold: 25000,
        rewardTickets: 15,
        rewardItem: { type: 'avatar', itemId: 'png_void_herald', label: 'Void Herald' },
        getProgress: (stats) => { const t = cfg(`quest.level_150.target`, 150); return [Math.min(stats.playerLevel ?? 1, t), t]; },
    },
    {
        id: 'level_200',
        title: 'Myth of the Atlas',
        description: 'Reach Level 200.',
        icon: 'png_atlas_rune',
        prerequisite: 'complete_the_world',
        rewardGold: 50000,
        rewardTickets: 20,
        rewardItem: { type: 'avatar', itemId: 'png_atlas_titan', label: 'Atlas Titan' },
        getProgress: (stats) => { const t = cfg(`quest.level_200.target`, 200); return [Math.min(stats.playerLevel ?? 1, t), t]; },
    },
    {
        id: 'level_250',
        title: 'Eternal Sovereign',
        description: 'Reach Level 250.',
        icon: 'png_eternal_seal',
        prerequisite: 'complete_the_world',
        rewardGold: 100000,
        rewardTickets: 25,
        rewardItem: { type: 'avatar', itemId: 'png_eternal_emperor', label: 'Eternal Emperor' },
        getProgress: (stats) => { const t = cfg(`quest.level_250.target`, 250); return [Math.min(stats.playerLevel ?? 1, t), t]; },
    },
    {
        id: 'level_300',
        title: 'Beyond the Veil',
        description: 'Reach Level 300.',
        icon: 'png_the_singularity',
        prerequisite: 'complete_the_world',
        rewardGold: 250000,
        rewardTickets: 30,
        rewardItem: { type: 'avatar', itemId: 'png_void_ascendant', label: 'Void Ascendant' },
        getProgress: (stats) => { const t = cfg(`quest.level_300.target`, 300); return [Math.min(stats.playerLevel ?? 1, t), t]; },
    },

    // ─── Levels 400+ (each unlocks after the previous level quest) ───────────

    {
        id: 'level_400',
        title: 'Realm Breaker',
        description: 'Reach Level 400.',
        icon: 'png_level_realm_breaker',
        prerequisite: 'level_300',
        rewardGold: 0,
        rewardGems: 1,
        rewardTickets: 40,
        getProgress: (stats) => { const t = cfg(`quest.level_400.target`, 400); return [Math.min(stats.playerLevel ?? 1, t), t]; },
    },
    {
        id: 'level_500',
        title: 'Titan of Knowledge',
        description: 'Reach Level 500.',
        icon: 'png_level_titan_of_knowledge',
        prerequisite: 'level_400',
        rewardGold: 0,
        rewardGems: 1,
        rewardTickets: 50,
        getProgress: (stats) => { const t = cfg(`quest.level_500.target`, 500); return [Math.min(stats.playerLevel ?? 1, t), t]; },
    },
    {
        id: 'level_600',
        title: 'The Last Horizon',
        description: 'Reach Level 600.',
        icon: 'png_level_last_horizon',
        prerequisite: 'level_500',
        rewardGold: 0,
        rewardGems: 1,
        rewardTickets: 60,
        getProgress: (stats) => { const t = cfg(`quest.level_600.target`, 600); return [Math.min(stats.playerLevel ?? 1, t), t]; },
    },
];

// Rewards (and numeric targets, above) come from game_config (dashboard); the literals are fallbacks.
// Descriptions that mention the default target follow the configured one.
for (const a of ACHIEVEMENTS_DATA) {
    const gold = a.rewardGold, tickets = a.rewardTickets, desc = a.description;
    Object.defineProperty(a, 'rewardGold', { get: () => cfg(`quest.${a.id}.gold`, gold), enumerable: true });
    if (a.rewardGems !== undefined) { const gems = a.rewardGems; Object.defineProperty(a, 'rewardGems', { get: () => cfg(`quest.${a.id}.gems`, gems), enumerable: true }); }
    if (tickets !== undefined) Object.defineProperty(a, 'rewardTickets', { get: () => cfg(`quest.${a.id}.tickets`, tickets), enumerable: true });
    const base = (desc.match(/[\d,]+/g) ?? []).map(n => Number(n.replace(/,/g, '')))[0];
    if (base !== undefined) {
        const key = `quest.${a.id}.target`;
        Object.defineProperty(a, 'description', { get: () => {
            const t = cfg(key, base);
            return t === base ? desc : desc.replace(base.toLocaleString('en-US'), t.toLocaleString('en-US')).replace(String(base), String(t));
        }, enumerable: true });
    }
}
