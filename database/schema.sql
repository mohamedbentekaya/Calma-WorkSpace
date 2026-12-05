-- Calma WorkSpace — PostgreSQL schema (FINAL, requires PostgreSQL 13+)
BEGIN;

CREATE EXTENSION IF NOT EXISTS btree_gist;

-- ============================================================
-- Better Auth core tables (snake_case, plural, UUID ids)
-- Requires Better Auth modelName/fields mapping + role/profile_category additionalFields
-- ============================================================
CREATE TABLE users (
    id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    name             text        NOT NULL,
    email            text        NOT NULL,
    email_verified   boolean     NOT NULL DEFAULT false,
    image            text,
    role             text        NOT NULL DEFAULT 'customer',
    profile_category text,
    created_at       timestamptz NOT NULL DEFAULT now(),
    updated_at       timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT users_email_key UNIQUE (email),
    CONSTRAINT users_role_check
        CHECK (role IN ('customer', 'manager', 'monitoring_agent', 'payment_agent')),
    CONSTRAINT users_profile_category_check
        CHECK (profile_category IS NULL OR profile_category IN
               ('student', 'secondary_school_student', 'developer', 'entrepreneur')),
    CONSTRAINT users_customer_category_check
        CHECK (role <> 'customer' OR profile_category IS NOT NULL)
);

CREATE TABLE sessions (
    id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token       text        NOT NULL,
    expires_at  timestamptz NOT NULL,
    ip_address  text,
    user_agent  text,
    created_at  timestamptz NOT NULL DEFAULT now(),
    updated_at  timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT sessions_token_key UNIQUE (token)
);
CREATE INDEX sessions_user_id_idx ON sessions (user_id);

CREATE TABLE accounts (
    id                       uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                  uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    account_id               text        NOT NULL,
    provider_id              text        NOT NULL,
    access_token             text,
    refresh_token            text,
    id_token                 text,
    access_token_expires_at  timestamptz,
    refresh_token_expires_at timestamptz,
    scope                    text,
    password                 text,
    created_at               timestamptz NOT NULL DEFAULT now(),
    updated_at               timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX accounts_user_id_idx ON accounts (user_id);

CREATE TABLE verifications (
    id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    identifier  text        NOT NULL,
    value       text        NOT NULL,
    expires_at  timestamptz NOT NULL,
    created_at  timestamptz NOT NULL DEFAULT now(),
    updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX verifications_identifier_idx ON verifications (identifier);

-- ============================================================
-- Rooms, duration options, equipment
-- ============================================================
CREATE TABLE rooms (
    id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    name           text        NOT NULL,
    room_type      text        NOT NULL,
    description    text,
    rows_count     integer     NOT NULL CHECK (rows_count > 0),
    chairs_per_row integer     NOT NULL CHECK (chairs_per_row > 0),
    capacity       integer     GENERATED ALWAYS AS (rows_count * chairs_per_row) STORED,
    is_active      boolean     NOT NULL DEFAULT true,
    created_at     timestamptz NOT NULL DEFAULT now(),
    updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX rooms_name_key ON rooms (lower(name));

-- Per-room fixed durations with a price PER CHAIR (TND). Managed by the payment agent.
CREATE TABLE room_duration_options (
    id               uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id          uuid          NOT NULL REFERENCES rooms (id) ON DELETE CASCADE,
    duration_minutes integer       NOT NULL CHECK (duration_minutes > 0),
    price_per_chair  numeric(10,3) NOT NULL CHECK (price_per_chair >= 0),
    is_active        boolean       NOT NULL DEFAULT true,
    created_at       timestamptz   NOT NULL DEFAULT now(),
    updated_at       timestamptz   NOT NULL DEFAULT now(),
    CONSTRAINT room_duration_options_id_room_key UNIQUE (id, room_id)
);
CREATE UNIQUE INDEX room_duration_options_active_key
    ON room_duration_options (room_id, duration_minutes) WHERE is_active;
CREATE INDEX room_duration_options_room_id_idx ON room_duration_options (room_id);

CREATE TABLE equipment (
    id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    name       text        NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX equipment_name_key ON equipment (lower(name));

CREATE TABLE room_equipment (
    room_id      uuid NOT NULL REFERENCES rooms (id)     ON DELETE CASCADE,
    equipment_id uuid NOT NULL REFERENCES equipment (id) ON DELETE CASCADE,
    PRIMARY KEY (room_id, equipment_id)
);
CREATE INDEX room_equipment_equipment_id_idx ON room_equipment (equipment_id);

-- ============================================================
-- Chairs (generated from the room grid; deactivated, never deleted)
-- ============================================================
CREATE TABLE chairs (
    id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id       uuid        NOT NULL REFERENCES rooms (id) ON DELETE RESTRICT,
    row_number    integer     NOT NULL CHECK (row_number > 0),
    column_number integer     NOT NULL CHECK (column_number > 0),
    chair_number  integer     CHECK (chair_number > 0),
    is_active     boolean     NOT NULL DEFAULT true,
    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_at    timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT chairs_id_room_key UNIQUE (id, room_id),
    CONSTRAINT chairs_room_position_key
        UNIQUE (room_id, row_number, column_number) DEFERRABLE INITIALLY DEFERRED,
    CONSTRAINT chairs_room_number_key
        UNIQUE (room_id, chair_number) DEFERRABLE INITIALLY DEFERRED,
    CONSTRAINT chairs_active_has_number_check
        CHECK (NOT is_active OR chair_number IS NOT NULL)
);

-- ============================================================
-- Reservations (price snapshot + cash payment flag)
-- stored status: pending_payment | confirmed | cancelled
-- 'completed' is derived (see view reservations_with_status)
-- ============================================================
CREATE TABLE reservations (
    id                 uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id        uuid          NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    room_id            uuid          NOT NULL REFERENCES rooms (id) ON DELETE RESTRICT,
    duration_option_id uuid          NOT NULL,
    purpose            text          NOT NULL,
    start_time         timestamptz   NOT NULL,
    end_time           timestamptz   NOT NULL,
    status             text          NOT NULL DEFAULT 'pending_payment',

    -- snapshots, calculated by the backend at creation; later price edits never touch them
    duration_minutes   integer       NOT NULL,
    price_per_chair    numeric(10,3) NOT NULL,
    chairs_count       integer       NOT NULL,
    total_amount       numeric(10,3) NOT NULL,

    -- cash payment, recorded by the payment agent
    payment_status     text          NOT NULL DEFAULT 'unpaid',
    paid_at            timestamptz,

    cancelled_at       timestamptz,
    created_at         timestamptz   NOT NULL DEFAULT now(),
    updated_at         timestamptz   NOT NULL DEFAULT now(),

    CONSTRAINT reservations_id_room_key UNIQUE (id, room_id),
    -- the chosen option must belong to the reservation's room
    CONSTRAINT reservations_duration_option_fkey
        FOREIGN KEY (duration_option_id, room_id)
        REFERENCES room_duration_options (id, room_id) ON DELETE RESTRICT,
    CONSTRAINT reservations_purpose_check
        CHECK (purpose IN ('personal_revision', 'personal_work', 'meeting', 'group_training')),
    CONSTRAINT reservations_status_check
        CHECK (status IN ('pending_payment', 'confirmed', 'cancelled')),
    CONSTRAINT reservations_payment_status_check
        CHECK (payment_status IN ('unpaid', 'paid')),
    CONSTRAINT reservations_duration_check
        CHECK (duration_minutes > 0
           AND end_time - start_time = duration_minutes * interval '1 minute'),
    CONSTRAINT reservations_price_check
        CHECK (price_per_chair >= 0 AND chairs_count > 0
           AND total_amount = price_per_chair * chairs_count),
    CONSTRAINT reservations_status_payment_check CHECK (
        (status = 'pending_payment' AND payment_status = 'unpaid' AND paid_at IS NULL) OR
        (status = 'confirmed'       AND payment_status = 'paid'   AND paid_at IS NOT NULL) OR
        (status = 'cancelled'       AND payment_status = 'unpaid' AND paid_at IS NULL)
    ),
    CONSTRAINT reservations_cancelled_at_check
        CHECK ((status = 'cancelled') = (cancelled_at IS NOT NULL))
);
CREATE INDEX reservations_customer_start_idx ON reservations (customer_id, start_time DESC);
CREATE INDEX reservations_room_start_idx     ON reservations (room_id, start_time);
CREATE INDEX reservations_start_time_idx     ON reservations (start_time);

-- Effective status: cancelled stays cancelled; otherwise completed once end_time has passed
CREATE VIEW reservations_with_status AS
SELECT r.*,
       CASE
           WHEN r.status = 'cancelled' THEN 'cancelled'
           WHEN r.end_time <= now()    THEN 'completed'
           ELSE r.status
       END AS effective_status
FROM reservations r;

-- ============================================================
-- Reservation chairs (group reservation = 1 reservation + N chairs)
-- Links are immutable: change chairs with DELETE + INSERT inside one transaction.
-- reserved_during / is_blocking are maintained by triggers; the app never writes them.
-- ============================================================
CREATE TABLE reservation_chairs (
    reservation_id  uuid        NOT NULL,
    chair_id        uuid        NOT NULL,
    room_id         uuid        NOT NULL,
    reserved_during tstzrange   NOT NULL,
    is_blocking     boolean     NOT NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (reservation_id, chair_id),
    -- chair and reservation must belong to the same room
    FOREIGN KEY (reservation_id, room_id)
        REFERENCES reservations (id, room_id) ON DELETE CASCADE,
    FOREIGN KEY (chair_id, room_id)
        REFERENCES chairs (id, room_id) ON DELETE RESTRICT,
    -- no two non-cancelled reservations may overlap on the same chair ([start, end) ranges)
    CONSTRAINT reservation_chairs_no_overlap
        EXCLUDE USING gist (chair_id WITH =, reserved_during WITH &&)
        WHERE (is_blocking)
);
CREATE INDEX reservation_chairs_chair_id_idx ON reservation_chairs (chair_id);

-- ============================================================
-- Triggers
-- ============================================================

-- updated_at maintenance (convenience only; no integrity role)
CREATE FUNCTION set_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END $$;

CREATE TRIGGER rooms_set_updated_at                 BEFORE UPDATE ON rooms
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER room_duration_options_set_updated_at BEFORE UPDATE ON room_duration_options
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER chairs_set_updated_at                BEFORE UPDATE ON chairs
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER reservations_set_updated_at          BEFORE UPDATE ON reservations
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Cancellation and payment rules
--  * cancelled is terminal: no reopening, no payment changes
--  * cancel only while unpaid AND before start_time (cancelled_at is set here)
--  * changing payment_status derives status and paid_at:
--      paid   -> confirmed,       paid_at = now()
--      unpaid -> pending_payment, paid_at = NULL
-- Role checks (who may do this) are enforced by the backend.
CREATE FUNCTION reservations_apply_rules() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    -- 1. cancelled reservations are terminal
    IF OLD.status = 'cancelled' THEN
        IF NEW.status <> 'cancelled' THEN
            RAISE EXCEPTION 'A cancelled reservation cannot be reopened'
                USING ERRCODE = 'check_violation';
        END IF;
        IF NEW.payment_status IS DISTINCT FROM OLD.payment_status THEN
            RAISE EXCEPTION 'Payment status cannot be changed on a cancelled reservation'
                USING ERRCODE = 'check_violation';
        END IF;
        RETURN NEW;
    END IF;

    -- 2. cancellation
    IF NEW.status = 'cancelled' THEN
        IF OLD.payment_status = 'paid' THEN
            RAISE EXCEPTION 'A paid reservation cannot be cancelled'
                USING ERRCODE = 'check_violation';
        END IF;
        IF now() >= OLD.start_time THEN
            RAISE EXCEPTION 'A reservation cannot be cancelled after its start time'
                USING ERRCODE = 'check_violation';
        END IF;
        NEW.cancelled_at := COALESCE(NEW.cancelled_at, now());
        RETURN NEW;
    END IF;

    -- 3. payment checkbox (reversible)
    IF NEW.payment_status IS DISTINCT FROM OLD.payment_status THEN
        IF NEW.payment_status = 'paid' THEN
            NEW.status  := 'confirmed';
            NEW.paid_at := now();
        ELSE
            NEW.status  := 'pending_payment';
            NEW.paid_at := NULL;
        END IF;
    END IF;

    RETURN NEW;
END $$;

CREATE TRIGGER reservations_apply_rules
    BEFORE UPDATE ON reservations
    FOR EACH ROW
    WHEN (OLD.status         IS DISTINCT FROM NEW.status
       OR OLD.payment_status IS DISTINCT FROM NEW.payment_status)
    EXECUTE FUNCTION reservations_apply_rules();

-- Fill reserved_during / is_blocking on insert; only active chairs can be booked
CREATE FUNCTION reservation_chairs_before_insert() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
    r            reservations%ROWTYPE;
    chair_active boolean;
BEGIN
    SELECT * INTO r FROM reservations WHERE id = NEW.reservation_id FOR SHARE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Reservation % does not exist', NEW.reservation_id
            USING ERRCODE = 'foreign_key_violation';
    END IF;

    -- FOR SHARE also blocks a concurrent deactivation of this chair
    SELECT is_active INTO chair_active FROM chairs WHERE id = NEW.chair_id FOR SHARE;
    IF chair_active IS DISTINCT FROM true THEN
        RAISE EXCEPTION 'Chair % does not exist or is not active', NEW.chair_id
            USING ERRCODE = 'check_violation';
    END IF;

    NEW.reserved_during := tstzrange(r.start_time, r.end_time, '[)');
    NEW.is_blocking     := (r.status <> 'cancelled');
    RETURN NEW;
END $$;

CREATE TRIGGER reservation_chairs_before_insert BEFORE INSERT ON reservation_chairs
    FOR EACH ROW EXECUTE FUNCTION reservation_chairs_before_insert();

-- Links are immutable. The only UPDATE allowed is the database's own sync of
-- reserved_during / is_blocking (it runs inside another trigger, depth >= 2).
CREATE FUNCTION reservation_chairs_forbid_update() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.reservation_id IS DISTINCT FROM OLD.reservation_id
       OR NEW.chair_id    IS DISTINCT FROM OLD.chair_id
       OR NEW.room_id     IS DISTINCT FROM OLD.room_id THEN
        RAISE EXCEPTION 'reservation_chairs links are immutable; use DELETE and INSERT in a transaction'
            USING ERRCODE = 'check_violation';
    END IF;
    IF pg_trigger_depth() < 2 THEN
        RAISE EXCEPTION 'reservation_chairs is maintained by the database; use DELETE and INSERT in a transaction'
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END $$;

CREATE TRIGGER reservation_chairs_forbid_update BEFORE UPDATE ON reservation_chairs
    FOR EACH ROW EXECUTE FUNCTION reservation_chairs_forbid_update();

-- Keep reservation_chairs in sync when a reservation is cancelled or its times change
CREATE FUNCTION reservations_sync_chairs() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    UPDATE reservation_chairs
       SET reserved_during = tstzrange(NEW.start_time, NEW.end_time, '[)'),
           is_blocking     = (NEW.status <> 'cancelled')
     WHERE reservation_id = NEW.id;
    RETURN NULL;
END $$;

CREATE TRIGGER reservations_sync_chairs
    AFTER UPDATE ON reservations
    FOR EACH ROW
    WHEN (OLD.status     IS DISTINCT FROM NEW.status
       OR OLD.start_time IS DISTINCT FROM NEW.start_time
       OR OLD.end_time   IS DISTINCT FROM NEW.end_time)
    EXECUTE FUNCTION reservations_sync_chairs();

-- chairs_count must equal the number of linked chairs (checked at commit).
-- Also guarantees every reservation has at least one chair (chairs_count > 0).
CREATE FUNCTION reservations_check_chairs_count() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
    rid      uuid;
    expected integer;
    linked   integer;
BEGIN
    IF TG_TABLE_NAME = 'reservations' THEN
        rid := NEW.id;
    ELSIF TG_OP = 'DELETE' THEN
        rid := OLD.reservation_id;
    ELSE
        rid := NEW.reservation_id;
    END IF;

    SELECT chairs_count INTO expected FROM reservations WHERE id = rid;
    IF NOT FOUND THEN
        RETURN NULL;  -- reservation itself was deleted
    END IF;

    SELECT count(*) INTO linked FROM reservation_chairs WHERE reservation_id = rid;
    IF linked <> expected THEN
        RAISE EXCEPTION 'Reservation % declares % chairs but has % linked', rid, expected, linked
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NULL;
END $$;

CREATE CONSTRAINT TRIGGER reservations_check_chairs_count
    AFTER INSERT OR UPDATE OF chairs_count ON reservations
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION reservations_check_chairs_count();

-- reservation_chairs links are immutable, so only INSERT and DELETE need checking
CREATE CONSTRAINT TRIGGER reservation_chairs_check_chairs_count
    AFTER INSERT OR DELETE ON reservation_chairs
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION reservations_check_chairs_count();

-- Never deactivate a chair that has a current or future non-cancelled reservation
CREATE FUNCTION chairs_prevent_deactivation_when_booked() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    PERFORM 1 FROM chairs WHERE id = OLD.id FOR UPDATE;  -- serialize with concurrent bookings
    IF EXISTS (
        SELECT 1 FROM reservation_chairs rc
         WHERE rc.chair_id = OLD.id
           AND rc.is_blocking
           AND upper(rc.reserved_during) > now()
    ) THEN
        RAISE EXCEPTION 'Chair % has current or future reservations and cannot be removed', OLD.id
            USING ERRCODE = 'restrict_violation';
    END IF;
    RETURN NEW;
END $$;

CREATE TRIGGER chairs_prevent_deactivation
    BEFORE UPDATE OF is_active ON chairs
    FOR EACH ROW
    WHEN (OLD.is_active AND NOT NEW.is_active)
    EXECUTE FUNCTION chairs_prevent_deactivation_when_booked();

COMMIT;