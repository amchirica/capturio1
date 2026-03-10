
-- Add category and channel columns to templates
ALTER TABLE public.templates ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'general';
ALTER TABLE public.templates ADD COLUMN IF NOT EXISTS channel text NOT NULL DEFAULT 'whatsapp';
ALTER TABLE public.templates ADD COLUMN IF NOT EXISTS is_default boolean NOT NULL DEFAULT false;

-- Create activities table for activity log
CREATE TABLE public.activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  entity_type text NOT NULL DEFAULT 'lead',
  entity_id uuid NOT NULL,
  action_type text NOT NULL DEFAULT 'message_copied',
  template_name text,
  template_id uuid,
  user_id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on activities
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

-- RLS policy for activities
CREATE POLICY "Members CRUD activities"
  ON public.activities
  FOR ALL
  TO public
  USING (is_workspace_member(workspace_id))
  WITH CHECK (is_workspace_member(workspace_id));

-- Create index for fast lookups
CREATE INDEX idx_activities_entity ON public.activities(entity_type, entity_id);
CREATE INDEX idx_activities_workspace ON public.activities(workspace_id);
