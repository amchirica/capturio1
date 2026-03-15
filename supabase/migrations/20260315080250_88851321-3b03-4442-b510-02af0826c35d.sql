-- Set Andrei Chirica's workspace to permanent active premium (super admin - no payment required)
UPDATE public.workspaces
SET subscription_status = 'active',
    plan = 'premium',
    trial_end = NULL
WHERE id = '242ac25d-360e-4ddb-8822-525a711961af';