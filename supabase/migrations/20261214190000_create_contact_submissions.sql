-- =========================================================
-- BHF COLLECTION
-- Initial contact submissions table
-- =========================================================

CREATE TABLE public.contact_submissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    name text NOT NULL,
    email text NOT NULL,
    subject text,
    message text NOT NULL,

    created_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT contact_submissions_name_length_check
        CHECK (char_length(btrim(name)) BETWEEN 2 AND 100),

    CONSTRAINT contact_submissions_email_length_check
        CHECK (char_length(email) BETWEEN 3 AND 254),

    CONSTRAINT contact_submissions_subject_length_check
        CHECK (
            subject IS NULL
            OR char_length(btrim(subject)) BETWEEN 1 AND 120
        ),

    CONSTRAINT contact_submissions_message_length_check
        CHECK (char_length(btrim(message)) BETWEEN 10 AND 5000)
);

ALTER TABLE public.contact_submissions
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.contact_submissions
FROM anon, authenticated;

GRANT INSERT ON TABLE public.contact_submissions
TO anon, authenticated;

CREATE POLICY "Anyone can submit contact enquiries"
ON public.contact_submissions
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

COMMENT ON TABLE public.contact_submissions
IS 'Customer contact enquiries submitted to BHF Collection.';

COMMENT ON COLUMN public.contact_submissions.created_at
IS 'Timestamp when the enquiry was submitted.';
