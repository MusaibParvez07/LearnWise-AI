import { Badge } from "@/components/ui/badge";

export function PageHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mb-6 animate-rise space-y-3">
      <Badge variant="outline" className="w-fit">{eyebrow}</Badge>
      <div className="max-w-3xl space-y-2">
        <h1 className="text-3xl font-semibold tracking-normal md:text-4xl">{title}</h1>
        <p className="text-base leading-7 text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
