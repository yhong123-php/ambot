CREATE POLICY "Staff can update residents"
ON public.residents
FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'staff'::app_role))
WITH CHECK (has_role(auth.uid(), 'staff'::app_role));