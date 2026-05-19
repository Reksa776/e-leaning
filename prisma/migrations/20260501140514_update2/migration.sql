/*
  Warnings:

  - You are about to drop the column `guruId` on the `materi` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `materi` DROP FOREIGN KEY `materi_guruId_fkey`;

-- DropIndex
DROP INDEX `materi_guruId_fkey` ON `materi`;

-- AlterTable
ALTER TABLE `materi` DROP COLUMN `guruId`,
    ADD COLUMN `userId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `materi` ADD CONSTRAINT `materi_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
