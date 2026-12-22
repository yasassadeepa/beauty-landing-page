-- Update Dilushi's account email and name.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM users
        WHERE LOWER(TRIM(email)) = 'dilushihasanthi@gmail.com'
    ) AND EXISTS (
        SELECT 1 FROM users
        WHERE LOWER(TRIM(email)) = 'tharangaa1994@gmail.com'
    ) THEN
        RAISE EXCEPTION 'Cannot update user: tharangaa1994@gmail.com is already in use';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM distributors source
        JOIN distributors target
          ON target.tenant_id = source.tenant_id
         AND LOWER(TRIM(target.email)) = 'tharangaa1994@gmail.com'
        WHERE LOWER(TRIM(source.email)) = 'dilushihasanthi@gmail.com'
    ) THEN
        RAISE EXCEPTION 'Cannot update distributor: tharangaa1994@gmail.com is already in use for this tenant';
    END IF;
END $$;

UPDATE users
SET email = 'tharangaa1994@gmail.com',
    full_name = 'Amila Tharanga',
    updated_at = NOW()
WHERE LOWER(TRIM(email)) = 'dilushihasanthi@gmail.com';

UPDATE distributors
SET email = 'tharangaa1994@gmail.com',
    full_name = 'Amila Tharanga',
    updated_at = NOW()
WHERE LOWER(TRIM(email)) = 'dilushihasanthi@gmail.com';
