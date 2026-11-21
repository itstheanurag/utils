"use client";

import type { Tool } from "@/lib/registry";
import {
  ArchiveConvertTool,
  CreateTarTool,
  CreateZipTool,
  ExtractTarTool,
  ExtractZipTool,
  GzipTool,
} from "./archive-tools";
import { CompareFilesTool } from "./compare-tool";
import { DocxConvertTool, TextToDocxTool } from "./docx-tools";
import { SpreadsheetConvertTool } from "./spreadsheet-tools";
import {
  FileInfoTool,
  FileTypeDetectorTool,
  HexViewerTool,
} from "./inspect-tools";
import {
  BulkRenameTool,
  FileJoinerTool,
  FileSplitterTool,
  FileToBase64Tool,
  LineEndingsTool,
  TextEncodingConverterTool,
} from "./transform-tools";
import {
  CsvViewerTool,
  ExcelViewerTool,
  FontViewerTool,
  JsonViewerTool,
  MarkdownViewerTool,
} from "./viewer-tools";

export function FilesTool({ tool }: { tool: Tool }) {
  switch (tool.op) {
    case "create-zip":
      return <CreateZipTool />;
    case "extract-zip":
      return <ExtractZipTool />;
    case "create-tar":
      return <CreateTarTool />;
    case "extract-tar":
      return <ExtractTarTool />;
    case "gzip-compress":
      return <GzipTool mode="compress" />;
    case "gzip-decompress":
      return <GzipTool mode="decompress" />;
    case "zip-to-tar":
      return <ArchiveConvertTool direction="zip-to-tar" />;
    case "tar-to-zip":
      return <ArchiveConvertTool direction="tar-to-zip" />;
    case "docx-to-html":
      return <DocxConvertTool mode="html" />;
    case "docx-to-text":
      return <DocxConvertTool mode="text" />;
    case "docx-to-markdown":
      return <DocxConvertTool mode="markdown" />;
    case "text-to-docx":
      return <TextToDocxTool mode="text" />;
    case "markdown-to-docx":
      return <TextToDocxTool mode="markdown" />;
    case "xlsx-to-csv":
      return <SpreadsheetConvertTool mode="xlsx-to-csv" />;
    case "csv-to-xlsx":
      return <SpreadsheetConvertTool mode="csv-to-xlsx" />;
    case "xlsx-to-json":
      return <SpreadsheetConvertTool mode="xlsx-to-json" />;
    case "json-to-xlsx":
      return <SpreadsheetConvertTool mode="json-to-xlsx" />;
    case "file-type":
      return <FileTypeDetectorTool />;
    case "file-info":
      return <FileInfoTool />;
    case "hex-viewer":
      return <HexViewerTool />;
    case "compare-files":
      return <CompareFilesTool />;
    case "split-file":
      return <FileSplitterTool />;
    case "join-files":
      return <FileJoinerTool />;
    case "bulk-rename":
      return <BulkRenameTool />;
    case "file-to-base64":
      return <FileToBase64Tool />;
    case "encoding-convert":
      return <TextEncodingConverterTool />;
    case "line-endings":
      return <LineEndingsTool />;
    case "csv-viewer":
      return <CsvViewerTool />;
    case "json-viewer":
      return <JsonViewerTool />;
    case "excel-viewer":
      return <ExcelViewerTool />;
    case "markdown-viewer":
      return <MarkdownViewerTool />;
    case "font-viewer":
      return <FontViewerTool />;
    default:
      return (
        <div className="rounded-xl border border-line bg-card p-6 text-sm text-muted">
          This file tool is being prepared. Try another tool in the meantime.
        </div>
      );
  }
}
