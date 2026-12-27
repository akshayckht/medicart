CREATE FUNCTION set_updated_at() RETURNS trigger
    LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at
:= now();
RETURN NEW;
END;
$$;


--one row is one person who can log in
CREATE TABLE app_user
(
    id                           uuid PRIMARY KEY      DEFAULT uuidv7(),
    full_name                    varchar(100) NOT NULL,
    email                        varchar(254) NOT NULL,
    email_verified_at            timestamptz,
    mobile                       varchar(10),
    mobile_verified_at           timestamptz,
    password_hash                varchar(100),
    google_subject               varchar(255) UNIQUE,
    status                       varchar(20)  NOT NULL DEFAULT 'ACTIVE',
    must_change_password         boolean      NOT NULL DEFAULT false,
    temp_password_expires_at     timestamptz,
    failed_login_count           smallint     NOT NULL DEFAULT 0,
    locked_until                 timestamptz,
    last_login_at                timestamptz,
    pharmacy_registration_number varchar(30),
    qualification                varchar(50),
    created_at                   timestamptz  NOT NULL DEFAULT now(),
    updated_at                   timestamptz  NOT NULL DEFAULT now(),


    CONSTRAINT ck_app_user_status CHECK (status IN ('PENDING_VERIFICATION', 'ACTIVE', 'BLOCKED')),
    CONSTRAINT ck_app_user_email CHECK (email = btrim(email) AND position('@' IN email) > 1),
    CONSTRAINT ck_app_user_mobile CHECK (mobile ~ '^[6-9][0-9]{9}$'
) ,
    CONSTRAINT ck_app_user_verified_needs_mobile CHECK (mobile_verified_at IS NULL OR mobile IS NOT NULL),
    -- Every account has at least one way to log in
    CONSTRAINT ck_app_user_can_log_in CHECK (password_hash IS NOT NULL OR google_subject IS NOT NULL),
    -- Both pharmacist fields or neither. A CHECK sees one row of one table, so the rules
    -- that also need the role are checked in Java when a role is granted (D30):
    -- a pharmacist has both fields; staff have a password; Google sign-in never creates staff.
    CONSTRAINT ck_app_user_pharmacist_fields CHECK ((pharmacy_registration_number IS NULL) = (qualification IS NULL)),
    CONSTRAINT ck_app_user_failed_logins CHECK (failed_login_count >= 0)
);
CREATE UNIQUE INDEX uq_app_user_email_ci ON app_user (lower(email));
CREATE UNIQUE INDEX uq_app_user_verified_mobile ON app_user (mobile) WHERE mobile_verified_at IS NOT NULL;
CREATE INDEX ix_app_user_status ON app_user (status);
CREATE TRIGGER trg_app_user_updated_at
    BEFORE UPDATE
    ON app_user
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();


-- One row is one role.
CREATE TABLE role
(
    id         smallint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name       varchar(20) NOT NULL
        CONSTRAINT uq_role_name UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT ck_role_name CHECK (name ~ '^[A-Z][A-Z_]*$'
)
    );


INSERT INTO role (name)
VALUES ('CUSTOMER'),
       ('PHARMACIST'),
       ('ADMIN');

-- One row is one role held by one user (many-to-many).
CREATE TABLE user_role
(
    user_id uuid     NOT NULL
        CONSTRAINT fk_user_role_user REFERENCES app_user (id),
    role_id smallint NOT NULL
        CONSTRAINT fk_user_role_role REFERENCES role (id),
    CONSTRAINT pk_user_role PRIMARY KEY (user_id, role_id)
);


-- One row is one saved delivery address (max 5 per customer, enforced in Java).
CREATE TABLE address
(
    id             uuid PRIMARY KEY      DEFAULT uuidv7(),
    customer_id    uuid         NOT NULL
        CONSTRAINT fk_address_customer REFERENCES app_user (id),
    recipient_name varchar(100) NOT NULL,
    mobile         varchar(10)  NOT NULL,
    address_line   varchar(200) NOT NULL,
    landmark       varchar(100),
    city           varchar(60)  NOT NULL,
    state          varchar(60)  NOT NULL,
    pincode        char(6)      NOT NULL,
    address_type   varchar(10)  NOT NULL DEFAULT 'HOME',
    is_default     boolean      NOT NULL DEFAULT false,
    created_at     timestamptz  NOT NULL DEFAULT now(),
    updated_at     timestamptz  NOT NULL DEFAULT now(),

    CONSTRAINT ck_address_pincode CHECK (pincode ~ '^[1-9][0-9]{5}$'
) ,
    CONSTRAINT ck_address_mobile  CHECK (mobile ~ '^[6-9][0-9]{9}$'),
    CONSTRAINT ck_address_type    CHECK (address_type IN ('HOME', 'WORK', 'OTHER'))
);
CREATE INDEX ix_address_customer ON address (customer_id);
CREATE UNIQUE INDEX uq_address_one_default ON address (customer_id) WHERE is_default;
CREATE TRIGGER trg_address_updated_at
    BEFORE UPDATE
    ON address
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- One row is one login session on one device.
CREATE TABLE refresh_token
(
    id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id       uuid         NOT NULL
        CONSTRAINT fk_refresh_token_user REFERENCES app_user (id),
    token_hash    varchar(100) NOT NULL
        CONSTRAINT uq_refresh_token_hash UNIQUE,
    device_info   varchar(200),
    expires_at    timestamptz  NOT NULL,
    revoked_at    timestamptz,
    revoke_reason varchar(20),
    created_at    timestamptz  NOT NULL DEFAULT now(),

    CONSTRAINT ck_refresh_token_revoke_reason CHECK (revoke_reason IN
                                                     ('LOGOUT', 'ROTATED', 'PASSWORD_CHANGED', 'USER_BLOCKED',
                                                      'REUSE_DETECTED')),
    CONSTRAINT ck_refresh_token_revoked CHECK ((revoked_at IS NULL) = (revoke_reason IS NULL))
);

CREATE INDEX ix_refresh_token_user ON refresh_token (user_id);
