
-- STUDENTS
CREATE TABLE public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  section TEXT NOT NULL,
  usn TEXT NOT NULL UNIQUE,
  contact TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ADMIN
CREATE TABLE public.admin (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- PROJECTS
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  is_selected BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- SELECTIONS
CREATE TABLE public.selections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL UNIQUE REFERENCES public.students(id) ON DELETE CASCADE,
  project_id UUID NOT NULL UNIQUE REFERENCES public.projects(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.selections ENABLE ROW LEVEL SECURITY;

-- Permissive policies (custom login, no Supabase Auth)
CREATE POLICY "students_all" ON public.students FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "admin_all" ON public.admin FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "projects_all" ON public.projects FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "selections_all" ON public.selections FOR ALL USING (true) WITH CHECK (true);

-- Seed admin: password "admin123" (bcrypt hash, 10 rounds)
INSERT INTO public.admin (email, password) VALUES
  ('admin@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy');

-- Seed projects
INSERT INTO public.projects (title) VALUES
  ('Student Attendance System'),
  ('Assignment Submission Portal'),
  ('Simple Exam Marks Management'),
  ('Course Registration System'),
  ('Tuition Fee Tracking System'),
  ('Library Mini System (Basic Version)'),
  ('Class Timetable Manager'),
  ('Student ID Card Management'),
  ('College Event Registration'),
  ('Internal Marks Calculator'),
  ('Clinic Appointment Booking'),
  ('Patient Record System'),
  ('Medical Store Stock Manager'),
  ('Doctor Schedule Tracker'),
  ('Blood Donor Registry'),
  ('Basic Hospital Registration System'),
  ('Pharmacy Billing System'),
  ('Lab Report Entry System'),
  ('Health Camp Registration'),
  ('Medicine Expiry Tracker'),
  ('Employee Record System'),
  ('Leave Application System'),
  ('Simple Payroll Calculator'),
  ('Office Task Manager'),
  ('Daily Expense Tracker'),
  ('Office Inventory Manager'),
  ('Meeting Room Booking'),
  ('Vendor Contact Manager'),
  ('Visitor Entry System'),
  ('Staff Performance Tracker'),
  ('Product Inventory System'),
  ('Grocery Store Manager'),
  ('Order Management System'),
  ('Billing & Invoice Generator'),
  ('Small Bakery Order System'),
  ('Bookstore Inventory System'),
  ('Mobile Shop Management'),
  ('Stationery Store Manager'),
  ('Customer Order Tracking'),
  ('Gym Membership System'),
  ('Salon Booking System'),
  ('Vehicle Rental System'),
  ('Parking Slot Management'),
  ('Restaurant Table Booking'),
  ('Laundry Service Tracker'),
  ('Tuition Center Management'),
  ('Car Wash Booking System'),
  ('Event Ticket Registration'),
  ('Courier Tracking System'),
  ('Complaint Management System'),
  ('Society Maintenance Tracker'),
  ('Donation Collection System'),
  ('Volunteer Registration System'),
  ('Lost & Found Portal'),
  ('Feedback Collection System'),
  ('Online Survey System'),
  ('Alumni Contact Directory'),
  ('Local Job Posting Board'),
  ('Pet Adoption Registration System');
