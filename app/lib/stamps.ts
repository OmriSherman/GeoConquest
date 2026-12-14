import { supabase } from './supabase';

// Passport stamps. Server-rolled (roll_stamp RPC); both calls tolerate the migration not being run yet.

export async function fetchMyStamps(): Promise<Set<string>> {
  try {
    const { data, error } = await supabase.from('user_stamps').select('cca2');
    if (error || !data) return new Set();
    return new Set(data.map((r: { cca2: string }) => r.cca2));
  } catch {
    return new Set();
  }
}

/** Mid-quiz: roll one stamp for a correct answer about `cca2`. True when the stamp dropped (server decides, rate limited). */
export async function rollStamp(cca2: string): Promise<boolean> {
  try {
    const { data, error } = await supabase.rpc('roll_stamp', { p_cca2: cca2 });
    return !error && data === true;
  } catch {
    return false;
  }
}
