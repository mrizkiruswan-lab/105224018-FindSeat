ALTER TABLE "CheckIn"
ADD COLUMN "signedPayload" TEXT,
ADD COLUMN "signature" TEXT,
ADD COLUMN "signingKeyId" TEXT,
ADD COLUMN "encryptedPersonalData" TEXT,
ADD COLUMN "encryptionKeyId" TEXT;
