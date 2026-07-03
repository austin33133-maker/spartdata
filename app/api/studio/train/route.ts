import { promises as fs } from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { fetchSelfFromRequest } from "@/lib/studio-auth-server";

const DATA_DIR = path.join(process.cwd(), ".data", "train");

interface TrainJob {
  id: string;
  userId: string;
  name: string;
  trigger: string;
  imageCount: number;
  status: "queued" | "training" | "done" | "failed";
  createdAt: string;
}

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function advanceTrainJobs(jobs: TrainJob[]): Promise<TrainJob[]> {
  const now = Date.now();
  return jobs.map((job) => {
    const age = now - new Date(job.createdAt).getTime();
    if (job.status === "queued" && age > 15000) return { ...job, status: "training" as const };
    if (job.status === "training" && age > 90000) return { ...job, status: "done" as const };
    return job;
  });
}

export async function GET(request: NextRequest) {
  const user = await fetchSelfFromRequest(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureDir();
  const file = path.join(DATA_DIR, `${user.id}.json`);
  try {
    const raw = await fs.readFile(file, "utf-8");
    let jobs = JSON.parse(raw) as TrainJob[];
    const advanced = await advanceTrainJobs(jobs);
    if (JSON.stringify(advanced) !== JSON.stringify(jobs)) {
      jobs = advanced;
      await fs.writeFile(file, JSON.stringify(jobs, null, 0), "utf-8");
    }
    return NextResponse.json({ jobs });
  } catch {
    return NextResponse.json({ jobs: [] });
  }
}

export async function POST(request: NextRequest) {
  const user = await fetchSelfFromRequest(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (!body?.name?.trim() || !body?.trigger?.trim()) {
    return NextResponse.json({ error: "Missing name or trigger" }, { status: 400 });
  }
  const imageCount = Number(body.imageCount) || 0;
  if (imageCount < 10) {
    return NextResponse.json({ error: "Need at least 10 training images" }, { status: 400 });
  }

  await ensureDir();
  const file = path.join(DATA_DIR, `${user.id}.json`);
  let jobs: TrainJob[] = [];
  try {
    jobs = JSON.parse(await fs.readFile(file, "utf-8")) as TrainJob[];
  } catch {
    jobs = [];
  }

  const job: TrainJob = {
    id: `train-${Date.now()}`,
    userId: user.id,
    name: String(body.name).trim(),
    trigger: String(body.trigger).trim(),
    imageCount,
    status: "queued",
    createdAt: new Date().toISOString(),
  };

  jobs = [job, ...jobs].slice(0, 20);
  await fs.writeFile(file, JSON.stringify(jobs, null, 0), "utf-8");

  return NextResponse.json({ job, jobs });
}
