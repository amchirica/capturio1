import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@17.7.0?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Price IDs
const PRICES = {
  monthlyStandard: "price_1T8bSRA3ZErslkugKR0tJUVy",
  yearlyStandard: "price_1T8bT9A3ZErslkugxyp2p0Fo",
  monthlyPromo2026: "price_1T8bTZA3ZErslkugfR1OLx1m",
  yearlyPromo2026: "price_1T8bUmA3ZErslkugcHPcH1o5",
};

function getActivePriceId(interval: "month" | "year"): string {
  const now = new Date();
  const isPromo = now.getFullYear() === 2026;
  if (interval === "year") {
    return isPromo ? PRICES.yearlyPromo2026 : PRICES.yearlyStandard;
  }
  return isPromo ? PRICES.monthlyPromo2026 : PRICES.monthlyStandard;
}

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
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: membership } = await supabaseAdmin
      .from("workspace_members")
      .select("workspace_id, workspaces(*)")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();

    if (!membership) {
      return new Response(JSON.stringify({ error: "No workspace found" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const workspace = (membership as any).workspaces;
    const workspaceId = membership.workspace_id;

    const stripe = new Stripe(stripeKey, { apiVersion: "2024-12-18.acacia" });

    let customerId = workspace.stripe_customer_id;
    if (!customerId) {
      const { data: profile } = await supabaseAdmin
        .from("profiles")
        .select("email, name")
        .eq("user_id", user.id)
        .maybeSingle();

      const customer = await stripe.customers.create({
        email: profile?.email || user.email || "",
        name: profile?.name || "",
        metadata: { workspace_id: workspaceId, user_id: user.id },
      });
      customerId = customer.id;

      await supabaseAdmin
        .from("workspaces")
        .update({ stripe_customer_id: customerId })
        .eq("id", workspaceId);
    }

    const body = await req.json();
    const returnUrl = body.return_url || req.headers.get("origin") + "/settings/billing";
    const interval: "month" | "year" = body.interval === "year" ? "year" : "month";

    const { count: seatCount } = await supabaseAdmin
      .from("workspace_members")
      .select("*", { count: "exact", head: true })
      .eq("workspace_id", workspaceId);

    const priceId = getActivePriceId(interval);

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      line_items: [
        {
          price: priceId,
          quantity: seatCount || 1,
        },
      ],
      success_url: `${returnUrl}?checkout=success`,
      cancel_url: `${returnUrl}?checkout=cancel`,
      metadata: { workspace_id: workspaceId, interval },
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
