-- One cognate flag per dictionary word. Additive and nullable, so the deployed learner build keeps working.
CREATE TYPE "Cognate" AS ENUM ('COGNATE', 'FALSE_FRIEND', 'NONE');
ALTER TABLE "DictionaryEntry" ADD COLUMN "cognate" "Cognate";
