// Type-check shim so `npm run typecheck` covers the Edge Functions without Deno installed.
// At deploy time Deno resolves these `npm:` specifiers itself; this file is never deployed.
declare module 'npm:@anthropic-ai/sdk' {
  export { default } from '@anthropic-ai/sdk'
}
declare module 'npm:@supabase/supabase-js@2' {
  export * from '@supabase/supabase-js'
}
declare const Deno: {
  env: { get(key: string): string | undefined }
  serve(handler: (request: Request) => Response | Promise<Response>): void
}
