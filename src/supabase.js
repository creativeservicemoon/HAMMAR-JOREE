import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ryufnrpxxzbvqwllbrsh.supabase.co';

const supabasePublishableKey = 'https://ryufnrpxxzbvqwllbrsh.supabase.co';

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
);
