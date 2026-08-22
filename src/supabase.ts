import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://bqoizuhufucjttctnpvf.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJxb2l6dWh1ZnVjanR0Y3RucHZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODczNzY2NTUsImV4cCI6MjEwMjk1MjY1NX0._zVAdaWk11VX3d2Ic3apvLzRzjmzeoazxvUJZXtdv1s';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
