"use client";

import { Briefcase, ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import type { JSX } from "react";
import { useCallback, useEffect, useState } from "react";
import { PageError } from "@/components/app/page-state";
import { CareerFileEditors } from "@/components/intelligence/career-file-editors";
import { verifiedSkillNames } from "@/components/intelligence/home-metrics";
import { IntelligenceInsights } from "@/components/intelligence/intelligence-insights";
import JobCard from "@/components/JobCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { JobMatch } from "@/types";
import type { CareerProfileView } from "@/types/career-profile";
import type { IntelligenceReport } from "@/types/intelligence";

export interface LatestJobAnalysis {
  id: string;
  jobs: JobMatch[];
}

const BOARD_COLUMN = "mx-auto w-full max-w-[1100px] space-y-4";
const REGION = "rounded-lg border border-border bg-card p-4 shadow-none";
const PROFILE_ERROR = "Your career file could not be loaded.";
const REPORT_ERROR = "Market insights could not be loaded.";

type HomeBoardStatus = "loading" | "profile-error" | "report-error" | "ready";

export function HomeBoardSkeleton(): JSX.Element {
  return (
    <div
      data-slot="home-board-skeleton"
      aria-hidden="true"
      className={BOARD_COLUMN}
    >
      <div data-slot="skeleton-hero" className={`${REGION} space-y-3`}>
        <Skeleton className="h-12 w-24" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-11 w-40" />
      </div>
      <div data-slot="skeleton-metrics" className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
      <div data-slot="skeleton-gaps" className={REGION}>
        <Skeleton className="h-8 w-full" />
      </div>
      <div data-slot="skeleton-next" className={REGION}>
        <Skeleton className="h-8 w-full" />
      </div>
      <div data-slot="skeleton-verified" className={REGION}>
        <Skeleton className="h-8 w-full" />
      </div>
      <div data-slot="skeleton-strip" className={REGION}>
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}

export function HomeBoardView({
  status,
  onRetryProfile,
  onRetryReport,
  atsScore,
  report,
  profile,
  onProfile,
  latestAnalysis = null,
  loadingJobs = false,
}: {
  status: HomeBoardStatus;
  onRetryProfile: () => void;
  onRetryReport: () => void;
  atsScore: number | null;
  report: IntelligenceReport | null;
  profile: CareerProfileView | null;
  onProfile: (profile: CareerProfileView) => void;
  latestAnalysis?: LatestJobAnalysis | null;
  loadingJobs?: boolean;
}): JSX.Element {
  if (status === "loading") {
    return <HomeBoardSkeleton />;
  }

  if (status === "profile-error") {
    return <PageError message={PROFILE_ERROR} onRetry={onRetryProfile} />;
  }

  if (status === "report-error") {
    return (
      <div className={BOARD_COLUMN}>
        <PageError message={REPORT_ERROR} onRetry={onRetryReport} />
        {profile ? (
          <CareerFileEditors profile={profile} onProfile={onProfile} />
        ) : null}
      </div>
    );
  }

  if (!report || !profile) {
    return <HomeBoardSkeleton />;
  }

  return (
    <div data-slot="home-board" className={BOARD_COLUMN}>
      <IntelligenceInsights
        report={report}
        atsScore={atsScore}
        verifiedSkills={verifiedSkillNames(profile.skills).map((name) => ({
          name,
        }))}
      />
      <HomeRecommendedJobs
        latestAnalysis={latestAnalysis}
        loading={loadingJobs}
      />
      <CareerFileEditors profile={profile} onProfile={onProfile} />
    </div>
  );
}

function HomeRecommendedJobs({
  latestAnalysis,
  loading,
}: {
  latestAnalysis: LatestJobAnalysis | null;
  loading: boolean;
}): JSX.Element {
  const jobs = latestAnalysis?.jobs ?? [];
  const hasJobs = Boolean(latestAnalysis && jobs.length > 0);

  return (
    <section data-slot="home-jobs" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h2 className="flex items-center gap-2 font-medium text-foreground text-sm">
            <Briefcase className="size-4 text-muted-foreground" aria-hidden />
            Recommended for you
          </h2>
          <p className="text-muted-foreground text-sm">
            Top job matches from your latest search.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {hasJobs && latestAnalysis ? (
            <Link
              href={`/analyze?id=${latestAnalysis.id}`}
              className="inline-flex min-h-11 items-center gap-1 font-medium text-primary text-sm hover:underline"
            >
              See all {jobs.length} matches
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          ) : null}
        </div>
      </div>

      {loading ? (
        <div data-slot="home-jobs-skeleton" className={`${REGION} space-y-3`}>
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ) : hasJobs && latestAnalysis ? (
        <div className="space-y-3">
          <div className="grid w-full gap-3">
            {jobs.slice(0, 5).map((job, idx) => (
              <JobCard
                key={job.id}
                job={job}
                rank={idx}
                analysisId={latestAnalysis.id}
              />
            ))}
          </div>
          {jobs.length > 5 ? (
            <Link
              href={`/analyze?id=${latestAnalysis.id}`}
              className="block rounded-lg border border-border bg-card px-4 py-3 text-center font-medium text-foreground text-sm transition-colors hover:bg-muted/40"
            >
              Explore {jobs.length - 5} more tailored roles
            </Link>
          ) : null}
        </div>
      ) : (
        <div
          data-slot="home-jobs-empty"
          className="flex flex-col items-start justify-between gap-3 rounded-lg border border-border bg-card p-4 shadow-none sm:flex-row sm:items-center"
        >
          <div className="space-y-1">
            <p className="font-medium text-foreground text-sm">
              No job matches yet
            </p>
            <p className="text-muted-foreground text-sm">
              Search live roles matched to your resume skills and target titles.
            </p>
          </div>
          <Button
            variant="outline"
            className="h-11 w-full shrink-0 shadow-none sm:w-auto"
            render={<Link href="/analyze" />}
          >
            <Search className="size-4" aria-hidden />
            Search Jobs
          </Button>
        </div>
      )}
    </section>
  );
}

export function HomeBoard({
  atsScore,
}: {
  atsScore: number | null;
}): JSX.Element {
  const [status, setStatus] = useState<HomeBoardStatus>("loading");
  const [profile, setProfile] = useState<CareerProfileView | null>(null);
  const [report, setReport] = useState<IntelligenceReport | null>(null);
  const [latestAnalysis, setLatestAnalysis] =
    useState<LatestJobAnalysis | null>(null);
  const [loadingJobs, setLoadingJobs] = useState(true);

  const loadReport = useCallback(async () => {
    try {
      const response = await fetch("/api/intelligence");
      const body = (await response.json().catch(() => ({}))) as {
        report?: IntelligenceReport;
      };
      if (!response.ok || !body.report) {
        throw new Error(REPORT_ERROR);
      }
      setReport(body.report);
      setStatus("ready");
    } catch (error) {
      console.error(error);
      setReport(null);
      setStatus("report-error");
    }
  }, []);

  const loadLatestAnalysis = useCallback(async () => {
    setLoadingJobs(true);
    try {
      const response = await fetch("/api/analysis-history");
      if (!response.ok) {
        setLatestAnalysis(null);
        return;
      }
      const body = (await response.json().catch(() => ({}))) as {
        history?: Array<{ id?: string; jobs?: JobMatch[] }>;
      };
      const first = body.history?.[0];
      if (first?.id && Array.isArray(first.jobs)) {
        setLatestAnalysis({ id: first.id, jobs: first.jobs });
      } else {
        setLatestAnalysis(null);
      }
    } catch (error) {
      console.error(error);
      setLatestAnalysis(null);
    } finally {
      setLoadingJobs(false);
    }
  }, []);

  const loadProfile = useCallback(async () => {
    setStatus("loading");
    try {
      const response = await fetch("/api/career-profile");
      const body = (await response.json().catch(() => ({}))) as {
        profile?: CareerProfileView;
      };
      if (!response.ok || !body.profile) {
        throw new Error(PROFILE_ERROR);
      }
      setProfile(body.profile);
      await loadReport();
    } catch (error) {
      console.error(error);
      setProfile(null);
      setReport(null);
      setStatus("profile-error");
    }
  }, [loadReport]);

  useEffect(() => {
    void loadProfile();
    void loadLatestAnalysis();
  }, [loadProfile, loadLatestAnalysis]);

  const onProfile = useCallback(
    (next: CareerProfileView) => {
      setProfile(next);
      void loadReport();
    },
    [loadReport],
  );

  return (
    <HomeBoardView
      status={status}
      onRetryProfile={() => void loadProfile()}
      onRetryReport={() => void loadReport()}
      atsScore={atsScore}
      report={report}
      profile={profile}
      onProfile={onProfile}
      latestAnalysis={latestAnalysis}
      loadingJobs={loadingJobs}
    />
  );
}
