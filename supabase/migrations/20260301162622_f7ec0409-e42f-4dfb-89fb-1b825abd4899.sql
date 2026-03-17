
-- Allow staff to update announcements
CREATE POLICY "Staff can update announcements"
ON public.announcements
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'staff'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'staff'::app_role));
