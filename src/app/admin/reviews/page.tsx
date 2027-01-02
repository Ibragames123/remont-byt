import type { Metadata } from "next";
import { ReviewsAdmin } from "./reviews-admin";

export const metadata: Metadata = {
  title: "Отзывы — админка",
  robots: { index: false, follow: false },
};

export default function AdminReviewsPage() {
  return (
    <main className="container py-10 sm:py-14">
      <ReviewsAdmin />
    </main>
  );
}
