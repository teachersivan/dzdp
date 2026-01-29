-- Add favorite_count to merchants
ALTER TABLE merchants ADD COLUMN favorite_count INTEGER DEFAULT 0;

-- Create a function to update favorite_count on insert/delete
CREATE OR REPLACE FUNCTION update_favorite_count()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE merchants
    SET favorite_count = favorite_count + 1
    WHERE id = NEW.merchant_id;
    RETURN NEW;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE merchants
    SET favorite_count = favorite_count - 1
    WHERE id = OLD.merchant_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for favorites table
CREATE TRIGGER update_merchant_favorite_count
AFTER INSERT OR DELETE ON favorites
FOR EACH ROW
EXECUTE FUNCTION update_favorite_count();
