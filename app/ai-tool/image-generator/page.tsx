import { Suspense } from "react";
import ImageGeneratorClient from "./ImageGeneratorClient";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-8 text-center">加载中...</div>}>
      <ImageGeneratorClient />
    </Suspense>
  );
}
