"use client";
import { Suspense } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/lib/components/ui/accordion";
import { MarkdownViewer } from "@/lib/components/ui/markdown-viewer";
import { useNotices } from "@/services/app/state/notices";

export default function Faq() {
  return (
    <main className="bh-page bh-order">
      <h1>자주 묻는 질문</h1>
      <Suspense fallback={<p role="status">불러오는 중…</p>}>
        <Questions />
      </Suspense>
    </main>
  );
}

function Questions() {
  const faqs = useNotices((s) => s.faqs.suspend());
  if (faqs.isError) return <p role="alert">{faqs.error}</p>;
  if (!faqs.data.length)
    return <p className="bh-none">아직 올린 질문이 없어요.</p>;
  return (
    <Accordion type="single" collapsible className="bh-faq">
      {faqs.data.map(({ id, question, answer }) => (
        <AccordionItem key={id} value={id}>
          <AccordionTrigger>{question}</AccordionTrigger>
          <AccordionContent>
            <MarkdownViewer value={answer} className="bh-prose" />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
