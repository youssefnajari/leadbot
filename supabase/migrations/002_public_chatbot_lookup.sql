CREATE OR REPLACE FUNCTION public.get_public_chatbot_by_slug(p_slug TEXT)
RETURNS TABLE (
    id UUID,
    business_name TEXT,
    chatbot_name TEXT,
    welcome_message TEXT,
    primary_color TEXT
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT
        b.id,
        b.business_name,
        b.chatbot_name,
        b.welcome_message,
        b.primary_color
    FROM public.businesses AS b
    WHERE b.slug = p_slug
    LIMIT 1
$$;

REVOKE ALL ON FUNCTION public.get_public_chatbot_by_slug(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_chatbot_by_slug(TEXT) TO anon, authenticated;
