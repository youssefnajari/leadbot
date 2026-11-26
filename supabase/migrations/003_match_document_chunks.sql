DROP FUNCTION IF EXISTS public.match_document_chunks(
    extensions.vector,
    UUID,
    UUID,
    INTEGER
);

CREATE OR REPLACE FUNCTION public.match_document_chunks(
    query_embedding extensions.vector,
    target_business_id UUID,
    target_visitor_id UUID,
    match_count INTEGER DEFAULT 5
)
RETURNS TABLE (
    chunk_content TEXT,
    similarity REAL
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT
        dc.content AS chunk_content,
        (
            1 - (
                dc.embedding OPERATOR(extensions.<=>) query_embedding
            )
        )::REAL AS similarity
    FROM public.document_chunks AS dc
    JOIN public.documents AS d
        ON d.id = dc.document_id
    WHERE dc.business_id = target_business_id
        AND d.status = 'ready'
        AND dc.embedding IS NOT NULL
        AND EXISTS (
            SELECT 1
            FROM public.visitor_profiles AS vp
            WHERE vp.id = target_visitor_id
                AND vp.business_id = target_business_id
        )
    ORDER BY dc.embedding OPERATOR(extensions.<=>) query_embedding
    LIMIT match_count
$$;

REVOKE ALL ON FUNCTION public.match_document_chunks(
    extensions.vector,
    UUID,
    UUID,
    INTEGER
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.match_document_chunks(
    extensions.vector,
    UUID,
    UUID,
    INTEGER
) TO service_role;
