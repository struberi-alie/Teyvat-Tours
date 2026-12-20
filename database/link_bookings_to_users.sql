USE teyvat_tours_db;

ALTER TABLE booking_requests
    ADD COLUMN user_id INT NULL AFTER booking_id,
    ADD CONSTRAINT fk_booking_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE SET NULL;