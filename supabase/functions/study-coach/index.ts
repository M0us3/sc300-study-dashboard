import { createClient } from 'npm:@supabase/supabase-js@2.120.0'
import { coachHandler } from './handler.js'

Deno.serve(coachHandler({
  env: name => Deno.env.get(name),
  async authenticate(url, key, token) {
    const { data, error } = await createClient(url, key, { auth: { persistSession: false } }).auth.getUser(token)
    return error ? undefined : data.user?.id
  },
  async reserve(url, key, args) {
    const { data, error } = await createClient(url, key, { auth: { persistSession: false } })
      .rpc('reserve_study_coach', args)
    return error ? undefined : data
  },
  request: fetch,
}))
