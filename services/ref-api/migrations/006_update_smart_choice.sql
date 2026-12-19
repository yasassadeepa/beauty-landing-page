-- 006_update_smart_choice.sql
-- Update randikanelum@gmail.com -> accessoriessmartchoice@gmail.com and name -> Smart Choice

UPDATE users
SET email = 'accessoriessmartchoice@gmail.com',
    full_name = 'Smart Choice',
    updated_at = NOW()
WHERE LOWER(TRIM(email)) = 'randikanelum@gmail.com';

UPDATE distributors
SET email = 'accessoriessmartchoice@gmail.com',
    full_name = 'Smart Choice',
    updated_at = NOW()
WHERE LOWER(TRIM(email)) = 'randikanelum@gmail.com'
   OR distributor_code = 'KIY-NEL2453';

