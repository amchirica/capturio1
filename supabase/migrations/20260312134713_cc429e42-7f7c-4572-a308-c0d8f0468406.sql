-- Remove hardcoded "Studio" suffix from new workspace names
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  new_workspace_id uuid;
BEGIN
  INSERT INTO public.profiles (user_id, name, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', ''), NEW.email);
  
  INSERT INTO public.workspaces (owner_id, name, plan, subscription_status, trial_start, trial_end)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'Studioul meu'),
    'premium',
    'trialing',
    now(),
    now() + interval '7 days'
  )
  RETURNING id INTO new_workspace_id;
  
  INSERT INTO public.workspace_members (workspace_id, user_id, role)
  VALUES (new_workspace_id, NEW.id, 'owner');
  
  RETURN NEW;
END;
$function$;

-- Fix existing workspaces that have " Studio" suffix
UPDATE public.workspaces SET name = RTRIM(name, ' Studio') WHERE name LIKE '% Studio';