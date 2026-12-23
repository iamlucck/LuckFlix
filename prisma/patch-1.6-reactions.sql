BEGIN;
ALTER TABLE public.lfpostlike ADD COLUMN IF NOT EXISTS reaction text NOT NULL DEFAULT 'like';
ALTER TABLE public.lfcommentlike ADD COLUMN IF NOT EXISTS reaction text NOT NULL DEFAULT 'like';
ALTER TABLE public.lfpostlike DROP CONSTRAINT IF EXISTS lfpostlike_reaction_check;
ALTER TABLE public.lfpostlike ADD CONSTRAINT lfpostlike_reaction_check CHECK (reaction IN ('like','love','haha','wow'));
ALTER TABLE public.lfcommentlike DROP CONSTRAINT IF EXISTS lfcommentlike_reaction_check;
ALTER TABLE public.lfcommentlike ADD CONSTRAINT lfcommentlike_reaction_check CHECK (reaction IN ('like','love','haha','wow'));
COMMIT;
