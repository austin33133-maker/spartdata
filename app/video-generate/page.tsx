import { Suspense } from "react";
import VideoGeneratePage from "./VideoGenerateClient";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-8 text-center">加载中...</div>}>
      <VideoGeneratePage />
    </Suspense>
  );
}
