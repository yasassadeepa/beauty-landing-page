-- 011_remove_sanduni_duplicate_account.sql
-- Remove this incorrectly registered account so it can be registered again through a referral link.

DELETE FROM distributors
WHERE tenant_id = '11111111-1111-1111-1111-111111111111'
  AND LOWER(TRIM(email)) = 'sanduniwathsala793@gmail.com';

DELETE FROM users
WHERE LOWER(TRIM(email)) = 'sanduniwathsala793@gmail.com';
