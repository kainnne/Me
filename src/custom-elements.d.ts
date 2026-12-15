import "react";
// <kain-ai-mark>: the KAIN³E AI wordmark web component from public/ai-mark.js.
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "kain-ai-mark": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
    }
  }
}
