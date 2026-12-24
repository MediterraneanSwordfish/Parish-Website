do $$ begin
 if not exists(select 1 from information_schema.columns where table_schema='public' and table_name='cms_content' and column_name='field_key') then raise exception 'V2 migration required'; end if;
 if not exists(select 1 from pg_class where oid='public.cms_content'::regclass and relrowsecurity) then raise exception 'CMS RLS disabled'; end if;
 if not exists(select 1 from pg_class where oid='public.cms_roles'::regclass and relrowsecurity) then raise exception 'Role RLS disabled'; end if;
 if not exists(select 1 from pg_policies where schemaname='public' and tablename='cms_content' and policyname='editor_update') then raise exception 'Editor policy missing'; end if;
end $$;
