ALTER TABLE public.businesses
ADD COLUMN IF NOT EXISTS chatbot_image_path TEXT;

INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'chatbot-images',
    'chatbot-images',
    TRUE,
    2097152,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY "Business owners can upload chatbot images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'chatbot-images'
    AND EXISTS (
        SELECT 1
        FROM public.businesses AS business
        WHERE business.id::TEXT = (storage.foldername(name))[1]
            AND business.owner_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Business owners can delete chatbot images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'chatbot-images'
    AND EXISTS (
        SELECT 1
        FROM public.businesses AS business
        WHERE business.id::TEXT = (storage.foldername(name))[1]
            AND business.owner_id = (SELECT auth.uid())
    )
);

CREATE OR REPLACE FUNCTION public.get_public_chatbot_image_path_by_slug(
    p_slug TEXT
)
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT b.chatbot_image_path
    FROM public.businesses AS b
    WHERE b.slug = p_slug
    LIMIT 1
$$;

REVOKE ALL ON FUNCTION public.get_public_chatbot_image_path_by_slug(TEXT)
FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.get_public_chatbot_image_path_by_slug(TEXT)
TO anon, authenticated;
