-- AlterTable
ALTER TABLE `materi` MODIFY `guruId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `materi` ADD CONSTRAINT `materi_guruId_fkey` FOREIGN KEY (`guruId`) REFERENCES `guru`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
