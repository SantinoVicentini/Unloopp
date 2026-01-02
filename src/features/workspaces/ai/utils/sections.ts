import type { AiSection, AiSectionKey } from "@/types/ai";

type SectionsByKey = Partial<Record<AiSectionKey, AiSection>>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function normalizeTitle(key?: string | null) {
  const source = key ?? "";
  if (!source.trim()) return undefined;
  const title = source
    .split(/[\s_\-]+/)
    .filter(Boolean)
    .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
    .join(" ");
  return title || undefined;
}

function normalizeSection(candidate: unknown, index: number): AiSection | null {
  if (isRecord(candidate)) {
    const key = typeof candidate.key === "string" ? candidate.key : `section_${index}`;
    const title =
      typeof candidate.title === "string" ? candidate.title : normalizeTitle(key);

    if ("content" in candidate) {
      const value = candidate.content;
      return {
        key,
        title,
        content: Array.isArray(value)
          ? value.map((item) => String(item))
          : value == null
            ? ""
            : String(value),
      };
    }

    if ("value" in candidate) {
      const value = candidate.value;
      return {
        key,
        title,
        content: Array.isArray(value)
          ? value.map((item) => String(item))
          : value == null
            ? ""
            : String(value),
      };
    }

    const flattened = Object.entries(candidate)
      .filter(([prop]) => !["key", "title"].includes(prop))
      .map(([, value]) => value)
      .filter((value) => value != null);

    if (flattened.length > 0) {
      return {
        key,
        title,
        content:
          flattened.length === 1
            ? String(flattened[0] ?? "")
            : flattened.map((value) => String(value)),
      };
    }
  }

  if (typeof candidate === "string") {
    return {
      key: `section_${index}`,
      title: undefined,
      content: candidate,
    };
  }

  if (Array.isArray(candidate)) {
    return {
      key: `section_${index}`,
      title: undefined,
      content: candidate.map((item) => String(item)),
    };
  }

  return null;
}

export function coerceSections(raw: unknown): AiSection[] {
  try {
    if (Array.isArray(raw)) {
      return raw
        .map((section, index) => normalizeSection(section, index))
        .filter((section): section is AiSection => Boolean(section));
    }

    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;

    if (Array.isArray(parsed)) {
      return parsed
        .map((section, index) => normalizeSection(section, index))
        .filter((section): section is AiSection => Boolean(section));
    }

    if (!isRecord(parsed)) {
      return [];
    }

    return Object.entries(parsed).map(([key, value]) => {
      if (Array.isArray(value)) {
        return {
          key,
          title: normalizeTitle(key),
          content: value.map((item) => String(item)),
        };
      }

      return {
        key,
        title: normalizeTitle(key),
        content: value == null ? "" : String(value),
      };
    });
  } catch {
    return [];
  }
}

export function mapSectionsByKey(sections: AiSection[]): SectionsByKey {
  return sections.reduce<SectionsByKey>((acc, section) => {
    acc[section.key] = section;
    return acc;
  }, {});
}

export type { SectionsByKey };
