import { readFile, stat } from "fs/promises";
import { extname, basename, resolve, isAbsolute } from "path";

export type AttachmentKind = "text" | "image" | "pdf";

export type FileAttachment = {
  /** Original path provided by the user */
  path: string;
  /** Resolved absolute path */
  absolutePath: string;
  /** Display name (basename) */
  name: string;
  /** File extension (lowercase, without leading dot) */
  extension: string;
  /** Detected kind */
  kind: AttachmentKind;
  /** File size in bytes */
  sizeBytes: number;
};

export type ResolvedAttachment = FileAttachment & {
  /** Text content for text/pdf files, base64 for images */
  content: string;
  /** MIME type for images */
  mimeType?: string;
};

const TEXT_EXTENSIONS = new Set([
  "txt", "md", "markdown", "rst", "csv", "tsv", "json", "jsonl",
  "yaml", "yml", "toml", "ini", "cfg", "conf", "xml", "html", "htm",
  "css", "scss", "sass", "less", "js", "jsx", "ts", "tsx", "mjs", "cjs",
  "py", "rb", "go", "rs", "java", "kt", "kts", "c", "cpp", "h", "hpp",
  "cs", "swift", "m", "mm", "php", "pl", "pm", "r", "scala", "clj",
  "sh", "bash", "zsh", "fish", "ps1", "bat", "cmd",
  "sql", "graphql", "gql", "proto",
  "dockerfile", "makefile", "cmake",
  "gitignore", "gitattributes", "editorconfig",
  "env", "env.example", "env.local",
  "log", "diff", "patch",
]);

const IMAGE_EXTENSIONS: Record<string, string> = {
  "png": "image/png",
  "jpg": "image/jpeg",
  "jpeg": "image/jpeg",
  "gif": "image/gif",
  "webp": "image/webp",
  "svg": "image/svg+xml",
  "bmp": "image/bmp",
};

const MAX_TEXT_SIZE = 500_000; // 500KB text limit
const MAX_IMAGE_SIZE = 20_000_000; // 20MB image limit

function detectKind(ext: string, fileName: string): AttachmentKind {
  if (ext === "pdf") return "pdf";
  if (ext in IMAGE_EXTENSIONS) return "image";
  if (TEXT_EXTENSIONS.has(ext)) return "text";

  // Check for extensionless files that are typically text
  const lowerName = fileName.toLowerCase();
  if (["makefile", "dockerfile", "rakefile", "gemfile", "procfile"].includes(lowerName)) {
    return "text";
  }

  // Default to text for unknown extensions
  return "text";
}

export async function resolveFilePath(inputPath: string): Promise<string> {
  const absolutePath = isAbsolute(inputPath)
    ? inputPath
    : resolve(process.cwd(), inputPath);

  return absolutePath;
}

export async function createFileAttachment(inputPath: string): Promise<FileAttachment> {
  const absolutePath = await resolveFilePath(inputPath);
  const fileInfo = await stat(absolutePath);

  if (!fileInfo.isFile()) {
    throw new Error(`Not a file: ${inputPath}`);
  }

  const name = basename(absolutePath);
  const extension = extname(name).slice(1).toLowerCase();
  const kind = detectKind(extension, name);

  return {
    path: inputPath,
    absolutePath,
    name,
    extension,
    kind,
    sizeBytes: fileInfo.size,
  };
}

export async function resolveAttachment(attachment: FileAttachment): Promise<ResolvedAttachment> {
  switch (attachment.kind) {
    case "image": {
      if (attachment.sizeBytes > MAX_IMAGE_SIZE) {
        throw new Error(
          `Image too large: ${attachment.name} (${(attachment.sizeBytes / 1_000_000).toFixed(1)}MB, max ${MAX_IMAGE_SIZE / 1_000_000}MB)`
        );
      }
      const buffer = await readFile(attachment.absolutePath);
      const content = buffer.toString("base64");
      const mimeType = IMAGE_EXTENSIONS[attachment.extension] ?? "application/octet-stream";
      return { ...attachment, content, mimeType };
    }
    case "pdf": {
      // Read PDF as raw text extraction — the AI model handles PDF binary
      // For now we read as base64 and let the multimodal model interpret it
      if (attachment.sizeBytes > MAX_TEXT_SIZE) {
        throw new Error(
          `PDF too large: ${attachment.name} (${(attachment.sizeBytes / 1_000).toFixed(0)}KB, max ${MAX_TEXT_SIZE / 1_000}KB)`
        );
      }
      const buffer = await readFile(attachment.absolutePath);
      const content = buffer.toString("base64");
      return { ...attachment, content, mimeType: "application/pdf" };
    }
    case "text": {
      if (attachment.sizeBytes > MAX_TEXT_SIZE) {
        throw new Error(
          `File too large: ${attachment.name} (${(attachment.sizeBytes / 1_000).toFixed(0)}KB, max ${MAX_TEXT_SIZE / 1_000}KB)`
        );
      }
      const content = await readFile(attachment.absolutePath, "utf-8");
      return { ...attachment, content };
    }
    default:
      throw new Error(`Unsupported file type: ${attachment.extension}`);
  }
}

/** Format file size for display */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}
