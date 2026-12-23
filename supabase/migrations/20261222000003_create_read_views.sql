create view public.product_catalog with (security_invoker = true) as
select
  p.sku,
  p.name,
  c.slug as category,
  p.photo_key,
  p.price_cop,
  p.min_stock,
  p.description,
  coalesce((select sum(m.quantity) from public.stock_movements m where m.product_id = p.id), 0)::integer as stock,
  coalesce((
    select jsonb_agg(jsonb_build_object('type', mc.type, 'capacity_kg', mc.capacity_kg) order by mc.type, mc.capacity_kg)
    from public.product_machines pm join public.machines mc on mc.id = pm.machine_id
    where pm.product_id = p.id
  ), '[]') as machines,
  coalesce((
    select jsonb_agg(jsonb_build_object('name', s.name, 'value', ps.value) order by ps.position)
    from public.product_specifications ps join public.specifications s on s.id = ps.specification_id
    where ps.product_id = p.id
  ), '[]') as specifications,
  coalesce((
    select jsonb_agg(s.phrase order by s.phrase)
    from public.product_symptoms ps join public.symptoms s on s.id = ps.symptom_id
    where ps.product_id = p.id
  ), '[]') as symptoms
from public.products p
join public.categories c on c.id = p.category_id;

create view public.stock_movement_history with (security_invoker = true) as
select
  m.id,
  p.sku,
  r.slug as reason,
  r.type,
  m.quantity,
  (sum(m.quantity) over (partition by m.product_id order by m.id))::integer as stock_after,
  m.created_at
from public.stock_movements m
join public.products p on p.id = m.product_id
join public.movement_reasons r on r.id = m.reason_id;
