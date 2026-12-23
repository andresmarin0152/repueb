create function public.register_stock_movement(p_sku text, p_reason text, p_quantity integer)
returns setof public.stock_movement_history
language plpgsql
security definer
set search_path = ''
as $$
declare
  max_quantity constant integer := 10000;
  max_stock constant integer := 100000;
  max_movements_per_minute constant integer := 60;
  v_product_id integer;
  v_reason public.movement_reasons;
  v_min_quantity integer;
  v_stock integer;
  v_change integer;
  v_movement_id bigint;
begin
  select id into v_product_id from public.products where sku = p_sku for update;
  if not found then raise exception 'PRODUCT_NOT_FOUND'; end if;

  select * into v_reason from public.movement_reasons where slug = p_reason and is_public;
  if not found then raise exception 'REASON_NOT_FOUND'; end if;

  v_min_quantity := case when v_reason.type = 'adjustment' then 0 else 1 end;
  if p_quantity is null or p_quantity not between v_min_quantity and max_quantity then
    raise exception 'INVALID_QUANTITY';
  end if;

  select coalesce(sum(quantity), 0) into v_stock from public.stock_movements where product_id = v_product_id;

  v_change := case v_reason.type
    when 'in' then p_quantity
    when 'out' then -p_quantity
    else p_quantity - v_stock
  end;

  if v_stock + v_change < 0 then raise exception 'INSUFFICIENT_STOCK'; end if;
  if v_stock + v_change > max_stock then raise exception 'INVALID_QUANTITY'; end if;
  if v_change = 0 then raise exception 'NO_CHANGE'; end if;

  if (select count(*) from public.stock_movements where created_at > now() - interval '1 minute') >= max_movements_per_minute then
    raise exception 'TOO_MANY_MOVEMENTS';
  end if;

  insert into public.stock_movements (product_id, reason_id, quantity)
  values (v_product_id, v_reason.id, v_change)
  returning id into v_movement_id;

  return query select * from public.stock_movement_history where id = v_movement_id;
end;
$$;
