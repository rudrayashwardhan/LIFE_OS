-- ============================================================================
-- LIFE OS — Private Storage Bucket & RLS for AI Document Intelligence
-- Stores uploaded PDFs, images, syllabi, and academic calendars safely
-- under `{user_id}/{document_id}/{filename}`.
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'life-os-documents',
  'life-os-documents',
  false,
  26214400, -- 25 MB limit per file
  array[
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/heic',
    'text/plain',
    'text/csv'
  ]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "life_os_docs_select_own" on storage.objects;
create policy "life_os_docs_select_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'life-os-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "life_os_docs_insert_own" on storage.objects;
create policy "life_os_docs_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'life-os-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "life_os_docs_update_own" on storage.objects;
create policy "life_os_docs_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'life-os-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'life-os-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "life_os_docs_delete_own" on storage.objects;
create policy "life_os_docs_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'life-os-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
