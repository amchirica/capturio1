import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export function useWorkspace() {
  const { user } = useAuth();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [workspace, setWorkspace] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setWorkspaceId(null); setWorkspace(null); setLoading(false); return; }

    const fetchWorkspace = async () => {
      const { data } = await supabase
        .from('workspace_members')
        .select('workspace_id, workspaces(id, name, email, phone, city, currency, logo_url, owner_id, plan, subscription_status, stripe_customer_id, trial_start, trial_end)')
        .eq('user_id', user.id)
        .limit(1)
        .maybeSingle();

      if (data) {
        setWorkspaceId(data.workspace_id);
        setWorkspace((data as any).workspaces);
      }
      setLoading(false);
    };
    fetchWorkspace();
  }, [user]);

  return { workspaceId, workspace, loading };
}
