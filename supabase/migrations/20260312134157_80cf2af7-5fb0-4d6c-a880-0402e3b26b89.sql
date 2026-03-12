-- Enforce lead limit for non-active subscriptions directly in database
-- This guarantees the rule cannot be bypassed from client-side race conditions.

CREATE OR REPLACE FUNCTION public.enforce_free_lead_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_subscription_status text;
  v_total_leads integer;
BEGIN
  -- Serialize concurrent inserts per workspace to avoid race conditions.
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.workspace_id::text, 0));

  SELECT subscription_status
  INTO v_subscription_status
  FROM public.workspaces
  WHERE id = NEW.workspace_id;

  -- Unlimited leads only for active paid subscriptions.
  IF COALESCE(v_subscription_status, '') <> 'active' THEN
    SELECT COUNT(*)
    INTO v_total_leads
    FROM public.leads
    WHERE workspace_id = NEW.workspace_id;

    IF v_total_leads >= 5 THEN
      RAISE EXCEPTION 'Free plan limit reached: maximum 5 leads. Upgrade to Premium for unlimited leads.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_free_lead_limit ON public.leads;

CREATE TRIGGER trg_enforce_free_lead_limit
BEFORE INSERT ON public.leads
FOR EACH ROW
EXECUTE FUNCTION public.enforce_free_lead_limit();