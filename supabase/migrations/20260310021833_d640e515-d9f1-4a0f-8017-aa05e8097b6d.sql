CREATE POLICY "Staff and admins can delete residents"
ON public.residents
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'staff'::app_role));