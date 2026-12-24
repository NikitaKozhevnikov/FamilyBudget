BEGIN;
CREATE TABLE user_system (
    user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    login VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    user_name VARCHAR(50) NOT NULL,
    date_of_creation DATE NOT NULL DEFAULT CURRENT_DATE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    user_password VARCHAR(100) NOT NULL
);



CREATE TABLE currency (
    currency_id CHAR(3) PRIMARY KEY,
    currency_name VARCHAR(100) NOT NULL,
    central_bank_link TEXT,

    CONSTRAINT ck_currency_code
        CHECK (currency_id ~ '^[A-Z]{3}$')
);



CREATE TABLE group_system (
    group_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    group_name VARCHAR(50) NOT NULL,
    description TEXT,
    date_of_creation DATE NOT NULL DEFAULT CURRENT_DATE,
    currency_id CHAR(3) NOT NULL,

    CONSTRAINT fk_group_currency
        FOREIGN KEY (currency_id)
        REFERENCES currency(currency_id)
        ON DELETE RESTRICT
);



CREATE TABLE role_system (
    role_id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL
);



CREATE TABLE permission_system (
    permission_id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    description TEXT
);



CREATE TABLE role_permission (
    role_permission_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    role_id SMALLINT NOT NULL,
    permission_id SMALLINT NOT NULL,

    CONSTRAINT fk_role_permission_role
        FOREIGN KEY (role_id)
        REFERENCES role_system(role_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_role_permission_permission
        FOREIGN KEY (permission_id)
        REFERENCES permission_system(permission_id)
        ON DELETE RESTRICT,

    CONSTRAINT uq_role_permission
        UNIQUE (role_id, permission_id)
);



CREATE TABLE group_member (
    group_member_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    date_of_joining DATE NOT NULL DEFAULT CURRENT_DATE,
    group_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    role_permission_id BIGINT NOT NULL,
    is_owner BOOLEAN NOT NULL DEFAULT FALSE,

    CONSTRAINT fk_group_member_group
        FOREIGN KEY (group_id)
        REFERENCES group_system(group_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_group_member_user
        FOREIGN KEY (user_id)
        REFERENCES user_system(user_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_group_member_role_permission
        FOREIGN KEY (role_permission_id)
        REFERENCES role_permission(role_permission_id)
        ON DELETE RESTRICT,

    CONSTRAINT uq_group_user
        UNIQUE (group_id, user_id)
);



CREATE TABLE account (
    account_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    account_name VARCHAR(150) NOT NULL,
    initial_balance DECIMAL(15,2) NOT NULL DEFAULT 0,
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    group_id BIGINT NOT NULL,
    currency_id CHAR(3) NOT NULL,

    CONSTRAINT ck_account_balance
        CHECK (initial_balance >= 0),

    CONSTRAINT fk_account_group
        FOREIGN KEY (group_id)
        REFERENCES group_system(group_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_account_currency
        FOREIGN KEY (currency_id)
        REFERENCES currency(currency_id)
        ON DELETE RESTRICT
);



CREATE TABLE category (
    category_id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_name VARCHAR(30) NOT NULL,
    is_system BOOLEAN NOT NULL DEFAULT TRUE,
    group_id BIGINT,

    CONSTRAINT fk_category_group
        FOREIGN KEY (group_id)
        REFERENCES group_system(group_id)
        ON DELETE RESTRICT
);

CREATE TABLE type (
    type_id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    type_name VARCHAR(30) NOT NULL,
    is_system BOOLEAN NOT NULL DEFAULT TRUE,
    group_id BIGINT,

    CONSTRAINT fk_type_group
        FOREIGN KEY (group_id)
        REFERENCES group_system(group_id)
        ON DELETE RESTRICT
);



CREATE TABLE transaction_system (
    transaction_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    amount DECIMAL(15,2) NOT NULL,
    transaction_comment TEXT,
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    time_of_creation TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    account_id BIGINT NOT NULL,
    created_by BIGINT NOT NULL,
    category_id SMALLINT NOT NULL,
    type_id SMALLINT NOT NULL,
    currency_id CHAR(3) NOT NULL,

    CONSTRAINT ck_transaction_amount
        CHECK (amount > 0),

    CONSTRAINT fk_transaction_account
        FOREIGN KEY (account_id)
        REFERENCES account(account_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_transaction_user
        FOREIGN KEY (created_by)
        REFERENCES user_system(user_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_transaction_category
        FOREIGN KEY (category_id)
        REFERENCES category(category_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_transaction_type
        FOREIGN KEY (type_id)
        REFERENCES type(type_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_transaction_currency
        FOREIGN KEY (currency_id)
        REFERENCES currency(currency_id)
        ON DELETE RESTRICT
);



CREATE TABLE goal (
    goal_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    goal_name VARCHAR(50) NOT NULL,
    goal_comment TEXT,
    date_of_start DATE NOT NULL DEFAULT CURRENT_DATE,
    planned_date_of_finish DATE,
    actual_date_of_finish DATE,
    amount DECIMAL(15,2) NOT NULL,
    planned_payment_amount DECIMAL(15,2),
    payment_period VARCHAR(50),
    group_id BIGINT NOT NULL,
    currency_id CHAR(3) NOT NULL,
    created_by BIGINT NOT NULL,

    CONSTRAINT ck_goal_amount
        CHECK (amount > 0),

    CONSTRAINT ck_planned_payment
        CHECK (
            planned_payment_amount IS NULL
            OR planned_payment_amount > 0
        ),

    CONSTRAINT ck_goal_planned_date
        CHECK (planned_date_of_finish IS NULL OR planned_date_of_finish >= date_of_start),

    CONSTRAINT ck_goal_actual_date
        CHECK (actual_date_of_finish IS NULL OR actual_date_of_finish >= date_of_start),

    CONSTRAINT fk_goal_group
        FOREIGN KEY (group_id)
        REFERENCES group_system(group_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_goal_currency
        FOREIGN KEY (currency_id)
        REFERENCES currency(currency_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_goal_user
        FOREIGN KEY (created_by)
        REFERENCES user_system(user_id)
        ON DELETE RESTRICT
);



CREATE TABLE goal_contribution (
    goal_contribution_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    amount DECIMAL(15,2) NOT NULL,
    time_of_contribution TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    goal_id BIGINT NOT NULL,
    group_member_id BIGINT NOT NULL,
    currency_id CHAR(3) NOT NULL,
    transaction_id BIGINT UNIQUE,
    account_id BIGINT NOT NULL,

    CONSTRAINT ck_contribution_amount
        CHECK (amount > 0),

    CONSTRAINT fk_contribution_goal
        FOREIGN KEY (goal_id)
        REFERENCES goal(goal_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_contribution_member
        FOREIGN KEY (group_member_id)
        REFERENCES group_member(group_member_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_contribution_currency
        FOREIGN KEY (currency_id)
        REFERENCES currency(currency_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_contribution_transaction
        FOREIGN KEY (transaction_id)
        REFERENCES transaction_system(transaction_id)
        ON DELETE SET NULL,

    CONSTRAINT fk_contribution_account
        FOREIGN KEY (account_id)
        REFERENCES account(account_id)
        ON DELETE RESTRICT
);



CREATE INDEX idx_group_currency
    ON group_system(currency_id);

CREATE INDEX idx_group_member_user
    ON group_member(user_id);

CREATE INDEX idx_group_member_role_permission
    ON group_member(role_permission_id);

CREATE INDEX idx_account_group
    ON account(group_id);

CREATE INDEX idx_category_group
    ON category(group_id);

CREATE INDEX idx_type_group
    ON type(group_id);

CREATE INDEX idx_transaction_account
    ON transaction_system(account_id);

CREATE INDEX idx_transaction_user
    ON transaction_system(created_by);

CREATE INDEX idx_transaction_category
    ON transaction_system(category_id);

CREATE INDEX idx_transaction_type
    ON transaction_system(type_id);

CREATE INDEX idx_goal_group
    ON goal(group_id);

CREATE INDEX idx_goal_user
    ON goal(created_by);

CREATE INDEX idx_contribution_goal
    ON goal_contribution(goal_id);

CREATE INDEX idx_contribution_member
    ON goal_contribution(group_member_id);

CREATE INDEX idx_contribution_account
    ON goal_contribution(account_id);

COMMIT;
