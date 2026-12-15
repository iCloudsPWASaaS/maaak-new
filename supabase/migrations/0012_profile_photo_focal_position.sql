alter table matrimony.profile_photographs
  add column if not exists focal_x smallint not null default 50,
  add column if not exists focal_y smallint not null default 50;

alter table matrimony.profile_photographs
  drop constraint if exists profile_photographs_focal_x_range,
  drop constraint if exists profile_photographs_focal_y_range;

alter table matrimony.profile_photographs
  add constraint profile_photographs_focal_x_range check (focal_x between 0 and 100),
  add constraint profile_photographs_focal_y_range check (focal_y between 0 and 100);
