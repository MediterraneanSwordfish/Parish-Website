begin;
alter table public.cms_content drop constraint if exists cms_content_kind_check;
alter table public.cms_content add constraint cms_content_kind_check check(kind in ('announcement','event','featured','page_field','document'));
alter table public.cms_content add column if not exists field_key text;
create unique index if not exists cms_published_field on public.cms_content(field_key) where kind='page_field' and status='published';
alter table public.cms_content add constraint cms_field_required check(kind <> 'page_field' or field_key is not null);
update storage.buckets set allowed_mime_types=array['image/jpeg','image/png','image/webp','application/pdf'] where id='parish-media';
commit;
