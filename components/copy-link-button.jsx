"use client";
import { toast } from "sonner";
import { Link2 } from "lucide-react";
import { Button } from "./ui/button";

export function CopyLinkButton({ url, label = "Copiar enlace", ...props }) {
  function handleClick() {
    navigator.clipboard.writeText(url ?? window.location.href);
    toast.success("Link copiado");
  }

  return (
    <Button variant="outline" size="sm" onClick={handleClick} {...props}>
      <Link2 />
      {label}
    </Button>
  );
}
