
-- Add resident ID number (auto-incrementing display ID)
ALTER TABLE public.residents ADD COLUMN resident_id_number SERIAL;

-- Add purok/street column
ALTER TABLE public.residents ADD COLUMN purok TEXT;
