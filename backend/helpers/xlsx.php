<?php
// Builds a simple .xlsx file (no libraries needed, uses PHP's ZipArchive).

// Column number to letters: 0 -> A, 26 -> AA
function xlsx_col(int $i): string
{
    $s = '';
    for ($i++; $i > 0; $i = intdiv($i - 1, 26)) {
        $s = chr(65 + ($i - 1) % 26) . $s;
    }
    return $s;
}

// Safe text for XML. A leading = + - @ is blocked so Excel never runs it as a formula.
function xlsx_text($value): string
{
    $v = (string) $value;
    $v = preg_replace('/[^\x{9}\x{A}\x{D}\x{20}-\x{D7FF}\x{E000}-\x{FFFD}]/u', '', $v) ?? '';
    if ($v !== '' && strpos("=+-@", $v[0]) !== false) {
        $v = "'" . $v;
    }
    return htmlspecialchars($v, ENT_XML1 | ENT_QUOTES, 'UTF-8');
}

// Sends the file to the browser
function xlsx_download(string $filename, array $headers, array $rows, array $widths = []): void
{
    $sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        . '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">';

    if ($widths) {
        $sheet .= '<cols>';
        foreach ($widths as $i => $w) {
            $n = $i + 1;
            $sheet .= "<col min=\"$n\" max=\"$n\" width=\"$w\" customWidth=\"1\"/>";
        }
        $sheet .= '</cols>';
    }

    $sheet .= '<sheetData>';
    $all = array_merge([$headers], $rows);
    foreach ($all as $r => $row) {
        $num    = $r + 1;
        $sheet .= "<row r=\"$num\">";
        foreach (array_values($row) as $c => $cell) {
            $ref   = xlsx_col($c) . $num;
            $style = $r === 0 ? ' s="1"' : ' s="2"';   // 1 = bold header, 2 = wrapped text
            $sheet .= "<c r=\"$ref\" t=\"inlineStr\"$style><is><t xml:space=\"preserve\">" . xlsx_text($cell) . '</t></is></c>';
        }
        $sheet .= '</row>';
    }
    $sheet .= '</sheetData></worksheet>';

    $files = [
        '[Content_Types].xml' => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
        '_rels/.rels' => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
        'xl/workbook.xml' => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Enquiries" sheetId="1" r:id="rId1"/></sheets></workbook>',
        'xl/_rels/workbook.xml.rels' => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
        'xl/styles.xml' => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF002789"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
        'xl/worksheets/sheet1.xml' => $sheet,
    ];

    $tmp = tempnam(sys_get_temp_dir(), 'xlsx');
    $zip = new ZipArchive();
    if ($zip->open($tmp, ZipArchive::OVERWRITE) !== true) {
        json_error('Could not create the Excel file', 500);
    }
    foreach ($files as $name => $xml) {
        $zip->addFromString($name, $xml);
    }
    $zip->close();

    header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('Content-Length: ' . filesize($tmp));
    header('Access-Control-Expose-Headers: Content-Disposition');
    readfile($tmp);
    unlink($tmp);
    exit;
}

// A styled report: navy title band, info line, header row, striped rows, coloured status cells,
// frozen header and filter buttons. $statusCol = column number (0-based) holding "New" / "Read".
function xlsx_report(string $filename, string $title, string $info, array $headers, array $rows, array $widths, int $statusCol): void
{
    $cols = count($headers);
    $last = xlsx_col($cols - 1);
    $hdrRow = 3;
    $lastRow = $hdrRow + count($rows);

    $sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        . '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        . '<sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="' . $hdrRow . '" topLeftCell="A' . ($hdrRow + 1) . '" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
        . '<sheetFormatPr defaultRowHeight="15"/><cols>';
    foreach ($widths as $i => $w) {
        $n = $i + 1;
        $sheet .= "<col min=\"$n\" max=\"$n\" width=\"$w\" customWidth=\"1\"/>";
    }
    $sheet .= '</cols><sheetData>';

    // Row 1 title and row 2 info: the first cell has the text, the rest only carry the colour (they are merged)
    $band = function (int $num, string $text, int $style, int $height) use ($cols) {
        $x = "<row r=\"$num\" ht=\"$height\" customHeight=\"1\">";
        for ($c = 0; $c < $cols; $c++) {
            $ref = xlsx_col($c) . $num;
            $x .= $c === 0
                ? "<c r=\"$ref\" t=\"inlineStr\" s=\"$style\"><is><t xml:space=\"preserve\">" . xlsx_text($text) . '</t></is></c>'
                : "<c r=\"$ref\" s=\"$style\"/>";
        }
        return $x . '</row>';
    };
    $sheet .= $band(1, $title, 4, 30) . $band(2, $info, 5, 20);

    $sheet .= "<row r=\"$hdrRow\" ht=\"24\" customHeight=\"1\">";
    foreach ($headers as $c => $h) {
        $sheet .= '<c r="' . xlsx_col($c) . $hdrRow . '" t="inlineStr" s="1"><is><t>' . xlsx_text($h) . '</t></is></c>';
    }
    $sheet .= '</row>';

    foreach ($rows as $r => $row) {
        $num = $hdrRow + 1 + $r;
        $stripe = $r % 2 === 1;
        $sheet .= "<row r=\"$num\">";
        foreach (array_values($row) as $c => $cell) {
            if ($c === $statusCol) {
                $style = strtolower((string) $cell) === 'new' ? 6 : 7;
            } else {
                $style = $stripe ? 3 : 2;
            }
            $sheet .= '<c r="' . xlsx_col($c) . $num . "\" t=\"inlineStr\" s=\"$style\"><is><t xml:space=\"preserve\">" . xlsx_text($cell) . '</t></is></c>';
        }
        $sheet .= '</row>';
    }
    $sheet .= '</sheetData>'
        . "<autoFilter ref=\"A$hdrRow:$last$lastRow\"/>"
        . "<mergeCells count=\"2\"><mergeCell ref=\"A1:{$last}1\"/><mergeCell ref=\"A2:{$last}2\"/></mergeCells></worksheet>";

    $line = '<border><left style="thin"><color rgb="FFD9DCEA"/></left><right style="thin"><color rgb="FFD9DCEA"/></right><top style="thin"><color rgb="FFD9DCEA"/></top><bottom style="thin"><color rgb="FFD9DCEA"/></bottom><diagonal/></border>';
    $fill = fn($rgb) => '<fill><patternFill patternType="solid"><fgColor rgb="FF' . $rgb . '"/></patternFill></fill>';
    $font = fn($sz, $rgb, $bold) => '<font>' . ($bold ? '<b/>' : '') . "<sz val=\"$sz\"/><color rgb=\"FF$rgb\"/><name val=\"Calibri\"/></font>";
    $styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        . '<fonts count="6">' . $font(11, '1A1C2C', false) . $font(11, 'FFFFFF', true) . $font(16, 'FFFFFF', true) . $font(10, '8A4B00', false) . $font(11, '8A4B00', true) . $font(11, '444654', true) . '</fonts>'
        . '<fills count="7"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
        . $fill('002789') . $fill('FFF4E6') . $fill('F3F6FF') . $fill('FFE9CF') . $fill('E6E8F0') . '</fills>'
        . '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' . $line . '</borders>'
        . '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
        . '<cellXfs count="8">'
        . '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
        . '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>'
        . '<xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>'
        . '<xf numFmtId="49" fontId="0" fillId="4" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>'
        . '<xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>'
        . '<xf numFmtId="0" fontId="3" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>'
        . '<xf numFmtId="0" fontId="4" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>'
        . '<xf numFmtId="0" fontId="5" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top"/></xf>'
        . '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

    $files = [
        '[Content_Types].xml' => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
        '_rels/.rels' => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
        'xl/workbook.xml' => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Enquiries" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">Enquiries!$A$' . $hdrRow . ':$' . $last . '$' . $lastRow . '</definedName></definedNames></workbook>',
        'xl/_rels/workbook.xml.rels' => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
        'xl/styles.xml' => $styles,
        'xl/worksheets/sheet1.xml' => $sheet,
    ];

    $tmp = tempnam(sys_get_temp_dir(), 'xlsx');
    $zip = new ZipArchive();
    if ($zip->open($tmp, ZipArchive::OVERWRITE) !== true) {
        json_error('Could not create the Excel file', 500);
    }
    foreach ($files as $name => $xml) {
        $zip->addFromString($name, $xml);
    }
    $zip->close();

    header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('Content-Length: ' . filesize($tmp));
    header('Access-Control-Expose-Headers: Content-Disposition');
    readfile($tmp);
    unlink($tmp);
    exit;
}
