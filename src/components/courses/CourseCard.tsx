import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CourseItem } from "@/types/course.types";

interface CourseCardProps {
  course: CourseItem;
}

export default function CourseCard({ course }: CourseCardProps) {
  const remainingSeats = Math.max(0, course.seatLimit - course.enrolledCount);
  const isFull = remainingSeats <= 0;
  const instructor =
    typeof course.instructorId === "object" ? course.instructorId : null;

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition hover:border-indigo-500/45">
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={course.thumbnail}
          alt={course.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge variant="default" className="bg-black/75 backdrop-blur-sm">
            {course.category}
          </Badge>
          <Badge variant="cyan" className="bg-black/75 capitalize backdrop-blur-sm">
            {course.level}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <Link
            href={`/courses/${course.slug}`}
            className="line-clamp-2 text-base font-semibold text-white transition group-hover:text-indigo-300"
          >
            {course.title}
          </Link>

          <p className="mt-2 line-clamp-2 text-xs leading-5 text-zinc-400">
            {course.description}
          </p>

          {instructor && (
            <p className="mt-3 text-xs text-zinc-400">
              By{" "}
              {instructor.academySlug ? (
                <Link
                  href={`/academy/${instructor.academySlug}`}
                  className="font-medium text-cyan-400 hover:underline"
                >
                  {instructor.academyName || instructor.name}
                </Link>
              ) : (
                <span className="font-medium text-zinc-200">
                  {instructor.name}
                </span>
              )}
            </p>
          )}
        </div>

        <div className="mt-5 border-t border-white/10 pt-4">
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="text-lg font-bold text-white">
              {course.price === 0
                ? "Free"
                : `৳${course.price.toLocaleString("en-BD")}`}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 font-medium",
                isFull ? "text-rose-400" : "text-emerald-400"
              )}
            >
              <Users className="h-3.5 w-3.5" />
              {isFull ? "Seats Full" : `${remainingSeats} seats left`}
            </span>
          </div>

          <Link
            href={`/courses/${course.slug}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full")}
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
