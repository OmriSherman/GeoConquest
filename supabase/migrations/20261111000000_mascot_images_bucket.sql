-- Feature 11: public bucket for the mascot pictures shown inside Android push notifications (richContent.image).
-- Upload the images with: node scripts/upload-mascots.cjs   (see the header of that script)
INSERT INTO storage.buckets (id, name, public) VALUES ('mascots', 'mascots', true)
ON CONFLICT (id) DO UPDATE SET public = true;
