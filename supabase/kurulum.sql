-- =====================================================================
-- Masaüstü Kaosu – ÇEVRİMİÇİ SAYAÇ (Supabase)
-- Bu dosyayı Supabase'te SQL Editor'a yapıştırıp RUN'a bas (README'de adım adım var).
--
-- Tutulanlar: hangi başarım, kaçıncı sıra, kaydın geldiği saat, toplam oyuncu sayısı ve her
-- tarayıcıya verilen RASTGELE, isimsiz bir kimlik. İsim, e-posta, kullanıcı adı TUTULMAZ.
--
-- Güvenlik: tablolara dışarıdan DOĞRUDAN erişim kapalıdır. Dışarıdan yalnızca aşağıdaki
-- üç işlem yapılabilir: oyuncu_kaydet (kendini bir kez say), basarim_al (bir başarım
-- için sıra al; aynı kimlik aynı başarımı bir kez sayar) ve oyuncu_sil (kendi kaydını sil).
-- Kaydı silmek için o kaydın rastgele kimliğini bilmek gerekir; başkasınınki görülemez.
-- Yeni başarım eklersen kimliğini aşağıdaki listeye de ekle ve bu dosyayı yeniden çalıştır.
-- =====================================================================

create table if not exists public.basarim_sayaclari (
  basarim_id text primary key,
  sayi integer not null default 0
);

create table if not exists public.oyuncular (
  kimlik uuid primary key,
  ilk_zaman timestamptz not null default now()
);

create table if not exists public.basarim_kayitlari (
  basarim_id text not null references public.basarim_sayaclari (basarim_id),
  kimlik uuid not null references public.oyuncular (kimlik),
  sira integer not null,
  zaman timestamptz not null default now(),
  primary key (basarim_id, kimlik)
);

-- Hız sınırı için: hangi dakikada kaç yeni oyuncu geldi. Kimlik tutmaz; kayıt silinince sayı düşmez.
create table if not exists public.yeni_oyuncu_dakika (
  dakika timestamptz primary key,
  sayi integer not null default 0
);

-- Dışarıdan doğrudan erişimi kapat (kural yazmadığımız için hiçbir şey okunamaz/yazılamaz)
alter table public.basarim_sayaclari enable row level security;
alter table public.oyuncular enable row level security;
alter table public.basarim_kayitlari enable row level security;
alter table public.yeni_oyuncu_dakika enable row level security;
revoke all on public.basarim_sayaclari, public.oyuncular, public.basarim_kayitlari, public.yeni_oyuncu_dakika from anon, authenticated;

-- Geçerli başarım kimlikleri (listede olmayan bir kimlik sayılmaz) + toplam oyuncu sayacı
insert into public.basarim_sayaclari (basarim_id) values
  ('_oyuncu'),
  ('ilkTemizlik'),
  ('kombo10'),
  ('komboUstasi'),
  ('mukemmelYuz'),
  ('tekVurusBin'),
  ('minimalist'),
  ('toplam10k'),
  ('toplam100k'),
  ('toplam1m'),
  ('ilkBolum'),
  ('ilkKurtarma'),
  ('ilkAlisveris'),
  ('bolum10'),
  ('bolum25'),
  ('kilpayi'),
  ('temizEller'),
  ('herSeyiDenedim'),
  ('ustaRessam'),
  ('odevCanavari'),
  ('sonSinav'),
  ('sinirsiz'),
  ('ilkYenidenBaslat'),
  ('seriYenidenBaslatici'),
  ('anneGeliyor'),
  ('odevDusmani'),
  ('virusSeven'),
  ('virusAvcisi'),
  ('bosKutu'),
  ('kararli'),
  ('sonAndaVazgectim'),
  ('biktimAmaYaptim'),
  ('firtinaBomba'),
  ('firtinaSeviye'),
  ('firtinaZincir'),
  ('firtinaAltin'),
  ('firtinaElmas')
on conflict (basarim_id) do nothing;

-- 1) Oyuncuyu bir kez say. Dakikada en çok 120 yeni oyuncu kabul edilir (basit hız sınırı).
create or replace function public.oyuncu_kaydet(p_kimlik uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_eklendi integer;
  v_toplam integer;
  v_dakika integer;
begin
  -- aynı kimliğin kaydı ve silinmesi sıraya girsin
  perform pg_advisory_xact_lock(hashtextextended(p_kimlik::text, 0));
  if not exists (select 1 from oyuncular where kimlik = p_kimlik) then
    delete from yeni_oyuncu_dakika where dakika < now() - interval '1 hour';
    insert into yeni_oyuncu_dakika as d (dakika, sayi) values (date_trunc('minute', now()), 1)
      on conflict (dakika) do update set sayi = d.sayi + 1 returning d.sayi into v_dakika;
    if v_dakika > 120 then
      raise exception 'cok_fazla_istek';
    end if;
    insert into oyuncular (kimlik) values (p_kimlik) on conflict do nothing;
    get diagnostics v_eklendi = row_count;
    if v_eklendi > 0 then
      update basarim_sayaclari set sayi = sayi + 1 where basarim_id = '_oyuncu';
    end if;
  end if;
  select sayi into v_toplam from basarim_sayaclari where basarim_id = '_oyuncu';
  return v_toplam;
end;
$$;

-- 2) Bir başarım için sıra al. Aynı kimlik aynı başarımı bir kez sayar (tekrar sorarsa eski sırası döner).
create or replace function public.basarim_al(p_kimlik uuid, p_basarim text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sira integer;
  v_toplam integer;
begin
  if p_basarim is null or p_basarim = '_oyuncu'
     or not exists (select 1 from basarim_sayaclari where basarim_id = p_basarim) then
    raise exception 'bilinmeyen_basarim';
  end if;
  if not exists (select 1 from oyuncular where kimlik = p_kimlik) then
    raise exception 'bilinmeyen_oyuncu';
  end if;

  select sira into v_sira from basarim_kayitlari where basarim_id = p_basarim and kimlik = p_kimlik;
  if v_sira is null then
    if (select count(*) from basarim_kayitlari where kimlik = p_kimlik) >= 100 then
      raise exception 'cok_fazla_istek';
    end if;
    update basarim_sayaclari set sayi = sayi + 1 where basarim_id = p_basarim returning sayi into v_sira;
    insert into basarim_kayitlari (basarim_id, kimlik, sira) values (p_basarim, p_kimlik, v_sira);
  end if;

  select sayi into v_toplam from basarim_sayaclari where basarim_id = '_oyuncu';
  return json_build_object('sira', v_sira, 'toplam', greatest(v_toplam, v_sira));
end;
$$;

-- 3) Oyuncunun kaydını sil (oyunda izni geri alınca ya da ilerlemesini sıfırlayınca çağrılır).
--    Kimlik, başarımları ve saatleri silinir. Başarım ve toplam oyuncu sayıları düşürülmez: başarım sayısı
--    düşseydi aynı sıra iki kişiye verilirdi, yalnız biri düşseydi oran şişerdi. Sayılar kimseyi göstermez. Tekrar çağırmak ya da olmayan kimlik zararsızdır.
create or replace function public.oyuncu_sil(p_kimlik uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_kimlik::text, 0));   -- sürmekte olan oyuncu_kaydet bitsin
  -- satırı kilitle: tam o anda gelen bir basarim_al ya önce biter (aşağıda silinir) ya da kayıt bulamaz
  perform 1 from oyuncular where kimlik = p_kimlik for update;
  if found then
    delete from basarim_kayitlari where kimlik = p_kimlik;
    delete from oyuncular where kimlik = p_kimlik;
  end if;
  delete from yeni_oyuncu_dakika where dakika < now() - interval '1 hour';
  return true;
end;
$$;

-- Sadece bu üç işleme izin ver
revoke all on function public.oyuncu_kaydet(uuid) from public;
revoke all on function public.basarim_al(uuid, text) from public;
revoke all on function public.oyuncu_sil(uuid) from public;
grant execute on function public.oyuncu_kaydet(uuid) to anon, authenticated;
grant execute on function public.basarim_al(uuid, text) to anon, authenticated;
grant execute on function public.oyuncu_sil(uuid) to anon, authenticated;
