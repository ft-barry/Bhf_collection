-- Add an optional order reference to contact enquiries.
ALTER TABLE public.contact_submissions
ADD COLUMN order_reference text;

-- Prevent empty or excessively long order references.
ALTER TABLE public.contact_submissions
ADD CONSTRAINT contact_submissions_order_reference_length_check
CHECK (
  order_reference IS NULL
  OR char_length(btrim(order_reference)) BETWEEN 1 AND 50
);

COMMENT ON COLUMN public.contact_submissions.order_reference
IS 'Optional customer order reference included with a contact enquiry.';