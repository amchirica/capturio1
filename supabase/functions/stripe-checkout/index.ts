import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@17.7.0?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY not set");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: corsHeaders,
      });
    }

    const supabaseClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabaseClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: corsHeaders,
      });
    }
    const userId = claimsData.claims.sub;

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // Get workspace
    const { data: membership } = await supabaseAdmin
      .from("workspace_members")
      .select("workspace_id, workspaces(*)")
      .eq("user_id", userId)
      .limit(1)
      .maybeSingle();

    if (!membership) {
      return new Response(JSON.stringify({ error: "No workspace found" }), {
        status: 400,
        headers: corsHeaders,
      });
    }

    const workspace = (membership as any).workspaces;
    const workspaceId = membership.workspace_id;

    const stripe = new Stripe(stripeKey, { apiVersion: "2024-12-18.acacia" });

    // Get or create Stripe customer
    let customerId = workspace.stripe_customer_id;
    if (!customerId) {
      const { data: profile } = await supabaseAdmin
        .from("profiles")
        .select("email, name")
        .eq("user_id", userId)
        .maybeSingle();

      const customer = await stripe.customers.create({
        email: profile?.email || "",
        name: profile?.name || "",
        metadata: { workspace_id: workspaceId, user_id: userId },
      });
      customerId = customer.id;

      await supabaseAdmin
        .from("workspaces")
        .update({ stripe_customer_id: customerId })
        .eq("id", workspaceId);
    }

    const body = await req.json();
    const returnUrl = body.return_url || "https://capturio1.lovable.app/settings/billing";

    // Count seats (workspace members)
    const { count: seatCount } = await supabaseAdmin
      .from("workspace_members")
      .select("*", { count: "exact", head: true })
      .eq("workspace_id", workspaceId);

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: "Kapturio Copilot Premium",
              description: "Acces complet la toate funcțiile",
            },
            unit_amount: 700,
            recurring: { interval: "month" },
          },
          quantity: seatCount || 1,
        },
      ],
      success_url: `${returnUrl}?checkout=success`,
      cancel_url: `${returnUrl}?checkout=cancel`,
      metadata: { workspace_id: workspaceId },
      subscription_data: {
        metadata: { workspace_id: workspaceId },
      },
    });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Checkout error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
