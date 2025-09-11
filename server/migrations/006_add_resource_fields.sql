-- Add type, category, and author columns to resources table
ALTER TABLE resources ADD COLUMN type TEXT;
ALTER TABLE resources ADD COLUMN category TEXT;
ALTER TABLE resources ADD COLUMN author TEXT;