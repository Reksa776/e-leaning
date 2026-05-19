-- /*
--   Warnings:

--   - Added the required column `guruId` to the `materi` table without a default value. This is not possible if the table is not empty.

-- */
-- -- AlterTable
-- ALTER TABLE `materi` ADD COLUMN `guruId` INTEGER NOT NULL;

-- -- AddForeignKey
-- ALTER TABLE `materi` ADD CONSTRAINT `materi_guruId_fkey` FOREIGN KEY (`guruId`) REFERENCES `guru`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;


ALTER TABLE materi ADD COLUMN guruId INT;

UPDATE materi SET guruId = 1; -- isi manual (harus ada guru id 1)

ALTER TABLE materi MODIFY guruId INT NOT NULL;