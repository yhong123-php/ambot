ALTER TABLE public.profiles
ADD COLUMN birthdate date DEFAULT NULL,
ADD COLUMN birthplace text DEFAULT NULL,
ADD COLUMN gender text DEFAULT NULL,
ADD COLUMN civil_status text DEFAULT NULL;