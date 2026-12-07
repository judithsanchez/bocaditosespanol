-- Owner can mark a written form as a person/place name; targetForm is an optional corrected spelling.
ALTER TABLE "AdminTokenCorrection" DROP CONSTRAINT "AdminTokenCorrection_action_check";
ALTER TABLE "AdminTokenCorrection" ADD CONSTRAINT "AdminTokenCorrection_action_check" CHECK (
 ("action" = 'FOREIGN_LANGUAGE' AND "targetForm" IS NULL) OR
 ("action" = 'CONTEXTUAL_COMPLETION' AND "targetForm" IS NOT NULL) OR
 ("action" = 'PROPER_NAME')
);
