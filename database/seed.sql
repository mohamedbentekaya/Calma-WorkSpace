-- Calma WorkSpace: dev seed data. Does NOT change the schema.
-- Run AFTER backend/src/scripts/seed-users.ts (needs the test users).
-- Can be run many times: it cleans its own data first.
-- Everything runs in ONE transaction (the chairs_count check happens at COMMIT).
BEGIN;

-- 0. Check the test users exist
DO $$
BEGIN
    IF (SELECT count(*) FROM users
         WHERE email IN ('student@test.com', 'school@test.com',
                         'developer@test.com', 'entrepreneur@test.com')) < 4 THEN
        RAISE EXCEPTION 'Test users missing. Run: npx tsx src/scripts/seed-users.ts (from backend/)';
    END IF;
END $$;

-- 1. Cleanup (order matters)
DELETE FROM reservations;          -- cascades to reservation_chairs
DELETE FROM room_equipment;
DELETE FROM chairs;
DELETE FROM room_duration_options;
DELETE FROM rooms;
DELETE FROM equipment;

-- 2. Equipment
INSERT INTO equipment (name) VALUES
    ('Wi-Fi'),
    ('Projector'),
    ('Whiteboard'),
    ('Air conditioning'),
    ('Power sockets');

-- 3. Rooms (capacity is generated, do not insert it)
INSERT INTO rooms (name, room_type, description, rows_count, chairs_per_row, is_active) VALUES
    ('Quiet Room',    'study',    'Silent room for personal revision and work.', 2, 3, true),
    ('Meeting Room',  'meeting',  'Room for team meetings.',                     2, 4, true),
    ('Training Room', 'training', 'Large room for group training sessions.',     3, 5, true),
    ('Closed Room',   'study',    'Room under renovation (inactive).',           2, 2, false);

-- Room equipment links
INSERT INTO room_equipment (room_id, equipment_id)
SELECT r.id, e.id
FROM (VALUES
    ('Quiet Room',    'Wi-Fi'),
    ('Quiet Room',    'Air conditioning'),
    ('Quiet Room',    'Power sockets'),
    ('Meeting Room',  'Wi-Fi'),
    ('Meeting Room',  'Projector'),
    ('Meeting Room',  'Whiteboard'),
    ('Meeting Room',  'Air conditioning'),
    ('Training Room', 'Wi-Fi'),
    ('Training Room', 'Projector'),
    ('Training Room', 'Whiteboard'),
    ('Training Room', 'Air conditioning'),
    ('Training Room', 'Power sockets'),
    ('Closed Room',   'Wi-Fi')
) AS v(room_name, equipment_name)
JOIN rooms     r ON lower(r.name) = lower(v.room_name)
JOIN equipment e ON lower(e.name) = lower(v.equipment_name);

-- 4. Chairs, generated from the grid. chair_number counts row by row.
INSERT INTO chairs (room_id, row_number, column_number, chair_number)
SELECT r.id, rw, col, (rw - 1) * r.chairs_per_row + col
FROM rooms r,
     generate_series(1, r.rows_count)      AS rw,
     generate_series(1, r.chairs_per_row)  AS col;

-- 5. Duration options (price per chair, TND)
INSERT INTO room_duration_options (room_id, duration_minutes, price_per_chair)
SELECT r.id, d.minutes, d.price
FROM (VALUES
    ('Quiet Room',     60,  2.500),
    ('Quiet Room',    120,  4.500),
    ('Quiet Room',    240,  8.000),
    ('Meeting Room',   60,  4.000),
    ('Meeting Room',  120,  7.000),
    ('Meeting Room',  240, 12.000),
    ('Training Room',  60,  3.000),
    ('Training Room', 120,  5.500),
    ('Training Room', 240, 10.000),
    ('Closed Room',    60,  2.000),
    ('Closed Room',   120,  3.500),
    ('Closed Room',   240,  6.000)
) AS d(room_name, minutes, price)
JOIN rooms r ON lower(r.name) = lower(d.room_name);

-- 6. Sample reservations (times are relative to now())
-- Step 6a: describe them in a temporary table
CREATE TEMP TABLE seed_res (
    id            uuid,
    email         text,
    room_name     text,
    minutes       integer,
    purpose       text,
    start_time    timestamptz,
    status        text,
    chair_numbers integer[]
) ON COMMIT DROP;

INSERT INTO seed_res VALUES
    -- R1: pending payment, tomorrow 10:00, Quiet Room chair 1
    ('00000000-0000-0000-0000-000000000001', 'student@test.com',      'Quiet Room',    120, 'personal_revision',
        date_trunc('day', now()) + interval '1 day 10 hours', 'pending_payment', ARRAY[1]),
    -- R2: confirmed and paid, tomorrow 10:00, Quiet Room chair 2
    ('00000000-0000-0000-0000-000000000002', 'developer@test.com',    'Quiet Room',    240, 'personal_work',
        date_trunc('day', now()) + interval '1 day 10 hours', 'confirmed',       ARRAY[2]),
    -- R3: cancelled, tomorrow 10:00, Quiet Room chair 3 (chair 3 must stay GREEN)
    ('00000000-0000-0000-0000-000000000003', 'school@test.com',       'Quiet Room',     60, 'personal_revision',
        date_trunc('day', now()) + interval '1 day 10 hours', 'cancelled',       ARRAY[3]),
    -- R4: past, confirmed and paid, yesterday 15:00 (shows as completed)
    ('00000000-0000-0000-0000-000000000004', 'entrepreneur@test.com', 'Meeting Room',   60, 'meeting',
        date_trunc('day', now()) - interval '1 day' + interval '15 hours', 'confirmed', ARRAY[1]),
    -- R5: group reservation, 6 chairs, in 2 days at 09:00, pending payment
    ('00000000-0000-0000-0000-000000000005', 'entrepreneur@test.com', 'Training Room', 120, 'group_training',
        date_trunc('day', now()) + interval '2 days 9 hours', 'pending_payment', ARRAY[1,2,3,4,5,6]),
    -- R6: running right now (started at the beginning of this hour), 2 chairs, YELLOW
    ('00000000-0000-0000-0000-000000000006', 'student@test.com',      'Training Room', 120, 'personal_work',
        date_trunc('hour', now()), 'confirmed', ARRAY[7,8]);

-- Step 6b: insert the reservations with price snapshots
INSERT INTO reservations (
    id, customer_id, room_id, duration_option_id, purpose,
    start_time, end_time, status,
    duration_minutes, price_per_chair, chairs_count, total_amount,
    payment_status, paid_at, cancelled_at)
SELECT
    s.id, u.id, r.id, o.id, s.purpose,
    s.start_time,
    s.start_time + o.duration_minutes * interval '1 minute',
    s.status,
    o.duration_minutes,
    o.price_per_chair,
    cardinality(s.chair_numbers),
    o.price_per_chair * cardinality(s.chair_numbers),
    CASE WHEN s.status = 'confirmed' THEN 'paid' ELSE 'unpaid' END,
    CASE WHEN s.status = 'confirmed' THEN LEAST(now(), s.start_time) END,
    CASE WHEN s.status = 'cancelled' THEN now() END
FROM seed_res s
JOIN users u                   ON u.email = s.email
JOIN rooms r                   ON lower(r.name) = lower(s.room_name)
JOIN room_duration_options o   ON o.room_id = r.id
                              AND o.duration_minutes = s.minutes
                              AND o.is_active;

-- Step 6c: link the chairs (triggers fill reserved_during and is_blocking)
INSERT INTO reservation_chairs (reservation_id, chair_id, room_id)
SELECT s.id, c.id, c.room_id
FROM seed_res s
JOIN rooms r  ON lower(r.name) = lower(s.room_name)
JOIN chairs c ON c.room_id = r.id
             AND c.chair_number = ANY (s.chair_numbers);

COMMIT;

-- ============================================================
-- 7. VERIFICATION (run each query alone: select it, then run)
-- ============================================================

-- 7a. Counts per table
SELECT 'equipment' AS tbl, count(*) FROM equipment
UNION ALL SELECT 'rooms',                  count(*) FROM rooms
UNION ALL SELECT 'room_equipment',         count(*) FROM room_equipment
UNION ALL SELECT 'chairs',                 count(*) FROM chairs
UNION ALL SELECT 'room_duration_options',  count(*) FROM room_duration_options
UNION ALL SELECT 'reservations',           count(*) FROM reservations
UNION ALL SELECT 'reservation_chairs',     count(*) FROM reservation_chairs;

-- 7b. Reservations with effective status
SELECT u.email, rm.name AS room, r.purpose, r.start_time, r.end_time,
       r.status, r.effective_status, r.chairs_count, r.total_amount
FROM reservations_with_status r
JOIN users u  ON u.id = r.customer_id
JOIN rooms rm ON rm.id = r.room_id
ORDER BY r.start_time;

-- 7c. Chairs per room
SELECT r.name, r.is_active, r.capacity, count(c.id) AS chairs
FROM rooms r
LEFT JOIN chairs c ON c.room_id = r.id
GROUP BY r.id, r.name, r.is_active, r.capacity
ORDER BY r.name;