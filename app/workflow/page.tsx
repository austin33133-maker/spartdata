"use client";

import { Suspense } from "react";
import WorkflowClient from "./WorkflowClient";

export default function WorkflowPage() {
  return (
    <Suspense fallback={null}>
      <WorkflowClient />
    </Suspense>
  );
}
