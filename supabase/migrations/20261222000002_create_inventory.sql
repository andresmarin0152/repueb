create type public.movement_type as enum ('in', 'out', 'adjustment');

create table public.movement_reasons (
  id   smallint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z]+(-[a-z]+)*$'),
  name text not null unique,
  type public.movement_type not null,
  is_public boolean not null default true
);

create table public.stock_movements (
  id         bigint generated always as identity primary key,
  product_id integer not null references public.products (id),
  reason_id  smallint not null references public.movement_reasons (id),
  quantity   integer not null check (quantity <> 0),
  created_at timestamptz not null default clock_timestamp()
);

comment on column public.stock_movements.quantity is 'Signed change in units: positive adds, negative removes';

create index stock_movements_product_id_idx on public.stock_movements (product_id, id);
create index stock_movements_created_at_idx on public.stock_movements (created_at);
create index stock_movements_reason_id_idx on public.stock_movements (reason_id);
