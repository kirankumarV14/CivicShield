"""
Intelligent schema-agnostic parser for Legal JSON documents.
Extracts semantic legal text chunks and rich metadata across diverse JSON structures.
"""

import json
import os
import re
import csv
import io
from typing import List, Dict, Any, Optional


class LegalDocumentParser:
    """
    Intelligent parser for legal documents supporting multiple JSON schemas,
    nested hierarchies (Articles, Clauses, SubClauses, Explanations, Illustrations),
    CSV-keyed dictionaries, JSON lines, and dynamic recursive fallback parsing.
    """

    def __init__(self, act_name_map: Optional[Dict[str, str]] = None):
        self.act_name_map = act_name_map or {
            "constitution": "Constitution",
            "coi_1": "Constitution",
            "bharatiyanyayasanhita": "Bharatiya Nyaya Sanhita",
            "bns_1": "Bharatiya Nyaya Sanhita",
            "bns": "Bharatiya Nyaya Sanhita",
            "bharatiyanagariksurakshasanhita": "Bharatiya Nagarik Suraksha Sanhita",
            "bnss_1": "Bharatiya Nagarik Suraksha Sanhita",
            "bnss": "Bharatiya Nagarik Suraksha Sanhita",
            "bharatiyasakshyaadhiniyam": "Bharatiya Sakshya Adhiniyam",
            "bsa_1": "Bharatiya Sakshya Adhiniyam",
            "bsa": "Bharatiya Sakshya Adhiniyam",
            "hindumarriageact": "Hindu Marriage Act",
            "hma_1": "Hindu Marriage Act",
            "divorceact": "Divorce Act",
            "ida_1": "Divorce Act",
            "motorvehicleact": "Motor Vehicle Act",
            "mva_1": "Motor Vehicle Act",
            "negotiableinstrumentsact": "Negotiable Instruments Act",
            "nia_1": "Negotiable Instruments Act"
        }

    def _infer_source(self, file_path: str, data: Any = None) -> str:
        """Infers the human-readable source Act name from file name or JSON content."""
        filename = os.path.basename(file_path)
        base_name = os.path.splitext(filename)[0].lower()

        # Check explicit mapping
        if base_name in self.act_name_map:
            return self.act_name_map[base_name]

        # Check content if dict or list
        if isinstance(data, dict):
            if "act" in data and data["act"]:
                return str(data["act"])
        elif isinstance(data, list) and len(data) > 0 and isinstance(data[0], dict):
            if "act" in data[0] and data[0]["act"]:
                return str(data[0]["act"])

        # Format filename nicely as default fallback (e.g. "MotorVehicleAct" -> "Motor Vehicle Act")
        name = os.path.splitext(filename)[0]
        # Insert space before camel-case capitals
        formatted = re.sub(r'(?<!^)(?=[A-Z])', ' ', name).replace('_', ' ').strip()
        return formatted or "Legal Act"

    def parse_file(self, file_path: str) -> List[Dict[str, Any]]:
        """
        Parses a legal JSON file and returns a list of semantic chunks with metadata.

        Args:
            file_path (str): Path to JSON file.

        Returns:
            List[Dict[str, Any]]: List of dicts, each containing 'content' (str) and 'metadata' (dict).
        """
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"Legal document file not found: {file_path}")

        source_name = self._infer_source(file_path)

        # Handle JSONL or standard JSON gracefully
        raw_content = ""
        with open(file_path, "r", encoding="utf-8", errors="replace") as f:
            raw_content = f.read().strip()

        if not raw_content:
            return []

        # Try parsing JSONL first if lines are separate JSON objects
        data = None
        if raw_content.startswith("{") and "\n{" in raw_content:
            try:
                data = [json.loads(line) for line in raw_content.splitlines() if line.strip()]
            except Exception:
                data = None

        if data is None:
            try:
                data = json.loads(raw_content)
            except Exception as e:
                raise ValueError(f"Invalid JSON content in {file_path}: {e}")

        # Determine schema & delegate
        if self._is_constitution_schema(data):
            return self._parse_constitution(data, source_name)
        elif self._is_csv_keyed_schema(data):
            return self._parse_csv_keyed(data, source_name)
        elif self._is_modern_sanhita_schema(data):
            return self._parse_modern_sanhita(data, source_name)
        elif self._is_standard_section_schema(data):
            return self._parse_standard_section(data, source_name)
        else:
            # Dynamic recursive fallback parser
            return self._parse_recursive_fallback(data, source_name)

    # -------------------------------------------------------------------------
    # Schema Detection Helpers
    # -------------------------------------------------------------------------

    def _is_constitution_schema(self, data: Any) -> bool:
        """Checks if data matches the nested Constitutional structure."""
        items = data if isinstance(data, list) else [data]
        if items and isinstance(items[0], list):
            items = items[0]
        if items and isinstance(items[0], dict):
            first = items[0]
            return "ArtNo" in first or "ArtDesc" in first or "Clauses" in first
        return False

    def _is_csv_keyed_schema(self, data: Any) -> bool:
        """Checks if data matches single CSV string key format (e.g. HMA)."""
        if isinstance(data, list) and len(data) > 0 and isinstance(data[0], dict):
            keys = list(data[0].keys())
            if len(keys) == 1 and "," in keys[0] and "section" in keys[0]:
                return True
        return False

    def _is_modern_sanhita_schema(self, data: Any) -> bool:
        """Checks if data matches BNS/BNSS/BSA chunk structure."""
        items = data if isinstance(data, list) else [data]
        if items and isinstance(items[0], dict):
            first = items[0]
            return "chunk_id" in first or "source_label" in first or ("section_number" in first and "text" in first)
        return False

    def _is_standard_section_schema(self, data: Any) -> bool:
        """Checks if data matches standard section list structure (MVA, IDA, NIA)."""
        items = data if isinstance(data, list) else [data]
        if items and isinstance(items[0], dict):
            first = items[0]
            return ("section" in first or "section_title" in first) and ("description" in first or "section_desc" in first or "title" in first)
        return False

    # -------------------------------------------------------------------------
    # Specific Parsers
    # -------------------------------------------------------------------------

    def _parse_constitution(self, data: Any, source_name: str) -> List[Dict[str, Any]]:
        """Parses Constitution nested structure (Articles, Clauses, SubClauses, Explanations)."""
        articles = data[0] if (isinstance(data, list) and len(data) > 0 and isinstance(data[0], list)) else data
        chunks = []

        for item in articles:
            if not isinstance(item, dict):
                continue

            art_no = str(item.get("ArtNo", "")).strip()
            title = str(item.get("Name", "")).strip()
            art_desc = str(item.get("ArtDesc", "")).strip()
            status = str(item.get("Status", "")).strip()

            # Skip omitted articles with no content
            if status.lower() == "omitted" and not art_desc:
                continue

            base_meta = {"source": source_name}
            if art_no and art_no != "0":
                base_meta["article"] = art_no
            if title:
                base_meta["title"] = title

            clauses = item.get("Clauses", [])
            explanations = item.get("Explanations", [])

            # Process clauses if present
            if clauses and isinstance(clauses, list):
                for cl in clauses:
                    if not isinstance(cl, dict):
                        continue
                    cl_no = str(cl.get("ClauseNo", "")).strip()
                    cl_desc = str(cl.get("ClauseDesc", "")).strip()
                    sub_clauses = cl.get("SubClauses", [])

                    if sub_clauses and isinstance(sub_clauses, list):
                        for sub in sub_clauses:
                            if not isinstance(sub, dict):
                                continue
                            sub_no = str(sub.get("SubClauseNo", "")).strip()
                            sub_desc = str(sub.get("SubClauseDesc", "")).strip()

                            meta = base_meta.copy()
                            if cl_no:
                                meta["clause"] = cl_no
                            if sub_no:
                                meta["subclause"] = sub_no

                            full_text = sub_desc
                            if cl_desc:
                                full_text = f"{cl_desc}\n{sub_desc}"

                            if full_text.strip():
                                chunks.append({"content": full_text.strip(), "metadata": meta})
                    else:
                        meta = base_meta.copy()
                        if cl_no:
                            meta["clause"] = cl_no
                        if cl_desc.strip():
                            chunks.append({"content": cl_desc.strip(), "metadata": meta})

            # Process explanations if present
            if explanations and isinstance(explanations, list):
                for exp in explanations:
                    if not isinstance(exp, dict):
                        continue
                    exp_no = str(exp.get("ExplanationNo", "")).strip()
                    exp_desc = str(exp.get("Explanation", "")).strip()

                    meta = base_meta.copy()
                    if exp_no:
                        meta["explanation"] = exp_no

                    if exp_desc.strip():
                        chunks.append({"content": exp_desc.strip(), "metadata": meta})

            # Base Article Description if present (or if no sub-elements exist)
            if art_desc and (not clauses and not explanations or art_no == "0"):
                chunks.append({"content": art_desc.strip(), "metadata": base_meta.copy()})

        return chunks

    def _parse_modern_sanhita(self, data: Any, source_name: str) -> List[Dict[str, Any]]:
        """Parses modern Sanhita datasets (BNS, BNSS, BSA)."""
        items = data if isinstance(data, list) else [data]
        chunks = []

        for item in items:
            if not isinstance(item, dict):
                continue

            text = item.get("text", "").strip()
            sec_num = str(item.get("section_number", item.get("section", ""))).strip()
            sec_title = str(item.get("section_title", item.get("title", ""))).strip()
            chapter = str(item.get("chapter", "")).strip()
            act_label = str(item.get("act", source_name)).strip()

            if not text:
                continue

            meta = {"source": act_label or source_name}
            if sec_num:
                meta["section"] = sec_num
            if sec_title:
                meta["title"] = sec_title
            if chapter:
                meta["chapter"] = chapter

            chunks.append({"content": text, "metadata": meta})

        return chunks

    def _parse_csv_keyed(self, data: List[Dict[str, str]], source_name: str) -> List[Dict[str, Any]]:
        """Parses CSV string key format as found in HMA JSON files."""
        chunks = []
        current_section = None

        for item in data:
            if not isinstance(item, dict):
                continue
            val_str = list(item.values())[0] if item else ""
            if not val_str or not val_str.strip():
                continue

            # Parse string as CSV row
            try:
                reader = csv.reader(io.StringIO(val_str))
                row = next(reader)
            except Exception:
                row = [val_str]

            if len(row) >= 4 and row[0].strip() and row[1].strip():
                # New section header detected
                chap, sec, title, desc = row[0].strip(), row[1].strip(), row[2].strip(), row[3].strip()

                meta = {"source": source_name}
                if chap:
                    meta["chapter"] = chap
                if sec:
                    meta["section"] = sec
                if title:
                    meta["title"] = title

                current_section = {
                    "content": desc,
                    "metadata": meta
                }
                chunks.append(current_section)
            elif current_section and len(row) > 0 and row[0].strip():
                # Append continuation lines to current section
                current_section["content"] += "\n" + row[0].strip()

        # Clean up chunk texts
        for c in chunks:
            c["content"] = c["content"].strip()

        return [c for c in chunks if c["content"]]

    def _parse_standard_section(self, data: Any, source_name: str) -> List[Dict[str, Any]]:
        """Parses standard Section, Title, Description schema (MVA, IDA, NIA)."""
        items = data if isinstance(data, list) else [data]
        chunks = []

        for item in items:
            if not isinstance(item, dict):
                continue

            sec = str(item.get("section", item.get("section_number", ""))).strip()
            title = str(item.get("title", item.get("section_title", ""))).strip()
            desc = str(item.get("description", item.get("section_desc", ""))).strip()
            chap = str(item.get("chapter", "")).strip()

            if not desc:
                continue

            meta = {"source": source_name}
            if sec:
                meta["section"] = sec
            if title:
                meta["title"] = title
            if chap:
                meta["chapter"] = chap

            # Check if description contains multiple sub-sections (1), (2) or Explanations/Illustrations
            sub_blocks = self._subdivide_long_text(desc)
            if len(sub_blocks) > 1:
                for idx, block in enumerate(sub_blocks, 1):
                    sub_meta = meta.copy()
                    sub_meta["sub_part"] = str(idx)
                    chunks.append({"content": block, "metadata": sub_meta})
            else:
                chunks.append({"content": desc, "metadata": meta})

        return chunks

    def _subdivide_long_text(self, text: str) -> List[str]:
        """Subdivides multi-paragraph legal sections into logical sub-blocks if appropriate."""
        if len(text) < 1200:
            return [text]

        # Pattern matching sub-sections like "\n(1) ", "\n(2) ", "\nExplanation.--", "\nIllustration."
        parts = re.split(r'\n(?=\(\d+\)\s|Explanation[\.\:\—]|Illustration[\.\:\—])', text)
        clean_parts = [p.strip() for p in parts if p.strip()]
        return clean_parts if clean_parts else [text]

    # -------------------------------------------------------------------------
    # Generic Recursive Fallback Crawler
    # -------------------------------------------------------------------------

    def _parse_recursive_fallback(self, data: Any, source_name: str) -> List[Dict[str, Any]]:
        """Recursive crawler that extracts text nodes and infers metadata from any arbitrary JSON."""
        chunks = []

        def traverse(node: Any, current_meta: Dict[str, Any]):
            if isinstance(node, dict):
                meta = current_meta.copy()

                # Collect metadata fields
                for k, v in node.items():
                    lk = k.lower()
                    if isinstance(v, (str, int, float)) and v:
                        if lk in ["section", "sec", "secno", "section_number"]:
                            meta["section"] = str(v)
                        elif lk in ["article", "art", "artno", "article_number"]:
                            meta["article"] = str(v)
                        elif lk in ["title", "name", "section_title", "heading"]:
                            meta["title"] = str(v)
                        elif lk in ["chapter", "chap"]:
                            meta["chapter"] = str(v)
                        elif lk in ["clause", "clauseno"]:
                            meta["clause"] = str(v)

                # Look for content fields
                content_found = False
                for k, v in node.items():
                    lk = k.lower()
                    if lk in ["text", "desc", "description", "content", "body", "artdesc", "section_desc"] and isinstance(v, str) and v.strip():
                        chunks.append({"content": v.strip(), "metadata": meta})
                        content_found = True

                # Recurse into children
                for k, v in node.items():
                    if isinstance(v, (dict, list)):
                        traverse(v, meta)

            elif isinstance(node, list):
                for item in node:
                    traverse(item, current_meta)

        traverse(data, {"source": source_name})
        return chunks
