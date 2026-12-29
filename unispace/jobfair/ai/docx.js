/* a small Word file made in the browser: no server, no library. blocks: [type, text | rows] */
function docxBlob(blocks) {
  const X = s => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const run = (t, sz, b, c) => '<w:r><w:rPr><w:rFonts w:ascii="Malgun Gothic" w:hAnsi="Malgun Gothic" w:eastAsia="맑은 고딕"/>' + (b ? '<w:b/>' : '') + (c ? '<w:color w:val="' + c + '"/>' : '') + '<w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/></w:rPr><w:t xml:space="preserve">' + X(t) + '</w:t></w:r>';
  const par = (r, before, after, extra) => '<w:p><w:pPr>' + (extra || '') + '<w:spacing w:before="' + before + '" w:after="' + after + '" w:line="276" w:lineRule="auto"/></w:pPr>' + r + '</w:p>';
  const cell = (w, r, fill) => '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + (fill ? '<w:shd w:val="clear" w:color="auto" w:fill="' + fill + '"/>' : '') + '<w:vAlign w:val="center"/></w:tcPr>' + par(r, 50, 50) + '</w:tc>';
  const line = '<w:{0} w:val="single" w:sz="4" w:space="0" w:color="B8BFCA"/>', bd = ['top','left','bottom','right','insideH','insideV'].map(k => line.replace('{0}', k)).join('');
  const table = rows => '<w:tbl><w:tblPr><w:tblW w:w="9638" w:type="dxa"/><w:tblBorders>' + bd + '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="120" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="2200"/><w:gridCol w:w="7438"/></w:tblGrid>' + rows.map(r => '<w:tr>' + cell(2200, run(r[0], 20, true, '3A4456'), 'F2F4F8') + cell(7438, run(r[1], 21)) + '</w:tr>').join('') + '</w:tbl><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="140" w:lineRule="exact"/></w:pPr></w:p>';
  const T = {
    title:t => par(run(t, 40, true), 0, 40), sub:t => par(run(t, 24, true, 'B4480C'), 0, 200),
    h:t => par(run(t, 25, true, '1E2A44'), 200, 90, '<w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="10" w:space="3" w:color="1E2A44"/></w:pBdr>'),
    b:t => par(run(t, 22, true), 120, 40, '<w:keepNext/>'), p:t => par(run(t, 21), 0, 70), s:t => par(run(t, 18, false, '6B7588'), 0, 70),
    li:t => par(run(t, 21), 0, 40, '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>'), table
  };
  const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', PK = 'http://schemas.openxmlformats.org/package/2006/', OD = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', CTW = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
  const files = [
    ['[Content_Types].xml', H + '<Types xmlns="' + PK + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="' + CTW + 'document.main+xml"/><Override PartName="/word/numbering.xml" ContentType="' + CTW + 'numbering+xml"/><Override PartName="/word/styles.xml" ContentType="' + CTW + 'styles+xml"/></Types>'],
    ['_rels/.rels', H + '<Relationships xmlns="' + PK + 'relationships"><Relationship Id="rId1" Type="' + OD + '/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/_rels/document.xml.rels', H + '<Relationships xmlns="' + PK + 'relationships"><Relationship Id="rId1" Type="' + OD + '/numbering" Target="numbering.xml"/><Relationship Id="rId2" Type="' + OD + '/styles" Target="styles.xml"/></Relationships>'],
    ['word/styles.xml', H + '<w:styles ' + NS + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Malgun Gothic" w:hAnsi="Malgun Gothic" w:eastAsia="맑은 고딕"/><w:sz w:val="21"/><w:lang w:val="ko-KR" w:eastAsia="ko-KR"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>'],
    ['word/numbering.xml', H + '<w:numbering ' + NS + '><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="360" w:hanging="240"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>'],
    ['word/document.xml', H + '<w:document ' + NS + '><w:body>' + blocks.map(b => T[b[0]](b[1])).join('') + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="600" w:footer="600" w:gutter="0"/></w:sectPr></w:body></w:document>']
  ];
  /* zip without compression */
  const tb = Array.from({length:256}, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = u => { let c = 0xFFFFFFFF; for (const x of u) c = tb[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const enc = new TextEncoder(), out = [], dir = []; let at = 0;
  const pack = l => { const a = new Uint8Array(l.reduce((t, x) => t + x[1], 0)), v = new DataView(a.buffer); let i = 0; l.forEach(x => { x[1] === 4 ? v.setUint32(i, x[0], true) : v.setUint16(i, x[0], true); i += x[1]; }); return a; };
  files.forEach(f => {
    const n = enc.encode(f[0]), u = enc.encode(f[1]), c = crc(u), common = [[20,2],[0x800,2],[0,2],[0,2],[0x5C21,2],[c,4],[u.length,4],[u.length,4],[n.length,2],[0,2]];
    const h = pack([[0x04034b50,4]].concat(common)); out.push(h, n, u);
    dir.push(pack([[0x02014b50,4],[20,2]].concat(common, [[0,2],[0,2],[0,2],[0,4],[at,4]])), n); at += h.length + n.length + u.length;
  });
  const size = dir.reduce((t, x) => t + x.length, 0);
  return new Blob(out.concat(dir, [pack([[0x06054b50,4],[0,2],[0,2],[files.length,2],[files.length,2],[size,4],[at,4],[0,2]])]), {type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
