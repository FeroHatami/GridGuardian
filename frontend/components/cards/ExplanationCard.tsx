import { FileText } from "lucide-react";

export function ExplanationCard({ title = "Operator Explanation", text }: { title?: string; text: string }) {
  return (
    <article className="panel rounded-lg p-5">
      <div className="mb-3 flex items-center gap-2 text-white">
        <FileText size={18} className="text-green" />
        <h3 className="font-semibold">{title}</h3>
      </div>
      <p className="text-sm leading-7 text-slate-300">{text}</p>
    </article>
  );
}

