do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'categories', 'products', 'machines', 'product_machines', 'specifications',
    'product_specifications', 'symptoms', 'product_symptoms', 'movement_reasons', 'stock_movements'
  ] loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('create policy "Anyone can read" on public.%I for select to anon, authenticated using (true)', table_name);
  end loop;
end;
$$;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
grant select on all tables in schema public to anon, authenticated;

revoke all on function public.register_stock_movement(text, text, integer) from public;
grant execute on function public.register_stock_movement(text, text, integer) to anon, authenticated;

alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated;
alter default privileges revoke execute on functions from public;
