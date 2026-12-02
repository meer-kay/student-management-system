-- Optional sample rows. Skip this file if you want to start from an empty register.
-- Emails are stored lowercase. The unique index rejects duplicates.

insert into public.students (name, email, phone, class, status)
values
  ('Amina Rahman', 'amina.rahman@example.com', '+1 415 555 0142', 'Grade 10', 'Active'),
  ('Jonah Ellis', 'jonah.ellis@example.com', '+1 212 555 0188', 'Grade 11', 'Active'),
  ('Priya Shah', 'priya.shah@example.com', '+44 20 7946 0134', 'Grade 9', 'Inactive'),
  ('Mateo Alvarez', 'mateo.alvarez@example.com', '+1 305 555 0177', 'Grade 12', 'Active'),
  ('Hana Suzuki', 'hana.suzuki@example.com', '+81 3 5550 2211', 'Grade 10', 'Active'),
  ('Leila Haddad', 'leila.haddad@example.com', '+1 617 555 0190', 'Grade 8', 'Inactive'),
  ('Owen Clarke', 'owen.clarke@example.com', '+1 503 555 0164', 'Grade 11', 'Active'),
  ('Sofia Nguyen', 'sofia.nguyen@example.com', '+1 206 555 0133', 'Grade 9', 'Active'),
  ('Noah Berger', 'noah.berger@example.com', '+49 30 5551 220', 'Grade 12', 'Inactive'),
  ('Maya Okonkwo', 'maya.okonkwo@example.com', '+1 404 555 0128', 'Grade 7', 'Active')
on conflict do nothing;
