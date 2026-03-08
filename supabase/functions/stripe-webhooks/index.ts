import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@17.7.0?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, stripe-signature, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY not set");

    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
    const stripe = new Stripe(stripeKey, { apiVersion: "2024-12-18.acacia" });

    let event: Stripe.Event;

    if (webhookSecret) {
      const signature = req.headers.get("stripe-signature");
      const body = await req.text();
      event = stripe.webhooks.constructEvent(body, signature!, webhookSecret);
    } else {
      const body = await req.json();
      event = body as Stripe.Event;
    }

    console.log(`Stripe event: ${event.type}`);

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const workspaceId = session.metadata?.workspace_id;
        if (workspaceId && session.subscription) {
          const sub = await stripe.subscriptions.retrieve(session.subscription as string);
          await supabaseAdmin.from("workspaces").update({
            plan: "premium",
            subscription_status: "active",
            stripe_customer_id: session.customer as string,
          }).eq("id", workspaceId);

          await supabaseAdmin.from("subscriptions").upsert({
            workspace_id: workspaceId,
            stripe_subscription_id: sub.id,
            stripe_customer_id: session.customer as string,
            status: sub.status,
            price_id: sub.items.data[0]?.price?.id || "",
            quantity_seats: sub.items.data[0]?.quantity || 1,
            current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
            current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
            cancel_at_period_end: sub.cancel_at_period_end,
          }, { onConflict: "stripe_subscription_id" });
        }
        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const workspaceId = sub.metadata?.workspace_id;
        if (workspaceId) {
          await supabaseAdmin.from("workspaces").update({
            subscription_status: sub.status,
            plan: ["active", "trialing"].includes(sub.status) ? "premium" : "free",
          }).eq("id", workspaceId);

          await supabaseAdmin.from("subscriptions").upsert({
            workspace_id: workspaceId,
            stripe_subscription_id: sub.id,
            stripe_customer_id: sub.customer as string,
            status: sub.status,
            price_id: sub.items.data[0]?.price?.id || "",
            quantity_seats: sub.items.data[0]?.quantity || 1,
            current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
            current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
            cancel_at_period_end: sub.cancel_at_period_end,
          }, { onConflict: "stripe_subscription_id" });
        }
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const workspaceId = sub.metadata?.workspace_id;
        if (workspaceId) {
          await supabaseAdmin.from("workspaces").update({
            subscription_status: "canceled",
            plan: "free",
          }).eq("id", workspaceId);

          await supabaseAdmin.from("subscriptions").update({
            status: "canceled",
          }).eq("stripe_subscription_id", sub.id);
        }
        break;
      }

      case "invoice.paid": {
        const invoice = event.data.object as Stripe.Invoice;
        const subId = invoice.subscription as string;
        if (subId) {
          const sub = await stripe.subscriptions.retrieve(subId);
          const workspaceId = sub.metadata?.workspace_id;
          if (workspaceId) {
            await supabaseAdmin.from("workspaces").update({
              subscription_status: "active",
              plan: "premium",
            }).eq("id", workspaceId);
          }
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const subId = invoice.subscription as string;
        if (subId) {
          const sub = await stripe.subscriptions.retrieve(subId);
          const workspaceId = sub.metadata?.workspace_id;
          if (workspaceId) {
            await supabaseAdmin.from("workspaces").update({
              subscription_status: "past_due",
            }).eq("id", workspaceId);
          }
        }
        break;
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Webhook error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
