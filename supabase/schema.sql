-- ==============================================================================
-- Campus Jobs: Complete Supabase PostgreSQL Database Schema
-- Run this in the Supabase SQL Editor
-- ==============================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Custom ENUM Types
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('student', 'employer');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE job_status AS ENUM ('open', 'closed');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE app_status AS ENUM ('applied', 'shortlisted', 'confirmed', 'rejected');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE ts_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- 4. Create Tables

-- PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'student',
    full_name TEXT NOT NULL,
    student_id TEXT,
    department TEXT,
    skills TEXT[] DEFAULT '{}'::TEXT[],
    availability TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- JOBS
CREATE TABLE IF NOT EXISTS public.jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    department TEXT NOT NULL,
    description TEXT NOT NULL,
    hourly_pay NUMERIC(8, 2) NOT NULL CHECK (hourly_pay >= 0),
    hours_per_week INT NOT NULL CHECK (hours_per_week > 0 AND hours_per_week <= 40),
    days_per_week TEXT DEFAULT '3 days / week',
    working_days TEXT[] DEFAULT '{}'::TEXT[],
    openings INT NOT NULL DEFAULT 1 CHECK (openings >= 1),
    deadline DATE NOT NULL,
    skills TEXT[] DEFAULT '{}'::TEXT[],
    shift_timings TEXT,
    status job_status NOT NULL DEFAULT 'open',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- APPLICATIONS
CREATE TABLE IF NOT EXISTS public.applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    cover_note TEXT,
    phone TEXT,
    contact_email TEXT,
    resume_url TEXT,
    resume_name TEXT,
    status app_status NOT NULL DEFAULT 'applied',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    CONSTRAINT unique_job_student UNIQUE (job_id, student_id)
);

-- Ensure columns exist if table was already created
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS days_per_week TEXT;
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS working_days TEXT[] DEFAULT '{}'::TEXT[];
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS contact_email TEXT;
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS resume_url TEXT;
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS resume_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone TEXT;

-- TIMESHEETS
CREATE TABLE IF NOT EXISTS public.timesheets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    work_date DATE NOT NULL,
    start_time TEXT,
    end_time TEXT,
    hours NUMERIC(5, 2) NOT NULL CHECK (hours > 0 AND hours <= 24),
    task TEXT NOT NULL,
    status ts_status NOT NULL DEFAULT 'pending',
    supervisor_comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Ensure columns exist if tables were already created
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS shift_timings TEXT;
ALTER TABLE public.timesheets ADD COLUMN IF NOT EXISTS start_time TEXT;
ALTER TABLE public.timesheets ADD COLUMN IF NOT EXISTS end_time TEXT;

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    read BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timesheets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies

-- PROFILES Policies
DROP POLICY IF EXISTS "Profiles are readable by everyone authenticated" ON public.profiles;
CREATE POLICY "Profiles are readable by everyone authenticated"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- JOBS Policies
DROP POLICY IF EXISTS "Anyone logged in can read open jobs or their own created jobs" ON public.jobs;
CREATE POLICY "Anyone logged in can read open jobs or their own created jobs"
ON public.jobs FOR SELECT
TO authenticated
USING (status = 'open' OR employer_id = auth.uid());

DROP POLICY IF EXISTS "Employers can insert their own jobs" ON public.jobs;
CREATE POLICY "Employers can insert their own jobs"
ON public.jobs FOR INSERT
TO authenticated
WITH CHECK (
    employer_id = auth.uid() AND
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'employer'
    )
);

DROP POLICY IF EXISTS "Employers can update their own jobs" ON public.jobs;
CREATE POLICY "Employers can update their own jobs"
ON public.jobs FOR UPDATE
TO authenticated
USING (employer_id = auth.uid())
WITH CHECK (employer_id = auth.uid());

DROP POLICY IF EXISTS "Employers can delete their own jobs" ON public.jobs;
CREATE POLICY "Employers can delete their own jobs"
ON public.jobs FOR DELETE
TO authenticated
USING (employer_id = auth.uid());

-- APPLICATIONS Policies
DROP POLICY IF EXISTS "Students can insert their own application" ON public.applications;
CREATE POLICY "Students can insert their own application"
ON public.applications FOR INSERT
TO authenticated
WITH CHECK (
    student_id = auth.uid() AND
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'student'
    )
);

DROP POLICY IF EXISTS "Students can view their own applications" ON public.applications;
CREATE POLICY "Students can view their own applications"
ON public.applications FOR SELECT
TO authenticated
USING (
    student_id = auth.uid()
    OR
    EXISTS (
        SELECT 1 FROM public.jobs
        WHERE jobs.id = applications.job_id AND jobs.employer_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Employers can update applications for their jobs" ON public.applications;
CREATE POLICY "Employers can update applications for their jobs"
ON public.applications FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.jobs
        WHERE jobs.id = applications.job_id AND jobs.employer_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.jobs
        WHERE jobs.id = applications.job_id AND jobs.employer_id = auth.uid()
    )
);

-- TIMESHEETS Policies
DROP POLICY IF EXISTS "Students can insert timesheet for confirmed applications" ON public.timesheets;
CREATE POLICY "Students can insert timesheet for confirmed applications"
ON public.timesheets FOR INSERT
TO authenticated
WITH CHECK (
    student_id = auth.uid() AND
    EXISTS (
        SELECT 1 FROM public.applications
        WHERE applications.id = timesheets.application_id
          AND applications.student_id = auth.uid()
          AND applications.status = 'confirmed'
    )
);

DROP POLICY IF EXISTS "Students view their timesheets and Employers view timesheets for their jobs" ON public.timesheets;
CREATE POLICY "Students view their timesheets and Employers view timesheets for their jobs"
ON public.timesheets FOR SELECT
TO authenticated
USING (
    student_id = auth.uid()
    OR
    EXISTS (
        SELECT 1 FROM public.applications
        JOIN public.jobs ON jobs.id = applications.job_id
        WHERE applications.id = timesheets.application_id
          AND jobs.employer_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Students can update their own pending timesheets" ON public.timesheets;
CREATE POLICY "Students can update their own pending timesheets"
ON public.timesheets FOR UPDATE
TO authenticated
USING (
    student_id = auth.uid() AND status = 'pending'
)
WITH CHECK (
    student_id = auth.uid() AND status = 'pending'
);

DROP POLICY IF EXISTS "Employers can update timesheet status and comment" ON public.timesheets;
CREATE POLICY "Employers can update timesheet status and comment"
ON public.timesheets FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.applications
        JOIN public.jobs ON jobs.id = applications.job_id
        WHERE applications.id = timesheets.application_id
          AND jobs.employer_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.applications
        JOIN public.jobs ON jobs.id = applications.job_id
        WHERE applications.id = timesheets.application_id
          AND jobs.employer_id = auth.uid()
    )
);

-- NOTIFICATIONS Policies
DROP POLICY IF EXISTS "Users can read own notifications" ON public.notifications;
CREATE POLICY "Users can read own notifications"
ON public.notifications FOR SELECT
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications;
CREATE POLICY "Users can update own notifications"
ON public.notifications FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "System can insert notifications" ON public.notifications;
CREATE POLICY "System can insert notifications"
ON public.notifications FOR INSERT
TO authenticated
WITH CHECK (true);

-- 7. Trigger: Auto-create Profile on Auth Signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_role public.user_role := 'student';
    v_full_name TEXT := 'Campus User';
    v_department TEXT := NULL;
    v_student_id TEXT := NULL;
    v_phone TEXT := NULL;
BEGIN
    BEGIN
        IF NEW.raw_user_meta_data IS NOT NULL THEN
            IF NEW.raw_user_meta_data->>'role' = 'employer' THEN
                v_role := 'employer';
            END IF;

            IF NEW.raw_user_meta_data->>'full_name' IS NOT NULL AND NEW.raw_user_meta_data->>'full_name' <> '' THEN
                v_full_name := NEW.raw_user_meta_data->>'full_name';
            ELSIF NEW.email IS NOT NULL THEN
                v_full_name := split_part(NEW.email, '@', 1);
            END IF;

            v_department := NEW.raw_user_meta_data->>'department';
            v_student_id := NEW.raw_user_meta_data->>'student_id';
            v_phone := NEW.raw_user_meta_data->>'phone';
        ELSE
            IF NEW.email IS NOT NULL THEN
                v_full_name := split_part(NEW.email, '@', 1);
            END IF;
        END IF;

        INSERT INTO public.profiles (id, role, full_name, department, student_id, phone)
        VALUES (NEW.id, v_role, v_full_name, v_department, v_student_id, v_phone)
        ON CONFLICT (id) DO UPDATE
        SET full_name = EXCLUDED.full_name,
            role = EXCLUDED.role,
            department = COALESCE(EXCLUDED.department, profiles.department),
            student_id = COALESCE(EXCLUDED.student_id, profiles.student_id),
            phone = COALESCE(EXCLUDED.phone, profiles.phone);
    EXCEPTION WHEN OTHERS THEN
        RAISE WARNING 'handle_new_user trigger error: %', SQLERRM;
    END;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 8. Trigger: Prevent confirmed applications from exceeding job openings
CREATE OR REPLACE FUNCTION public.check_job_openings_limit()
RETURNS TRIGGER AS $$
DECLARE
    v_openings INT;
    v_confirmed_count INT;
    v_job_title TEXT;
BEGIN
    -- Only check when status changes to 'confirmed'
    IF NEW.status = 'confirmed' AND (OLD IS NULL OR OLD.status <> 'confirmed') THEN
        SELECT openings, title INTO v_openings, v_job_title
        FROM public.jobs
        WHERE id = NEW.job_id;

        SELECT COUNT(*) INTO v_confirmed_count
        FROM public.applications
        WHERE job_id = NEW.job_id
          AND status = 'confirmed'
          AND id <> NEW.id;

        IF v_confirmed_count >= v_openings THEN
            RAISE EXCEPTION 'Cannot confirm candidate: Position "%" has reached its maximum opening limit of %', v_job_title, v_openings;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_check_job_openings_limit ON public.applications;
CREATE TRIGGER trg_check_job_openings_limit
    BEFORE INSERT OR UPDATE OF status ON public.applications
    FOR EACH ROW EXECUTE FUNCTION public.check_job_openings_limit();

-- 8b. Trigger: Prevent re-applying to a job if previous application was rejected or exists
CREATE OR REPLACE FUNCTION public.check_reapply_restriction()
RETURNS TRIGGER AS $$
DECLARE
    v_prev_status app_status;
BEGIN
    SELECT status INTO v_prev_status
    FROM public.applications
    WHERE job_id = NEW.job_id AND student_id = NEW.student_id;

    IF v_prev_status = 'rejected' THEN
        RAISE EXCEPTION 'You cannot reapply for this job: your previous application was rejected or your employment was concluded.';
    ELSIF v_prev_status IS NOT NULL THEN
        RAISE EXCEPTION 'You have already applied for this position.';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_check_reapply_restriction ON public.applications;
CREATE TRIGGER trg_check_reapply_restriction
    BEFORE INSERT ON public.applications
    FOR EACH ROW EXECUTE FUNCTION public.check_reapply_restriction();

-- 9. Trigger: Notification on Application Status Change
CREATE OR REPLACE FUNCTION public.notify_application_status_change()
RETURNS TRIGGER AS $$
DECLARE
    v_job_title TEXT;
    v_student_name TEXT;
    v_employer_id UUID;
    v_msg TEXT;
BEGIN
    SELECT title, employer_id INTO v_job_title, v_employer_id
    FROM public.jobs
    WHERE id = NEW.job_id;

    -- When student applies, notify employer
    IF TG_OP = 'INSERT' THEN
        SELECT full_name INTO v_student_name FROM public.profiles WHERE id = NEW.student_id;
        INSERT INTO public.notifications (user_id, message)
        VALUES (
            v_employer_id,
            COALESCE(v_student_name, 'A student') || ' applied for "' || v_job_title || '".'
        );
    END IF;

    -- When status changes, notify student
    IF TG_OP = 'UPDATE' AND OLD.status <> NEW.status THEN
        IF NEW.status = 'shortlisted' THEN
            v_msg := 'Great news! You have been shortlisted for "' || v_job_title || '".';
        ELSIF NEW.status = 'confirmed' THEN
            v_msg := 'Congratulations! You have been officially confirmed for "' || v_job_title || '". You can now log your work hours in Timesheets.';
        ELSIF NEW.status = 'rejected' THEN
            v_msg := 'Update: Your application for "' || v_job_title || '" was not selected at this time.';
        ELSE
            v_msg := 'Your application for "' || v_job_title || '" status changed to ' || NEW.status || '.';
        END IF;

        INSERT INTO public.notifications (user_id, message)
        VALUES (NEW.student_id, v_msg);
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_application_status_notification ON public.applications;
CREATE TRIGGER trg_application_status_notification
    AFTER INSERT OR UPDATE OF status ON public.applications
    FOR EACH ROW EXECUTE FUNCTION public.notify_application_status_change();

-- 10. Trigger: Notification on Timesheet Status Change
CREATE OR REPLACE FUNCTION public.notify_timesheet_status_change()
RETURNS TRIGGER AS $$
DECLARE
    v_job_title TEXT;
    v_student_name TEXT;
    v_employer_id UUID;
    v_msg TEXT;
BEGIN
    SELECT j.title, j.employer_id INTO v_job_title, v_employer_id
    FROM public.applications a
    JOIN public.jobs j ON j.id = a.job_id
    WHERE a.id = NEW.application_id;

    -- When student logs hours, notify employer
    IF TG_OP = 'INSERT' THEN
        SELECT full_name INTO v_student_name FROM public.profiles WHERE id = NEW.student_id;
        INSERT INTO public.notifications (user_id, message)
        VALUES (
            v_employer_id,
            COALESCE(v_student_name, 'A student') || ' submitted a timesheet (' || NEW.hours || ' hrs) for "' || v_job_title || '".'
        );
    END IF;

    -- When employer approves or rejects, notify student
    IF TG_OP = 'UPDATE' AND OLD.status <> NEW.status THEN
        IF NEW.status = 'approved' THEN
            v_msg := 'Your timesheet of ' || NEW.hours || ' hrs for "' || v_job_title || '" has been approved.';
        ELSIF NEW.status = 'rejected' THEN
            v_msg := 'Your timesheet of ' || NEW.hours || ' hrs for "' || v_job_title || '" was rejected.';
            IF NEW.supervisor_comment IS NOT NULL AND NEW.supervisor_comment <> '' THEN
                v_msg := v_msg || ' Comment: ' || NEW.supervisor_comment;
            END IF;
        ELSE
            v_msg := 'Your timesheet for "' || v_job_title || '" status updated to ' || NEW.status || '.';
        END IF;

        INSERT INTO public.notifications (user_id, message)
        VALUES (NEW.student_id, v_msg);
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_timesheet_status_notification ON public.timesheets;
CREATE TRIGGER trg_timesheet_status_notification
    AFTER INSERT OR UPDATE OF status ON public.timesheets
    FOR EACH ROW EXECUTE FUNCTION public.notify_timesheet_status_change();

-- 11. SQL Function: Monthly Earnings Summary
CREATE OR REPLACE FUNCTION public.monthly_earnings(p_student_id UUID, p_month DATE)
RETURNS TABLE (
    job_id UUID,
    job_title TEXT,
    department TEXT,
    approved_hours NUMERIC,
    hourly_pay NUMERIC,
    total NUMERIC
)
LANGUAGE sql
SECURITY DEFINER
AS $$
    SELECT
        j.id AS job_id,
        j.title AS job_title,
        j.department AS department,
        COALESCE(SUM(t.hours), 0)::NUMERIC AS approved_hours,
        j.hourly_pay::NUMERIC AS hourly_pay,
        (COALESCE(SUM(t.hours), 0) * j.hourly_pay)::NUMERIC AS total
    FROM public.timesheets t
    JOIN public.applications a ON a.id = t.application_id
    JOIN public.jobs j ON j.id = a.job_id
    WHERE t.student_id = p_student_id
      AND t.status = 'approved'
      AND date_trunc('month', t.work_date) = date_trunc('month', p_month)
    GROUP BY j.id, j.title, j.department, j.hourly_pay
    ORDER BY total DESC;
$$;

-- Enable Realtime publication for tables
DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
EXCEPTION
    WHEN duplicate_object THEN NULL;
    WHEN undefined_object THEN NULL;
END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.timesheets;
EXCEPTION
    WHEN duplicate_object THEN NULL;
    WHEN undefined_object THEN NULL;
END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.applications;
EXCEPTION
    WHEN duplicate_object THEN NULL;
    WHEN undefined_object THEN NULL;
END $$;

-- 12. Standard schema grants for Supabase roles
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
