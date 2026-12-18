-- 004_unique_distributor_identity.sql
-- 1. Safely remove duplicate distributor records per tenant (keeping the earliest registered row)
--    matching by Email, NIC, or Contact Number, while re-pointing any child/order references.

DO $$
DECLARE
    dup RECORD;
BEGIN
    -- Deduplicate by Email
    FOR dup IN
        SELECT id AS dup_id, first_id AS keep_id
        FROM (
            SELECT id,
                   FIRST_VALUE(id) OVER (PARTITION BY tenant_id, LOWER(TRIM(email)) ORDER BY joined_at ASC, created_at ASC, id ASC) AS first_id,
                   ROW_NUMBER() OVER (PARTITION BY tenant_id, LOWER(TRIM(email)) ORDER BY joined_at ASC, created_at ASC, id ASC) AS rn
            FROM distributors
            WHERE TRIM(email) != ''
        ) t
        WHERE t.rn > 1
    LOOP
        UPDATE distributors SET parent_distributor_id = dup.keep_id WHERE parent_distributor_id = dup.dup_id;
        UPDATE orders SET direct_distributor_id = dup.keep_id WHERE direct_distributor_id = dup.dup_id;
        UPDATE referral_visits SET distributor_id = dup.keep_id WHERE distributor_id = dup.dup_id;
        UPDATE ledger_entries SET distributor_id = dup.keep_id WHERE distributor_id = dup.dup_id;
        UPDATE payout_requests SET distributor_id = dup.keep_id WHERE distributor_id = dup.dup_id;
        DELETE FROM distributors WHERE id = dup.dup_id;
    END LOOP;

    -- Deduplicate by NIC
    FOR dup IN
        SELECT id AS dup_id, first_id AS keep_id
        FROM (
            SELECT id,
                   FIRST_VALUE(id) OVER (PARTITION BY tenant_id, UPPER(TRIM(nic)) ORDER BY joined_at ASC, created_at ASC, id ASC) AS first_id,
                   ROW_NUMBER() OVER (PARTITION BY tenant_id, UPPER(TRIM(nic)) ORDER BY joined_at ASC, created_at ASC, id ASC) AS rn
            FROM distributors
            WHERE TRIM(nic) != ''
        ) t
        WHERE t.rn > 1
    LOOP
        UPDATE distributors SET parent_distributor_id = dup.keep_id WHERE parent_distributor_id = dup.dup_id;
        UPDATE orders SET direct_distributor_id = dup.keep_id WHERE direct_distributor_id = dup.dup_id;
        UPDATE referral_visits SET distributor_id = dup.keep_id WHERE distributor_id = dup.dup_id;
        UPDATE ledger_entries SET distributor_id = dup.keep_id WHERE distributor_id = dup.dup_id;
        UPDATE payout_requests SET distributor_id = dup.keep_id WHERE distributor_id = dup.dup_id;
        DELETE FROM distributors WHERE id = dup.dup_id;
    END LOOP;

    -- Deduplicate by Contact Number
    FOR dup IN
        SELECT id AS dup_id, first_id AS keep_id
        FROM (
            SELECT id,
                   FIRST_VALUE(id) OVER (PARTITION BY tenant_id, TRIM(contact_number) ORDER BY joined_at ASC, created_at ASC, id ASC) AS first_id,
                   ROW_NUMBER() OVER (PARTITION BY tenant_id, TRIM(contact_number) ORDER BY joined_at ASC, created_at ASC, id ASC) AS rn
            FROM distributors
            WHERE TRIM(contact_number) != ''
        ) t
        WHERE t.rn > 1
    LOOP
        UPDATE distributors SET parent_distributor_id = dup.keep_id WHERE parent_distributor_id = dup.dup_id;
        UPDATE orders SET direct_distributor_id = dup.keep_id WHERE direct_distributor_id = dup.dup_id;
        UPDATE referral_visits SET distributor_id = dup.keep_id WHERE distributor_id = dup.dup_id;
        UPDATE ledger_entries SET distributor_id = dup.keep_id WHERE distributor_id = dup.dup_id;
        UPDATE payout_requests SET distributor_id = dup.keep_id WHERE distributor_id = dup.dup_id;
        DELETE FROM distributors WHERE id = dup.dup_id;
    END LOOP;
END $$;

-- 2. Enforce uniqueness at the PostgreSQL database level
CREATE UNIQUE INDEX IF NOT EXISTS uq_distributors_tenant_email
    ON distributors (tenant_id, LOWER(TRIM(email)))
    WHERE TRIM(email) != '';

CREATE UNIQUE INDEX IF NOT EXISTS uq_distributors_tenant_nic
    ON distributors (tenant_id, UPPER(TRIM(nic)))
    WHERE TRIM(nic) != '';

CREATE UNIQUE INDEX IF NOT EXISTS uq_distributors_tenant_contact
    ON distributors (tenant_id, TRIM(contact_number))
    WHERE TRIM(contact_number) != '';

