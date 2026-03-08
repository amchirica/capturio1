import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from './useWorkspace';

export type AccessLevel = 'premium' | 'free' | 'paywall';

interface SubscriptionState {
  plan: string;
  subscriptionStatus: string;
  trialEnd: string | null;
  trialDaysLeft: number;
  isTrialing: boolean;
  isPremium: boolean;
  accessLevel: AccessLevel;
  loading: boolean;
  stripeCustomerId: string | null;
  refetch: () => void;
}

export function useSubscription(): SubscriptionState {
  const { workspaceId, workspace, loading: wsLoading } = useWorkspace();
  const [state, setState] = useState<Omit<SubscriptionState, 'refetch'>>({
    plan: 'free',
    subscriptionStatus: 'trialing',
    trialEnd: null,
    trialDaysLeft: 0,
    isTrialing: false,
    isPremium: false,
    accessLevel: 'paywall',
    loading: true,
    stripeCustomerId: null,
  });

  const compute = (ws: any) => {
    if (!ws) {
      setState(s => ({ ...s, loading: false }));
      return;
    }

    const now = new Date();
    const trialEnd = ws.trial_end ? new Date(ws.trial_end) : null;
    const trialDaysLeft = trialEnd ? Math.max(0, Math.ceil((trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))) : 0;
    const isTrialValid = trialEnd ? trialEnd > now : false;
    const status = ws.subscription_status || 'trialing';
    const isActive = status === 'active';
    const isTrialing = status === 'trialing' && isTrialValid;
    const isPremium = isActive || isTrialing;

    let accessLevel: AccessLevel = 'paywall';
    if (isPremium) accessLevel = 'premium';
    else if (!isActive && !isTrialValid) accessLevel = 'paywall';

    setState({
      plan: ws.plan || 'free',
      subscriptionStatus: status,
      trialEnd: ws.trial_end,
      trialDaysLeft,
      isTrialing,
      isPremium,
      accessLevel,
      loading: false,
      stripeCustomerId: ws.stripe_customer_id,
    });
  };

  const refetch = async () => {
    if (!workspaceId) return;
    const { data } = await supabase
      .from('workspaces')
      .select('plan, subscription_status, trial_start, trial_end, stripe_customer_id')
      .eq('id', workspaceId)
      .maybeSingle();
    if (data) compute(data);
  };

  useEffect(() => {
    if (wsLoading) return;
    if (workspace) {
      compute(workspace);
    } else {
      setState(s => ({ ...s, loading: false }));
    }
  }, [workspace, wsLoading]);

  return { ...state, refetch };
}
