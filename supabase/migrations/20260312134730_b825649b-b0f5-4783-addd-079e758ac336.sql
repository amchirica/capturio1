-- Fix the botched RTRIM - restore correct names by removing only " Studio" suffix
UPDATE public.workspaces 
SET name = 'Popescu Sergiu' 
WHERE id = 'adb60371-a870-494a-b0f9-7f6bf8a14af0';

UPDATE public.workspaces 
SET name = 'Andrei Chirica' 
WHERE id = '242ac25d-360e-4ddb-8822-525a711961af';