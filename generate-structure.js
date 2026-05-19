const fs = require("fs");
const path = require("path");

// Root folder (src)
const root = path.join(process.cwd(), "./");

// Struktur folder & file
const structure = {
  models: [
    "user.model.ts",
    "guru.model.ts",
    "siswa.model.ts",
    "kelas.model.ts",
    "mapel.model.ts",
    "jurusan.model.ts",
    "materi.model.ts",
    "module.model.ts",
  ]
};

// Helper function
function createStructure(basePath, obj) {
  if (Array.isArray(obj)) {
    obj.forEach((file) => {
      const filePath = path.join(basePath, file);
      if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, "");
        console.log(`📄 File created: ${filePath}`);
      }
    });
    return;
  }

  Object.entries(obj).forEach(([folder, content]) => {
    const folderPath = path.join(basePath, folder);

    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
      console.log(`📁 Folder created: ${folderPath}`);
    }

    createStructure(folderPath, content);
  });
}

// Execute
if (!fs.existsSync(root)) {
  fs.mkdirSync(root);
  console.log(`📁 Folder created: ${root}`);
}

createStructure(root, structure);

console.log("✅ Struktur folder & file berhasil dibuat!");
