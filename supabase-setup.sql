-- Create cv_files table
CREATE TABLE IF NOT EXISTS cv_files (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nama_file TEXT NOT NULL,
  tanggal_upload TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS (Row Level Security)
ALTER TABLE cv_files ENABLE ROW LEVEL SECURITY;

-- Create policy to allow public insert
CREATE POLICY "Allow public insert" ON cv_files
  FOR INSERT TO anon
  WITH CHECK (true);

-- Create policy to allow authenticated users to select all
CREATE POLICY "Allow authenticated select" ON cv_files
  FOR SELECT TO authenticated
  USING (true);

-- Create storage bucket for CV files
INSERT INTO storage.buckets (id, name, public)
VALUES ('cv-files', 'cv-files', false);

-- Create storage policy for public upload
CREATE POLICY "Allow public upload" ON storage.objects
  FOR INSERT TO anon
  WITH CHECK (bucket_id = 'cv-files');

-- Create storage policy for authenticated download
CREATE POLICY "Allow authenticated download" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'cv-files');