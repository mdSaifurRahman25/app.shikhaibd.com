import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { resolveCourseCover } from "@/lib/course-cover";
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
    <Card className="group flex h-full flex-col overflow-hidden border-[#E8E4DC] bg-white transition hover:border-[#1B6B44]/45">
      <div className="relative aspect-video w-full overflow-hidden bg-[#16181D]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolveCourseCover(course)}
          alt={course.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge variant="default" className="border-white/20 bg-white/95 text-[#166534] backdrop-blur-sm">
            {course.category}
          </Badge>
          <Badge variant="cyan" className="border-white/20 bg-white/95 capitalize text-[#0369A1] backdrop-blur-sm">
            {course.level}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <Link
            href={`/courses/${course.slug}`}
            className="line-clamp-2 font-serif text-lg font-semibold text-[#16181D] transition group-hover:text-[#1B6B44]"
          >
            {course.title}
          </Link>

          <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#57534E]">
            {course.description}
          </p>

          {instructor && (
            <p className="mt-3 text-xs text-[#78716C]">
              By{" "}
              {instructor.academySlug ? (
                <Link
                  href={`/academy/${instructor.academySlug}`}
                  className="font-semibold text-[#1B6B44] hover:underline"
                >
                  {instructor.academyName || instructor.name}
                </Link>
              ) : (
                <span className="font-semibold text-[#16181D]">
                  {instructor.name}
                </span>
              )}
            </p>
          )}
        </div>

        <div className="mt-5 border-t border-[#EFECE6] pt-4">
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="font-serif text-lg font-bold text-[#16181D]">
              {course.price === 0
                ? "Free"
                : `৳${course.price.toLocaleString("en-BD")}`}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 font-medium",
                isFull ? "text-rose-600" : "text-[#166534]"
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
