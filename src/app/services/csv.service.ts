import type { AnalysisDataset, CsvDataSource, FinancialRecord } from "../types/analysis";

export interface CsvService {
  createSource(file: File): CsvDataSource;
  validate(file: File): void;
  parse(file: File): Promise<AnalysisDataset>;
}

type CanonicalHeader = "date" | "movementType" | "category" | "description" | "amount" | "status" | "dueDate";

const REQUIRED_FIELDS: CanonicalHeader[] = ["date", "movementType", "category", "description", "amount"];

const HEADER_ALIASES: Record<CanonicalHeader, string[]> = {
  date: ["التاريخ"],
  movementType: ["نوع الحركة"],
  category: ["التصنيف"],
  description: ["البيان", "الوصف"],
  amount: ["المبلغ"],
  status: ["الحالة"],
  dueDate: ["تاريخ الاستحقاق"],
};

const createFileMetadata = (file: File) => ({
  name: file.name,
  size: file.size,
  type: file.type,
  lastModified: file.lastModified,
});

const parseCsvLine = (line: string) => {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"' && next === '"') {
      current += '"';
      i += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      values.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  values.push(current.trim());
  return values;
};

const normalizeAmount = (value: string) => {
  const parsed = Number(value.replace(/[^0-9.-]/g, ""));
  if (!Number.isFinite(parsed)) {
    throw new Error("CSV contains an invalid amount value.");
  }
  return Math.abs(parsed);
};

const normalizeDate = (value: string) => {
  const trimmed = value.trim().replace(/\s+0$/, "");
  if (!trimmed) throw new Error("CSV contains an invalid date value.");

  const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    if (!Number.isNaN(date.getTime())) return date.toISOString();
  }

  const [first, second, third] = trimmed.split(/[\/-]/).map((part) => Number(part));
  if (!first || !second || !third) {
    throw new Error("CSV contains an invalid date value.");
  }

  const date = first > 31 ? new Date(first, second - 1, third) : new Date(third, first - 1, second);
  if (Number.isNaN(date.getTime())) {
    throw new Error("CSV contains an invalid date value.");
  }

  return date.toISOString();
};

const buildHeaderMap = (headers: string[]) => {
  const map = new Map<CanonicalHeader, string>();

  (Object.keys(HEADER_ALIASES) as CanonicalHeader[]).forEach((field) => {
    const header = HEADER_ALIASES[field].find((alias) => headers.includes(alias));
    if (header) map.set(field, header);
  });

  const missingFields = REQUIRED_FIELDS.filter((field) => !map.has(field));
  if (missingFields.length > 0) {
    throw new Error("CSV template is not supported. Please use one of Marsa's supported financial templates.");
  }

  return map;
};

const getValue = (raw: Record<string, string>, headerMap: Map<CanonicalHeader, string>, field: CanonicalHeader) => {
  const header = headerMap.get(field);
  return header ? raw[header] ?? "" : "";
};

const normalizeMovementType = (value: string): FinancialRecord["movementType"] => {
  const movement = value.trim();
  if (movement.includes("إيراد") || movement.includes("تحصيل")) return "income";
  if (movement.includes("مصروف")) return "expense";
  if (movement.includes("التزام") || movement.includes("مستحق")) return "obligation";
  return undefined;
};

const normalizeStatus = (value: string): FinancialRecord["status"] => {
  const status = value.trim();
  if (!status) return "unknown";
  if (status.includes("مدفوع") || status.includes("مسدد") || status.includes("محصل")) return "paid";
  if (status.includes("متأخر")) return "overdue";
  if (status.includes("مستحق")) return "due";
  return "unknown";
};

const mapRecord = (headers: string[], headerMap: Map<CanonicalHeader, string>, values: string[], rowIndex: number): FinancialRecord => {
  const raw = headers.reduce<Record<string, string>>((acc, header, index) => {
    acc[header] = values[index] ?? "";
    return acc;
  }, {});
  const movementType = normalizeMovementType(getValue(raw, headerMap, "movementType"));

  if (!movementType) {
    throw new Error("CSV contains an unsupported transaction type.");
  }

  const dueDate = getValue(raw, headerMap, "dueDate");

  return {
    id: `csv-row-${rowIndex}`,
    date: normalizeDate(getValue(raw, headerMap, "date")),
    dueDate: dueDate ? normalizeDate(dueDate) : undefined,
    movementType,
    status: normalizeStatus(getValue(raw, headerMap, "status")),
    category: getValue(raw, headerMap, "category").trim(),
    description: getValue(raw, headerMap, "description").trim(),
    amount: normalizeAmount(getValue(raw, headerMap, "amount")),
    currency: "SAR",
    raw,
  };
};

export const csvService: CsvService = {
  validate(file) {
    const isCsv = file.name.toLowerCase().endsWith(".csv") || file.type.includes("csv") || file.type.includes("text") || file.type === "";
    if (!isCsv) {
      throw new Error("Please upload a CSV file.");
    }
  },

  createSource(file) {
    return {
      id: crypto.randomUUID(),
      file: createFileMetadata(file),
      uploadedAt: new Date().toISOString(),
    };
  },

  async parse(file) {
    this.validate(file);
    const source = this.createSource(file);
    const text = await file.text();
    const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim().length > 0);

    if (lines.length < 2) {
      throw new Error("CSV must include headers and at least one transaction.");
    }

    const headers = parseCsvLine(lines[0]);
    const headerMap = buildHeaderMap(headers);

    return {
      source,
      records: lines.slice(1).map((line, index) => mapRecord(headers, headerMap, parseCsvLine(line), index + 1)),
    };
  },
};
