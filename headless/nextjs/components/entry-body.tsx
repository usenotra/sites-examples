import { TabsEnhancer } from "@/components/tabs-enhancer";

// The API's `html` is the rendered Markdown without CSS or scripts.
// app/prose.css styles it, TabsEnhancer turns <Tabs> into real tabs.
export function EntryBody({ html }: { html: string }) {
  return (
    <>
      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      <TabsEnhancer />
    </>
  );
}
