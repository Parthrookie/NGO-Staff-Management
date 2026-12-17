-- A staff member can have only one active attendance session.
CREATE UNIQUE INDEX unique_active_attendance_per_user
ON Attendance(userId)
WHERE clockOut IS NULL;

-- Clock-out must be later than clock-in.
CREATE TRIGGER validate_attendance_insert
BEFORE INSERT ON Attendance
FOR EACH ROW
WHEN NEW.clockOut IS NOT NULL
AND NEW.clockOut <= NEW.clockIn
BEGIN
    SELECT RAISE(ABORT, 'Clock-out must be after clock-in');
END;

CREATE TRIGGER validate_attendance_update
BEFORE UPDATE OF clockIn, clockOut ON Attendance
FOR EACH ROW
WHEN NEW.clockOut IS NOT NULL
AND NEW.clockOut <= NEW.clockIn
BEGIN
    SELECT RAISE(ABORT, 'Clock-out must be after clock-in');
END;