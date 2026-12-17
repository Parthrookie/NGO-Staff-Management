CREATE TRIGGER validate_shift_insert
BEFORE INSERT ON Shift
FOR EACH ROW
WHEN NEW.endsAt <= NEW.startsAt
BEGIN
    SELECT RAISE(ABORT, 'Shift end time must be after start time');
END;

CREATE TRIGGER validate_shift_update
BEFORE UPDATE OF startsAt, endsAt ON Shift
FOR EACH ROW
WHEN NEW.endsAt <= NEW.startsAt
BEGIN
    SELECT RAISE(ABORT, 'Shift end time must be after start time');
END;

CREATE TRIGGER prevent_shift_overlap_insert
BEFORE INSERT ON Shift
FOR EACH ROW
WHEN NEW.status != 'CANCELLED'
AND EXISTS (
    SELECT 1 FROM Shift
    WHERE userId = NEW.userId
      AND status != 'CANCELLED'
      AND startsAt < NEW.endsAt
      AND endsAt > NEW.startsAt
)
BEGIN
    SELECT RAISE(ABORT, 'Staff member already has an overlapping shift');
END;

CREATE TRIGGER prevent_shift_overlap_update
BEFORE UPDATE OF userId, startsAt, endsAt, status ON Shift
FOR EACH ROW
WHEN NEW.status != 'CANCELLED'
AND EXISTS (
    SELECT 1 FROM Shift
    WHERE userId = NEW.userId
      AND id != NEW.id
      AND status != 'CANCELLED'
      AND startsAt < NEW.endsAt
      AND endsAt > NEW.startsAt
)
BEGIN
    SELECT RAISE(ABORT, 'Staff member already has an overlapping shift');
END;