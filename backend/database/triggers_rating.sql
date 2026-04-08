-- ============================================
-- TRIGGER AUTO-UPDATE RATING BUKU
-- ============================================

-- Drop existing triggers jika ada
DROP TRIGGER IF EXISTS update_book_rating_after_insert;
DROP TRIGGER IF EXISTS update_book_rating_after_update;
DROP TRIGGER IF EXISTS update_book_rating_after_delete;

-- Trigger setelah INSERT review baru
DELIMITER $$
CREATE TRIGGER update_book_rating_after_insert
AFTER INSERT ON book_reviews
FOR EACH ROW
BEGIN
  UPDATE books 
  SET rating = (SELECT AVG(rating) FROM book_reviews WHERE book_id = NEW.book_id),
      total_rating = (SELECT COUNT(*) FROM book_reviews WHERE book_id = NEW.book_id)
  WHERE id = NEW.book_id;
END$$
DELIMITER ;

-- Trigger setelah UPDATE review
DELIMITER $$
CREATE TRIGGER update_book_rating_after_update
AFTER UPDATE ON book_reviews
FOR EACH ROW
BEGIN
  UPDATE books 
  SET rating = (SELECT AVG(rating) FROM book_reviews WHERE book_id = NEW.book_id),
      total_rating = (SELECT COUNT(*) FROM book_reviews WHERE book_id = NEW.book_id)
  WHERE id = NEW.book_id;
END$$
DELIMITER ;

-- Trigger setelah DELETE review
DELIMITER $$
CREATE TRIGGER update_book_rating_after_delete
AFTER DELETE ON book_reviews
FOR EACH ROW
BEGIN
  UPDATE books 
  SET rating = COALESCE((SELECT AVG(rating) FROM book_reviews WHERE book_id = OLD.book_id), 0),
      total_rating = (SELECT COUNT(*) FROM book_reviews WHERE book_id = OLD.book_id)
  WHERE id = OLD.book_id;
END$$
DELIMITER ;
