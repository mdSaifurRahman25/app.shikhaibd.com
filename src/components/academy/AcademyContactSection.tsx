"use client";

import Link from "next/link";
import {
  LifeBuoy,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useTenantBrand } from "@/hooks/useTenantBrand";

interface AcademyContactSectionProps {
  compact?: boolean;
}

export default function AcademyContactSection({
  compact = false,
}: AcademyContactSectionProps) {
  const { brand, displayName } = useTenantBrand();
  const whatsappClean = (brand?.whatsapp || "").replace(/[^\d]/g, "");

  return (
    <section className={cn(compact ? "py-10" : "py-8")}>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="default" className="mb-2">
            Contact {displayName}
          </Badge>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-[#16181D] sm:text-3xl">
            Have Questions? Reach Out Anytime
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#57534E]">
            Need help choosing the right course, checking batch schedules, or
            completing enrollment? Connect with our team directly.
          </p>
        </div>
        {compact && (
          <Link
            href="/contact"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "self-start sm:self-auto"
            )}
          >
            Full Contact Details →
          </Link>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E7F3EC] text-[#166534]">
            <Phone className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-serif text-lg font-bold text-[#16181D]">
            WhatsApp &amp; Helpline
          </h3>
          <p className="mt-1.5 text-sm text-[#57534E]">
            {brand?.whatsapp
              ? brand.whatsapp
              : "Direct helpline available inside your student portal."}
          </p>
          {whatsappClean && (
            <a
              href={`https://wa.me/${whatsappClean}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B6B44] hover:underline"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Message on WhatsApp →
            </a>
          )}
        </Card>

        <Card className="p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF2E9] text-[#B8581E]">
            <MapPin className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-serif text-lg font-bold text-[#16181D]">
            Academy Address
          </h3>
          <p className="mt-1.5 text-sm text-[#57534E]">
            {brand?.address || "Dhaka, Bangladesh (Online & Hybrid Batches)"}
          </p>
        </Card>

        <Card className="p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <LifeBuoy className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-serif text-lg font-bold text-[#16181D]">
            Student Support Desk
          </h3>
          <p className="mt-1.5 text-sm text-[#57534E]">
            Already enrolled? Open a support ticket with screenshots inside your
            portal for priority help.
          </p>
          <Link
            href="/login"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B6B44] hover:underline"
          >
            <Send className="h-3.5 w-3.5" />
            Sign In to Open Ticket →
          </Link>
        </Card>
      </div>
    </section>
  );
}
