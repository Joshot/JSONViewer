/**
 * Fungsi pembantu untuk mem-parse JSON dengan pesan error yang ramah dan posisi baris/kolom.
 */
export interface SafeJsonParseResult {
  success: boolean;
  data: unknown;
  error?: string;
  errorLocation?: { line: number; column: number };
}

export function parseJsonSafe(text: string): SafeJsonParseResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      success: false,
      error: 'Input JSON kosong. Silakan paste atau upload data JSON.',
      data: null,
    };
  }

  try {
    const data = JSON.parse(trimmed);
    return {
      success: true,
      data,
    };
  } catch (err: unknown) {
    let errorMessage = 'Format JSON tidak valid.';
    let errorLocation: { line: number; column: number } | undefined;

    if (err instanceof Error) {
      errorMessage = err.message;

      // Coba ekstrak informasi baris dan kolom langsung dari pesan error (Chrome/Firefox/Safari)
      const lineColMatch = err.message.match(/line (\d+) column (\d+)/i);
      if (lineColMatch) {
        errorLocation = {
          line: parseInt(lineColMatch[1], 10),
          column: parseInt(lineColMatch[2], 10),
        };
      } else {
        // Coba ekstrak posisi karakter (misal: "at position 123")
        const posMatch = err.message.match(/at position (\d+)/i);
        if (posMatch) {
          const charIndex = parseInt(posMatch[1], 10);
          // Hitung baris dan kolom berdasarkan karakter indeks sampai charIndex
          const textUpToPos = trimmed.slice(0, charIndex);
          const lines = textUpToPos.split('\n');
          const line = lines.length;
          const column = lines[lines.length - 1].length + 1;
          errorLocation = { line, column };
        }
      }
    }

    return {
      success: false,
      error: errorMessage,
      errorLocation,
      data: null,
    };
  }
}
