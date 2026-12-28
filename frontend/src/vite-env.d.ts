/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Html2Pdf {
  set: (opt: Record<string, unknown>) => Html2Pdf;
  from: (el: HTMLElement) => Html2Pdf;
  outputPdf: (type: "blob") => Promise<Blob>;
}

interface Window {
  html2pdf?: () => Html2Pdf;
}
