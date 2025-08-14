CREATE TABLE scripts (
    id INTEGER PRIMARY KEY,
    name VARCHAR(100),
    user_id UUID REFERENCES auth.users(id),
    content TEXT
);

-- Enable Row Level Security
ALTER TABLE scripts ENABLE ROW LEVEL SECURITY;

-- Policy for SELECT: Users can view their own scripts
CREATE POLICY "Users can view their own scripts" ON scripts
    FOR SELECT USING (auth.uid() = user_id);

-- Policy for INSERT: Users can create scripts for themselves
CREATE POLICY "Users can create their own scripts" ON scripts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy for UPDATE: Users can update their own scripts
CREATE POLICY "Users can update their own scripts" ON scripts
    FOR UPDATE USING (auth.uid() = user_id);

-- Policy for DELETE: Users can delete their own scripts
CREATE POLICY "Users can delete their own scripts" ON scripts
    FOR DELETE USING (auth.uid() = user_id);


