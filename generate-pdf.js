import fs from 'fs';
import MarkdownIt from 'markdown-it';
import htmlPdf from 'html-pdf-node';

// Configurar markdown-it
const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true
});

// Ler o arquivo markdown
const markdownContent = fs.readFileSync('DOCUMENTACAO_PROJETO.md', 'utf8');

// Converter para HTML
const htmlContent = md.render(markdownContent);

// Template HTML com estilos
const fullHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>MFITpersonal - Documentação Técnica</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background: white;
        }
        h1 {
            color: #2563eb;
            border-bottom: 3px solid #2563eb;
            padding-bottom: 10px;
            margin-top: 30px;
        }
        h2 {
            color: #059669;
            border-bottom: 2px solid #059669;
            padding-bottom: 8px;
            margin-top: 25px;
        }
        h3 {
            color: #7c3aed;
            margin-top: 20px;
        }
        h4 {
            color: #dc2626;
            margin-top: 15px;
        }
        code {
            background: #f3f4f6;
            padding: 2px 6px;
            border-radius: 4px;
            font-family: 'Courier New', Courier, monospace;
            font-size: 0.9em;
        }
        pre {
            background: #1f2937;
            color: #f9fafb;
            padding: 15px;
            border-radius: 8px;
            overflow-x: auto;
            margin: 15px 0;
        }
        pre code {
            background: none;
            padding: 0;
            color: #f9fafb;
        }
        blockquote {
            border-left: 4px solid #2563eb;
            padding-left: 20px;
            margin: 15px 0;
            background: #f8fafc;
            padding: 15px 20px;
            border-radius: 0 8px 8px 0;
        }
        table {
            border-collapse: collapse;
            width: 100%;
            margin: 15px 0;
        }
        th, td {
            border: 1px solid #d1d5db;
            padding: 12px;
            text-align: left;
        }
        th {
            background: #f3f4f6;
            font-weight: bold;
        }
        .toc {
            background: #f8fafc;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }
        .toc h2 {
            margin-top: 0;
            color: #374151;
            border-bottom: 1px solid #d1d5db;
        }
        .highlight {
            background: #fef3c7;
            padding: 10px;
            border-radius: 6px;
            border-left: 4px solid #f59e0b;
            margin: 10px 0;
        }
        .page-break {
            page-break-before: always;
        }
        @media print {
            body { font-size: 12px; }
            h1 { font-size: 18px; }
            h2 { font-size: 16px; }
            h3 { font-size: 14px; }
        }
    </style>
</head>
<body>
    ${htmlContent}
</body>
</html>
`;

// Configurações do PDF
const options = {
    format: 'A4',
    printBackground: true,
    margin: {
        top: '20mm',
        bottom: '20mm',
        left: '15mm',
        right: '15mm'
    }
};

// Gerar PDF
const file = { content: fullHtml };

htmlPdf.generatePdf(file, options).then(pdfBuffer => {
    fs.writeFileSync('MFITpersonal_Documentacao_Tecnica.pdf', pdfBuffer);
    console.log('PDF gerado com sucesso: MFITpersonal_Documentacao_Tecnica.pdf');
}).catch(error => {
    console.error('Erro ao gerar PDF:', error);
});