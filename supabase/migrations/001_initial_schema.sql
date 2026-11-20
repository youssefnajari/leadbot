
-- =====================================================
-- AI LEAD-GENERATION CHATBOT SAAS
-- PHASE 2: DATABASE INITIALIZATION
-- =====================================================


-- =====================================================
-- 1. ENABLE PGVECTOR
-- =====================================================

CREATE SCHEMA IF NOT EXISTS extensions;

CREATE EXTENSION IF NOT EXISTS vector
WITH SCHEMA extensions;


-- =====================================================
-- 2. CREATE BUSINESSES TABLE
-- =====================================================

CREATE TABLE public.businesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    owner_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    business_name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,

    chatbot_name TEXT NOT NULL DEFAULT 'Assistant',

    welcome_message TEXT NOT NULL
        DEFAULT 'Hello! How can I help you?',

    primary_color TEXT NOT NULL DEFAULT '#2563eb',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =====================================================
-- 3. CREATE VISITOR_PROFILES TABLE
-- =====================================================

CREATE TABLE public.visitor_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES auth.users(id) ON DELETE CASCADE,

    business_id UUID NOT NULL
        REFERENCES public.businesses(id) ON DELETE CASCADE,

    consent_accepted_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (user_id, business_id)
);


-- =====================================================
-- 4. CREATE DOCUMENTS TABLE
-- =====================================================

CREATE TABLE public.documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    business_id UUID NOT NULL
        REFERENCES public.businesses(id) ON DELETE CASCADE,

    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,

    status TEXT NOT NULL DEFAULT 'processing'
        CHECK (status IN ('processing', 'ready', 'failed')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =====================================================
-- 5. CREATE DOCUMENT_CHUNKS TABLE
-- =====================================================

CREATE TABLE public.document_chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    document_id UUID NOT NULL
        REFERENCES public.documents(id) ON DELETE CASCADE,

    business_id UUID NOT NULL
        REFERENCES public.businesses(id) ON DELETE CASCADE,

    content TEXT NOT NULL,

    -- Embedding dimensions will be configured later.
    embedding extensions.vector,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =====================================================
-- 6. CREATE CONVERSATIONS TABLE
-- =====================================================

CREATE TABLE public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    business_id UUID NOT NULL
        REFERENCES public.businesses(id) ON DELETE CASCADE,

    visitor_profile_id UUID NOT NULL
        REFERENCES public.visitor_profiles(id) ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =====================================================
-- 7. CREATE MESSAGES TABLE
-- =====================================================

CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    conversation_id UUID NOT NULL
        REFERENCES public.conversations(id) ON DELETE CASCADE,

    role TEXT NOT NULL
        CHECK (role IN ('user', 'assistant')),

    content TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =====================================================
-- 8. CREATE LEADS TABLE
-- =====================================================

CREATE TABLE public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    business_id UUID NOT NULL
        REFERENCES public.businesses(id) ON DELETE CASCADE,

    visitor_profile_id UUID NOT NULL
        REFERENCES public.visitor_profiles(id) ON DELETE CASCADE,

    conversation_id UUID NOT NULL
        REFERENCES public.conversations(id) ON DELETE CASCADE,

    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    project_description TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =====================================================
-- 9. CREATE HUMAN_REQUESTS TABLE
-- =====================================================

CREATE TABLE public.human_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    business_id UUID NOT NULL
        REFERENCES public.businesses(id) ON DELETE CASCADE,

    visitor_profile_id UUID NOT NULL
        REFERENCES public.visitor_profiles(id) ON DELETE CASCADE,

    conversation_id UUID NOT NULL
        REFERENCES public.conversations(id) ON DELETE CASCADE,

    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,

    status TEXT NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'handled')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =====================================================
-- 10. CREATE INDEXES
-- =====================================================

CREATE INDEX idx_businesses_owner
ON public.businesses(owner_id);

CREATE INDEX idx_visitor_profiles_business
ON public.visitor_profiles(business_id);

CREATE INDEX idx_visitor_profiles_user
ON public.visitor_profiles(user_id);

CREATE INDEX idx_documents_business
ON public.documents(business_id);

CREATE INDEX idx_chunks_document
ON public.document_chunks(document_id);

CREATE INDEX idx_chunks_business
ON public.document_chunks(business_id);

CREATE INDEX idx_conversations_business
ON public.conversations(business_id);

CREATE INDEX idx_conversations_visitor
ON public.conversations(visitor_profile_id);

CREATE INDEX idx_messages_conversation
ON public.messages(conversation_id);

CREATE INDEX idx_leads_business
ON public.leads(business_id);

CREATE INDEX idx_human_requests_business
ON public.human_requests(business_id);


-- =====================================================
-- 11. ENABLE ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE public.businesses
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.visitor_profiles
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.documents
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.document_chunks
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.conversations
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.messages
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.leads
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.human_requests
ENABLE ROW LEVEL SECURITY;


-- =====================================================
-- 12. BUSINESSES POLICIES
-- =====================================================

CREATE POLICY "Owners can view their businesses"
ON public.businesses
FOR SELECT
TO authenticated
USING (owner_id = (SELECT auth.uid()));

CREATE POLICY "Owners can create businesses"
ON public.businesses
FOR INSERT
TO authenticated
WITH CHECK (owner_id = (SELECT auth.uid()));

CREATE POLICY "Owners can update their businesses"
ON public.businesses
FOR UPDATE
TO authenticated
USING (owner_id = (SELECT auth.uid()))
WITH CHECK (owner_id = (SELECT auth.uid()));

CREATE POLICY "Owners can delete their businesses"
ON public.businesses
FOR DELETE
TO authenticated
USING (owner_id = (SELECT auth.uid()));


-- =====================================================
-- 13. VISITOR_PROFILES POLICIES
-- =====================================================

CREATE POLICY "Visitors and owners can view profiles"
ON public.visitor_profiles
FOR SELECT
TO authenticated
USING (
    user_id = (SELECT auth.uid())
    OR EXISTS (
        SELECT 1
        FROM public.businesses b
        WHERE b.id = visitor_profiles.business_id
        AND b.owner_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Visitors can create their profiles"
ON public.visitor_profiles
FOR INSERT
TO authenticated
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND EXISTS (
        SELECT 1
        FROM public.businesses b
        WHERE b.id = visitor_profiles.business_id
    )
);

CREATE POLICY "Visitors can delete their profiles"
ON public.visitor_profiles
FOR DELETE
TO authenticated
USING (user_id = (SELECT auth.uid()));


-- =====================================================
-- 14. DOCUMENTS POLICIES
-- =====================================================

CREATE POLICY "Owners can manage their documents"
ON public.documents
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.businesses b
        WHERE b.id = documents.business_id
        AND b.owner_id = (SELECT auth.uid())
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.businesses b
        WHERE b.id = documents.business_id
        AND b.owner_id = (SELECT auth.uid())
    )
);


-- =====================================================
-- 15. DOCUMENT_CHUNKS POLICIES
-- =====================================================

CREATE POLICY "Owners can manage their document chunks"
ON public.document_chunks
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.businesses b
        WHERE b.id = document_chunks.business_id
        AND b.owner_id = (SELECT auth.uid())
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.businesses b
        WHERE b.id = document_chunks.business_id
        AND b.owner_id = (SELECT auth.uid())
    )
);


-- =====================================================
-- 16. CONVERSATIONS POLICIES
-- =====================================================

CREATE POLICY "Owners and visitors can view conversations"
ON public.conversations
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.businesses b
        WHERE b.id = conversations.business_id
        AND b.owner_id = (SELECT auth.uid())
    )
    OR EXISTS (
        SELECT 1
        FROM public.visitor_profiles vp
        WHERE vp.id = conversations.visitor_profile_id
        AND vp.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Visitors can create conversations"
ON public.conversations
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.visitor_profiles vp
        WHERE vp.id = conversations.visitor_profile_id
        AND vp.user_id = (SELECT auth.uid())
        AND vp.business_id = conversations.business_id
    )
);


-- =====================================================
-- 17. MESSAGES POLICIES
-- =====================================================

CREATE POLICY "Owners and visitors can view messages"
ON public.messages
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.conversations c
        JOIN public.businesses b
            ON b.id = c.business_id
        WHERE c.id = messages.conversation_id
        AND b.owner_id = (SELECT auth.uid())
    )
    OR EXISTS (
        SELECT 1
        FROM public.conversations c
        JOIN public.visitor_profiles vp
            ON vp.id = c.visitor_profile_id
        WHERE c.id = messages.conversation_id
        AND vp.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Visitors can send messages"
ON public.messages
FOR INSERT
TO authenticated
WITH CHECK (
    role = 'user'
    AND EXISTS (
        SELECT 1
        FROM public.conversations c
        JOIN public.visitor_profiles vp
            ON vp.id = c.visitor_profile_id
        WHERE c.id = messages.conversation_id
        AND vp.user_id = (SELECT auth.uid())
        AND vp.business_id = c.business_id
    )
);


-- =====================================================
-- 18. LEADS POLICIES
-- =====================================================

CREATE POLICY "Owners can manage their leads"
ON public.leads
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.businesses b
        WHERE b.id = leads.business_id
        AND b.owner_id = (SELECT auth.uid())
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.businesses b
        WHERE b.id = leads.business_id
        AND b.owner_id = (SELECT auth.uid())
    )
);


-- =====================================================
-- 19. HUMAN_REQUESTS POLICIES
-- =====================================================

CREATE POLICY "Owners can manage human requests"
ON public.human_requests
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.businesses b
        WHERE b.id = human_requests.business_id
        AND b.owner_id = (SELECT auth.uid())
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.businesses b
        WHERE b.id = human_requests.business_id
        AND b.owner_id = (SELECT auth.uid())
    )
);


-- =====================================================
-- 20. DATABASE INITIALIZATION COMPLETE
-- =====================================================
