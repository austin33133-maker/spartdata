import { Header, Footer } from "@/components/layout";
import Link from "next/link";
import { DAILY_BONUS_QUOTA } from "@/lib/quota";

export default function ActivityPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <span className="rounded-full bg-red-100 px-4 py-1 text-red-600">限时活动</span>
        <h1 className="mt-6 text-4xl font-bold">会员限时优惠</h1>
        <p className="mt-4 text-xl text-gray-500">
          专业版年费立减 50% · 每日签到 {DAILY_BONUS_QUOTA} pt
        </p>
        <Link
          href="/me/membership"
          className="mt-8 inline-block rounded-xl bg-hermes px-8 py-4 text-lg text-white"
        >
          立即参与
        </Link>
      </div>
      <Footer />
    </div>
  );
}
