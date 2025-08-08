-- First disable RLS
ALTER TABLE public.on_page_audit_results DISABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own audit results" ON public.on_page_audit_results;
DROP POLICY IF EXISTS "Users can create their own audit results" ON public.on_page_audit_results;
DROP POLICY IF EXISTS "Users can update their own audit results" ON public.on_page_audit_results;
DROP POLICY IF EXISTS "Users can delete their own audit results" ON public.on_page_audit_results;
DROP POLICY IF EXISTS "Service role full access" ON public.on_page_audit_results;

-- Enable RLS but not for service_role
ALTER TABLE public.on_page_audit_results FORCE ROW LEVEL SECURITY;
ALTER TABLE public.on_page_audit_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.on_page_audit_results NO FORCE ROW LEVEL SECURITY;

-- Create policies for authenticated users
CREATE POLICY "Users can view their own audit results"
    ON public.on_page_audit_results
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own audit results"
    ON public.on_page_audit_results
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own audit results"
    ON public.on_page_audit_results
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own audit results"
    ON public.on_page_audit_results
    FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

-- Grant all permissions to service role
