import fs from "fs/promises";
import path from "path";

// In the sub-app, we want to point to the root Fred_VI/knowledge_base directory
// process.cwd() is apps/fred-defluffer
const ROOT_KB_DIR = path.join(process.cwd(), "..", "..", "knowledge_base");

export async function getBannedWords(): Promise<string[]> {
    try {
        const files = await fs.readdir(ROOT_KB_DIR);
        const bannedFile = files.find(f => f.toLowerCase().includes("banned") && f.endsWith(".txt") || f.endsWith(".md"));

        if (!bannedFile) return [];

        const content = await fs.readFile(path.join(ROOT_KB_DIR, bannedFile), "utf-8");
        return content.split("\n").map(w => w.trim()).filter(w => w.length > 0);
    } catch (error) {
        console.warn("Could not read banned words file:", error);
        return [];
    }
}
