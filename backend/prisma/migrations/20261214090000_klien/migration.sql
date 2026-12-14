-- Akun klien (RS / keluarga pasien) yang login untuk mengajukan permintaan
-- AlterTable
ALTER TABLE "Permintaan" ADD COLUMN     "klienId" INTEGER;

-- CreateTable
CREATE TABLE "Klien" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "telepon" TEXT NOT NULL,
    "rumahSakitId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Klien_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Klien_email_key" ON "Klien"("email");

-- CreateIndex
CREATE INDEX "Permintaan_klienId_idx" ON "Permintaan"("klienId");

-- AddForeignKey
ALTER TABLE "Klien" ADD CONSTRAINT "Klien_rumahSakitId_fkey" FOREIGN KEY ("rumahSakitId") REFERENCES "RumahSakit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Permintaan" ADD CONSTRAINT "Permintaan_klienId_fkey" FOREIGN KEY ("klienId") REFERENCES "Klien"("id") ON DELETE SET NULL ON UPDATE CASCADE;

