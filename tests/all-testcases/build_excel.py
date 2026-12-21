#!/usr/bin/env python3
"""Generate a formatted multi-sheet .xlsx report from all-testcases-results.json.

Uses only Python 3 standard library modules (no openpyxl/pandas required),
so it works both offline and in clean CI runners.
"""

from __future__ import annotations

import json
import re
import sys
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from xml.sax.saxutils import escape

ILLEGAL_XML_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]")


def clean_text(value: object) -> str:
    return ILLEGAL_XML_CHARS.sub("", "" if value is None else str(value))


def col_letter(index_1based: int) -> str:
    chars = []
    n = index_1based
    while n > 0:
        n, rem = divmod(n - 1, 26)
        chars.append(chr(65 + rem))
    return "".join(reversed(chars))


def cell_ref(col_idx: int, row_idx: int) -> str:
    return f"{col_letter(col_idx)}{row_idx}"


def xml_cell(col_idx: int, row_idx: int, value: object, style: int = 0, formula: str | None = None) -> str:
    ref = cell_ref(col_idx, row_idx)
    if formula is not None:
        cached = ""
        if isinstance(value, (int, float)) and not isinstance(value, bool):
            cached = f"<v>{value}</v>"
        elif value is not None:
            cached = f'<v>{escape(clean_text(value))}</v>'
        return f'<c r="{ref}" s="{style}"><f>{escape(formula)}</f>{cached}</c>'

    if isinstance(value, bool):
        return f'<c r="{ref}" s="{style}" t="b"><v>{1 if value else 0}</v></c>'
    if isinstance(value, (int, float)):
        return f'<c r="{ref}" s="{style}"><v>{value}</v></c>'

    text = escape(clean_text(value))
    preserve = ' xml:space="preserve"' if (text.startswith(" ") or text.endswith(" ") or "\n" in text) else ""
    return f'<c r="{ref}" s="{style}" t="inlineStr"><is><t{preserve}>{text}</t></is></c>'


def build_styles_xml() -> str:
    """Create minimal clean OOXML styles.

    Style indexes (cellXfs):
      0: Default text (Calibri 11)
      1: Banner title (white bold 15 on #0F172A, centered)
      2: Table header (white bold 11 on #155E75, centered, thin border)
      3: Data text left (zebra white, thin border)
      4: Data text left (zebra #F8FAFC, thin border)
      5: Data number right (zebra white, thin border)
      6: Data number right (zebra #F8FAFC, thin border)
      7: Status PASSED (bold #065F46 on #D1FAE5, centered, thin border)
      8: Status FAILED (bold #991B1B on #FEE2E2, centered, thin border)
      9: Status SKIPPED (bold #92400E on #FEF3C7, centered, thin border)
     10: KPI label (bold #0F172A on #E2E8F0, thin border)
     11: KPI number integer (bold #0F172A, right, #,##0, thin border)
     12: KPI percentage (bold #0F172A, right, 0.0%, thin border)
     13: Data center (zebra white, thin border)
     14: Data center (zebra #F8FAFC, thin border)
     15: Section header (bold #0F172A 12 on #E0F2FE, thin border)
    """
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="1">
    <numFmt numFmtId="164" formatCode="0.0%"/>
  </numFmts>
  <fonts count="7">
    <font><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><b/><sz val="15"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF065F46"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF991B1B"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF92400E"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
  </fonts>
  <fills count="9">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0F172A"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF155E75"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF8FAFC"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFD1FAE5"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEE2E2"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE0F2FE"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="16">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="4" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="5" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="6" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="3" fontId="6" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="164" fontId="6" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="6" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
  </cellXfs>
  <cellStyles count="1">
    <cellStyle name="Normal" xfId="0" builtinId="0"/>
  </cellStyles>
</styleSheet>
"""


def status_style(status: str) -> int:
    s = (status or "").upper()
    if s == "PASSED":
        return 7
    if s == "FAILED":
        return 8
    return 9


def build_sheet_xml(
    rows: list[str],
    col_widths: list[float],
    *,
    freeze_row: int | None = None,
    auto_filter: str | None = None,
    merges: list[str] | None = None,
    show_gridlines: bool = True,
) -> str:
    grid_attr = ' showGridLines="0"' if not show_gridlines else ""
    pane_xml = ""
    if freeze_row:
        top_left = f"A{freeze_row + 1}"
        pane_xml = f'<pane ySplit="{freeze_row}" topLeftCell="{top_left}" activePane="bottomLeft" state="frozen"/>'

    cols_xml = "".join(
        f'<col min="{idx}" max="{idx}" width="{width}" customWidth="1"/>'
        for idx, width in enumerate(col_widths, start=1)
    )
    merges_xml = ""
    if merges:
        merge_tags = "".join(f'<mergeCell ref="{m}"/>' for m in merges)
        merges_xml = f'<mergeCells count="{len(merges)}">{merge_tags}</mergeCells>'

    af_xml = f'<autoFilter ref="{auto_filter}"/>' if auto_filter else ""

    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        f'<sheetViews><sheetView workbookViewId="0"{grid_attr}>{pane_xml}</sheetView></sheetViews>'
        '<sheetFormatPr defaultRowHeight="18"/>'
        f'<cols>{cols_xml}</cols>'
        f'<sheetData>{"".join(rows)}</sheetData>'
        f'{af_xml}'
        f'{merges_xml}'
        '</worksheet>'
    )


def row_xml(row_idx: int, cells: list[str], height: float | None = None) -> str:
    ht = f' ht="{height}" customHeight="1"' if height is not None else ""
    return f'<row r="{row_idx}"{ht}>{"".join(cells)}</row>'


def build_summary_sheet(data: dict) -> str:
    results = data.get("results", [])
    total = len(results)
    passed = sum(1 for r in results if r.get("status") == "PASSED")
    failed = sum(1 for r in results if r.get("status") == "FAILED")
    skipped = sum(1 for r in results if r.get("status") == "SKIPPED")
    last_row = max(2, total + 1)

    suites = []
    seen = set()
    for r in results:
        suite = r.get("suite", "Unknown")
        if suite not in seen:
            seen.add(suite)
            suites.append(suite)

    rows: list[str] = []
    # Title banner across A1:G1
    rows.append(
        row_xml(
            1,
            [xml_cell(1, 1, "Smart Hydration Monitoring System - All Test Cases Report", style=1)]
            + [xml_cell(c, 1, "", style=1) for c in range(2, 8)],
            height=34,
        )
    )
    rows.append(row_xml(2, [], height=10))

    # Execution Metadata
    meta = data.get("metadata", {})
    rows.append(
        row_xml(
            3,
            [xml_cell(1, 3, "Execution Summary", style=15)]
            + [xml_cell(c, 3, "", style=15) for c in range(2, 4)],
            height=22,
        )
    )
    meta_rows = [
        ("Workflow Name", meta.get("workflow", "all testcases")),
        ("Executed At (UTC)", meta.get("executedAt", datetime.now(timezone.utc).isoformat())),
        ("Environment", meta.get("environment", "Local / CI")),
        ("Base URL (E2E)", meta.get("baseUrl", "N/A")),
    ]
    for offset, (k, v) in enumerate(meta_rows, start=4):
        rows.append(
            row_xml(
                offset,
                [
                    xml_cell(1, offset, k, style=10),
                    xml_cell(2, offset, v, style=3),
                    xml_cell(3, offset, "", style=3),
                ],
                height=20,
            )
        )

    rows.append(row_xml(8, [], height=10))

    # KPI table with live Excel formulas
    rows.append(
        row_xml(
            9,
            [xml_cell(1, 9, "Metric", style=2), xml_cell(2, 9, "Value", style=2), xml_cell(3, 9, "Notes", style=2)],
            height=22,
        )
    )
    pass_rate = (passed / total) if total else 0.0
    kpi_defs = [
        ("Total Test Cases", total, f"COUNTA('All Test Cases'!A2:A{last_row})", 11, "All suites combined"),
        ("Passed", passed, f'COUNTIF(\'All Test Cases\'!E2:E{last_row},"PASSED")', 7, "Verified passing"),
        ("Failed", failed, f'COUNTIF(\'All Test Cases\'!E2:E{last_row},"FAILED")', 8 if failed else 11, "Requires attention if > 0"),
        ("Skipped", skipped, f'COUNTIF(\'All Test Cases\'!E2:E{last_row},"SKIPPED")', 9 if skipped else 11, "Not run in this execution"),
        ("Pass Rate", round(pass_rate, 6), "IF(B10>0,B11/B10,0)", 12, "Passed / Total"),
    ]
    for i, (label, val, formula, val_style, note) in enumerate(kpi_defs, start=10):
        rows.append(
            row_xml(
                i,
                [
                    xml_cell(1, i, label, style=10),
                    xml_cell(2, i, val, style=val_style, formula=formula),
                    xml_cell(3, i, note, style=3),
                ],
                height=20,
            )
        )

    rows.append(row_xml(15, [], height=12))

    # Suite breakdown with live COUNTIFS/SUMIFS formulas
    rows.append(
        row_xml(
            16,
            [
                xml_cell(1, 16, "Suite Breakdown", style=15),
                *[xml_cell(c, 16, "", style=15) for c in range(2, 8)],
            ],
            height=22,
        )
    )
    headers = ["Suite", "Platform", "Total", "Passed", "Failed", "Skipped", "Duration (ms)"]
    rows.append(row_xml(17, [xml_cell(c, 17, h, style=2) for c, h in enumerate(headers, start=1)], height=22))

    row_num = 18
    for idx, suite in enumerate(suites):
        suite_items = [r for r in results if r.get("suite") == suite]
        platform = suite_items[0].get("platform", "") if suite_items else ""
        s_total = len(suite_items)
        s_pass = sum(1 for r in suite_items if r.get("status") == "PASSED")
        s_fail = sum(1 for r in suite_items if r.get("status") == "FAILED")
        s_skip = sum(1 for r in suite_items if r.get("status") == "SKIPPED")
        s_dur = round(sum(float(r.get("durationMs") or 0) for r in suite_items), 2)
        z_text = 3 if idx % 2 == 0 else 4
        z_num = 5 if idx % 2 == 0 else 6
        esc_suite = suite.replace('"', '""')
        rows.append(
            row_xml(
                row_num,
                [
                    xml_cell(1, row_num, suite, style=z_text),
                    xml_cell(2, row_num, platform, style=z_text),
                    xml_cell(3, row_num, s_total, style=z_num, formula=f'COUNTIF(\'All Test Cases\'!B2:B{last_row},"{esc_suite}")'),
                    xml_cell(4, row_num, s_pass, style=z_num, formula=f'COUNTIFS(\'All Test Cases\'!B2:B{last_row},"{esc_suite}",\'All Test Cases\'!E2:E{last_row},"PASSED")'),
                    xml_cell(5, row_num, s_fail, style=z_num, formula=f'COUNTIFS(\'All Test Cases\'!B2:B{last_row},"{esc_suite}",\'All Test Cases\'!E2:E{last_row},"FAILED")'),
                    xml_cell(6, row_num, s_skip, style=z_num, formula=f'COUNTIFS(\'All Test Cases\'!B2:B{last_row},"{esc_suite}",\'All Test Cases\'!E2:E{last_row},"SKIPPED")'),
                    xml_cell(7, row_num, s_dur, style=z_num, formula=f'SUMIF(\'All Test Cases\'!B2:B{last_row},"{esc_suite}",\'All Test Cases\'!F2:F{last_row})'),
                ],
                height=20,
            )
        )
        row_num += 1

    if suites:
        end_suite_row = row_num - 1
        dur_total = round(sum(float(r.get("durationMs") or 0) for r in results), 2)
        rows.append(
            row_xml(
                row_num,
                [
                    xml_cell(1, row_num, "TOTAL", style=10),
                    xml_cell(2, row_num, "All Platforms", style=10),
                    xml_cell(3, row_num, total, style=11, formula=f"SUM(C18:C{end_suite_row})"),
                    xml_cell(4, row_num, passed, style=11, formula=f"SUM(D18:D{end_suite_row})"),
                    xml_cell(5, row_num, failed, style=11, formula=f"SUM(E18:E{end_suite_row})"),
                    xml_cell(6, row_num, skipped, style=11, formula=f"SUM(F18:F{end_suite_row})"),
                    xml_cell(7, row_num, dur_total, style=11, formula=f"SUM(G18:G{end_suite_row})"),
                ],
                height=22,
            )
        )

    merges = ["A1:G1", "A3:C3", "B4:C4", "B5:C5", "B6:C6", "B7:C7", "A16:G16"]
    return build_sheet_xml(
        rows,
        [34, 28, 12, 12, 12, 12, 16],
        merges=merges,
        show_gridlines=False,
    )


def build_all_cases_sheet(results: list[dict]) -> str:
    headers = [
        "S.No",
        "Suite",
        "Platform",
        "Test Case Name",
        "Status",
        "Duration (ms)",
        "Details / Error",
        "Executed At",
    ]
    rows = [row_xml(1, [xml_cell(c, 1, h, style=2) for c, h in enumerate(headers, start=1)], height=24)]
    for idx, item in enumerate(results, start=1):
        r = idx + 1
        z_text = 3 if idx % 2 == 1 else 4
        z_num = 5 if idx % 2 == 1 else 6
        z_ctr = 13 if idx % 2 == 1 else 14
        dur = round(float(item.get("durationMs") or 0), 2)
        rows.append(
            row_xml(
                r,
                [
                    xml_cell(1, r, idx, style=z_ctr),
                    xml_cell(2, r, item.get("suite", ""), style=z_text),
                    xml_cell(3, r, item.get("platform", ""), style=z_text),
                    xml_cell(4, r, item.get("name", ""), style=z_text),
                    xml_cell(5, r, item.get("status", "UNKNOWN"), style=status_style(item.get("status", ""))),
                    xml_cell(6, r, dur, style=z_num),
                    xml_cell(7, r, item.get("details", ""), style=z_text),
                    xml_cell(8, r, item.get("executedAt", ""), style=z_ctr),
                ],
                height=19,
            )
        )
    last_row = max(2, len(results) + 1)
    return build_sheet_xml(
        rows,
        [8, 28, 26, 46, 12, 14, 52, 26],
        freeze_row=1,
        auto_filter=f"A1:H{last_row}",
    )


def build_hydration_sheet(hydration_cases: list[dict]) -> str:
    headers = [
        "Case #",
        "Test Name",
        "Weight (kg)",
        "Height (cm)",
        "Age",
        "Gender",
        "Lifestyle",
        "Temp (C)",
        "Humidity (%)",
        "Activity (min)",
        "Steps",
        "Base (ml)",
        "BMI Adj (ml)",
        "Lifestyle (ml)",
        "Activity (ml)",
        "Weather (ml)",
        "Final Goal (ml)",
        "Status",
        "Duration (ms)",
    ]
    rows = [row_xml(1, [xml_cell(c, 1, h, style=2) for c, h in enumerate(headers, start=1)], height=28)]
    for idx, item in enumerate(hydration_cases, start=1):
        r = idx + 1
        z_text = 3 if idx % 2 == 1 else 4
        z_num = 5 if idx % 2 == 1 else 6
        z_ctr = 13 if idx % 2 == 1 else 14
        inp = item.get("input", {})
        out = item.get("output", {})
        rows.append(
            row_xml(
                r,
                [
                    xml_cell(1, r, idx, style=z_ctr),
                    xml_cell(2, r, item.get("name", ""), style=z_text),
                    xml_cell(3, r, inp.get("weightKg", 0), style=z_num),
                    xml_cell(4, r, inp.get("heightCm", 0), style=z_num),
                    xml_cell(5, r, inp.get("age", 0), style=z_num),
                    xml_cell(6, r, inp.get("gender", ""), style=z_ctr),
                    xml_cell(7, r, inp.get("lifestyle", ""), style=z_ctr),
                    xml_cell(8, r, inp.get("temperatureC", 0), style=z_num),
                    xml_cell(9, r, inp.get("humidity", 0), style=z_num),
                    xml_cell(10, r, inp.get("activityMinutes", 0), style=z_num),
                    xml_cell(11, r, inp.get("steps", 0), style=z_num),
                    xml_cell(12, r, out.get("baseMl", 0), style=z_num),
                    xml_cell(13, r, out.get("bmiAdjustmentMl", 0), style=z_num),
                    xml_cell(14, r, out.get("lifestyleBonusMl", 0), style=z_num),
                    xml_cell(15, r, out.get("activityBonusMl", 0), style=z_num),
                    xml_cell(16, r, out.get("weatherBonusMl", 0), style=z_num),
                    xml_cell(17, r, out.get("finalGoalMl", 0), style=z_num),
                    xml_cell(18, r, item.get("status", "UNKNOWN"), style=status_style(item.get("status", ""))),
                    xml_cell(19, r, round(float(item.get("durationMs") or 0), 2), style=z_num),
                ],
                height=18,
            )
        )
    last_row = max(2, len(hydration_cases) + 1)
    return build_sheet_xml(
        rows,
        [8, 34, 11, 11, 7, 10, 12, 10, 12, 13, 10, 10, 12, 13, 12, 12, 14, 11, 13],
        freeze_row=1,
        auto_filter=f"A1:S{last_row}",
    )


def build_e2e_sheet(e2e_cases: list[dict]) -> str:
    headers = [
        "S.No",
        "Suite",
        "Platform",
        "Scenario",
        "Status",
        "Duration (ms)",
        "Details / Error",
        "Executed At",
    ]
    rows = [row_xml(1, [xml_cell(c, 1, h, style=2) for c, h in enumerate(headers, start=1)], height=24)]
    for idx, item in enumerate(e2e_cases, start=1):
        r = idx + 1
        z_text = 3 if idx % 2 == 1 else 4
        z_num = 5 if idx % 2 == 1 else 6
        z_ctr = 13 if idx % 2 == 1 else 14
        rows.append(
            row_xml(
                r,
                [
                    xml_cell(1, r, idx, style=z_ctr),
                    xml_cell(2, r, item.get("suite", ""), style=z_text),
                    xml_cell(3, r, item.get("platform", ""), style=z_text),
                    xml_cell(4, r, item.get("name", ""), style=z_text),
                    xml_cell(5, r, item.get("status", "UNKNOWN"), style=status_style(item.get("status", ""))),
                    xml_cell(6, r, round(float(item.get("durationMs") or 0), 2), style=z_num),
                    xml_cell(7, r, item.get("details", ""), style=z_text),
                    xml_cell(8, r, item.get("executedAt", ""), style=z_ctr),
                ],
                height=20,
            )
        )
    last_row = max(2, len(e2e_cases) + 1)
    return build_sheet_xml(
        rows,
        [8, 26, 26, 52, 12, 14, 52, 26],
        freeze_row=1,
        auto_filter=f"A1:H{last_row}",
    )


def write_xlsx(input_json: Path, output_xlsx: Path) -> None:
    data = json.loads(input_json.read_text(encoding="utf-8"))
    results = data.get("results", [])
    hydration_cases = [r for r in results if r.get("suite") == "Backend 1000 Hydration Cases"]
    e2e_cases = [r for r in results if "E2E" in (r.get("suite") or "")]

    output_xlsx.parent.mkdir(parents=True, exist_ok=True)

    content_types = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet4.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>"""

    root_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>"""

    workbook_xml = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Summary" sheetId="1" r:id="rId1"/>
    <sheet name="All Test Cases" sheetId="2" r:id="rId2"/>
    <sheet name="Hydration 1000 Cases" sheetId="3" r:id="rId3"/>
    <sheet name="E2E Results" sheetId="4" r:id="rId4"/>
  </sheets>
  <calcPr fullCalcOnLoad="1"/>
</workbook>"""

    workbook_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet4.xml"/>
  <Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>"""

    with zipfile.ZipFile(output_xlsx, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", content_types)
        zf.writestr("_rels/.rels", root_rels)
        zf.writestr("xl/workbook.xml", workbook_xml)
        zf.writestr("xl/_rels/workbook.xml.rels", workbook_rels)
        zf.writestr("xl/styles.xml", build_styles_xml())
        zf.writestr("xl/worksheets/sheet1.xml", build_summary_sheet(data))
        zf.writestr("xl/worksheets/sheet2.xml", build_all_cases_sheet(results))
        zf.writestr("xl/worksheets/sheet3.xml", build_hydration_sheet(hydration_cases))
        zf.writestr("xl/worksheets/sheet4.xml", build_e2e_sheet(e2e_cases))

    print(f"Excel report written to: {output_xlsx}")
    print(f"Sheets: Summary, All Test Cases ({len(results)} rows), Hydration 1000 Cases ({len(hydration_cases)} rows), E2E Results ({len(e2e_cases)} rows)")


def main() -> int:
    if len(sys.argv) < 3:
        print("Usage: build_excel.py <input-json> <output-xlsx>", file=sys.stderr)
        return 2
    write_xlsx(Path(sys.argv[1]), Path(sys.argv[2]))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
