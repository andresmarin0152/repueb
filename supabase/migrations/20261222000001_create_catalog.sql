create type public.machine_type as enum ('washer', 'dryer');

create table public.categories (
  id   smallint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z]+(-[a-z]+)*$'),
  name text not null unique,
  hint text not null
);

create table public.products (
  id          integer generated always as identity primary key,
  sku         text not null unique check (sku ~ '^[A-Z]{3}-[0-9]{3}$'),
  category_id smallint not null references public.categories (id),
  name        text not null unique,
  description text not null,
  photo_key   text not null,
  price_cop   integer not null check (price_cop > 0),
  min_stock   integer not null check (min_stock > 0)
);

create table public.machines (
  id          smallint generated always as identity primary key,
  type        public.machine_type not null,
  capacity_kg smallint not null check (capacity_kg > 0),
  unique (type, capacity_kg)
);

create table public.product_machines (
  product_id integer not null references public.products (id) on delete cascade,
  machine_id smallint not null references public.machines (id),
  primary key (product_id, machine_id)
);

create table public.specifications (
  id   smallint generated always as identity primary key,
  name text not null unique
);

create table public.product_specifications (
  product_id       integer not null references public.products (id) on delete cascade,
  specification_id smallint not null references public.specifications (id),
  value            text not null,
  position         smallint not null check (position > 0),
  primary key (product_id, specification_id),
  unique (product_id, position)
);

create table public.symptoms (
  id     smallint generated always as identity primary key,
  phrase text not null unique
);

create table public.product_symptoms (
  product_id integer not null references public.products (id) on delete cascade,
  symptom_id smallint not null references public.symptoms (id),
  primary key (product_id, symptom_id)
);

create index products_category_id_idx on public.products (category_id);
create index product_machines_machine_id_idx on public.product_machines (machine_id);
create index product_specifications_specification_id_idx on public.product_specifications (specification_id);
create index product_symptoms_symptom_id_idx on public.product_symptoms (symptom_id);
