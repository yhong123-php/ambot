
-- Maintenance tasks table
CREATE TABLE public.maintenance_tasks (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'Infrastructure',
  location text,
  priority text NOT NULL DEFAULT 'Normal',
  status text NOT NULL DEFAULT 'Reported',
  assigned_to uuid,
  reported_by uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.maintenance_tasks ENABLE ROW LEVEL SECURITY;

-- Everyone authenticated can read maintenance tasks
CREATE POLICY "Authenticated users can read maintenance tasks"
ON public.maintenance_tasks FOR SELECT TO authenticated
USING (true);

-- Residents can report maintenance issues
CREATE POLICY "Users can create maintenance reports"
ON public.maintenance_tasks FOR INSERT TO authenticated
WITH CHECK (reported_by = auth.uid());

-- Admin/staff can manage all maintenance tasks
CREATE POLICY "Admins can manage all maintenance tasks"
ON public.maintenance_tasks FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Staff can update maintenance tasks"
ON public.maintenance_tasks FOR UPDATE TO authenticated
USING (has_role(auth.uid(), 'staff'::app_role));

-- Feedback table for service requests
CREATE TABLE public.service_request_feedback (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id uuid NOT NULL,
  user_id uuid NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(request_id, user_id)
);

ALTER TABLE public.service_request_feedback ENABLE ROW LEVEL SECURITY;

-- Users can read their own feedback
CREATE POLICY "Users can read own feedback"
ON public.service_request_feedback FOR SELECT TO authenticated
USING (user_id = auth.uid());

-- Users can insert feedback for their own requests
CREATE POLICY "Users can create feedback"
ON public.service_request_feedback FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

-- Admin/staff can read all feedback
CREATE POLICY "Admins can read all feedback"
ON public.service_request_feedback FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'staff'::app_role));

-- Enable realtime for maintenance
ALTER PUBLICATION supabase_realtime ADD TABLE public.maintenance_tasks;
