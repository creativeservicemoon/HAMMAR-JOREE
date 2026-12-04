import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ryufnrpxxzbvqwllbrsh.supabase.co';

const supabasePublishableKey =
  'sb_publishable_OiLBTOCqLFg9PCwzMG-m6g_HrnZwWct';

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
);
