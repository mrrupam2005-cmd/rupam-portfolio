import { NextResponse } from "next/server";
import { getSocialSnapshot, refreshSocialSnapshot } from "@/lib/social-sources";

export async function GET() {
  try {
    const snapshot = await getSocialSnapshot();
    return NextResponse.json({
      ok: true,
      syncedAt: snapshot.syncedAt,
      githubUsername: snapshot.githubUsername,
      githubSynced: snapshot.githubSynced,
      repoCount: snapshot.repos.length,
      localSourceCount: snapshot.localSources.length,
      cacheSource: snapshot.cacheSource,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to read social knowledge snapshot." },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const snapshot = await refreshSocialSnapshot();
    return NextResponse.json({
      ok: true,
      syncedAt: snapshot.syncedAt,
      githubUsername: snapshot.githubUsername,
      githubSynced: snapshot.githubSynced,
      repoCount: snapshot.repos.length,
      localSourceCount: snapshot.localSources.length,
      cacheSource: snapshot.cacheSource,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to force-refresh GitHub/source cache." },
      { status: 500 }
    );
  }
}
