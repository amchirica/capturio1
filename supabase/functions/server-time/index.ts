const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const now = new Date();
  return new Response(
    JSON.stringify({
      timestamp: now.toISOString(),
      year: now.getFullYear(),
      isPromo2026: now.getFullYear() === 2026,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
});
