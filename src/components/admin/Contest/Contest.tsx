import { useCallback, useEffect, useState } from "react";
import Service from "../../../config/Service";
import CardContest from "./CardContest";
import type { ContestData } from "../../Interfaces";
import AddContest from "./AddContest";

const Contest = () => {
  const [contest, setContest] = useState<ContestData[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const fetchContestData = useCallback(async () => {
    setLoadError(false);
    try {
      const response = await Service.fetchContestData();
      const normalized = response?.map((item: ContestData) => ({
        ...item,
        id: item._id,
      }));

      setContest(normalized);
    } catch (error) {
      console.error("Error fetching contests:", error);
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchContestData();
  }, [fetchContestData]);

  return (
    <div className="min-h-full w-full bg-slate-50 p-5 sm:p-7 lg:p-8">
      <div className="mb-7 flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-teal-700">ASSESSMENTS</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Available contests
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Create and manage your candidate assessments.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2"
        >
          <span aria-hidden="true">+</span>
          Add contest
        </button>
      </div>

      {isLoading ? (
        <p className="py-12 text-center text-sm text-slate-500">
          Loading contests…
        </p>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          We couldn’t load contests. Please try again.
          <button
            onClick={() => void fetchContestData()}
            className="ml-2 font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      ) : contest.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {contest.map((item) => (
            <CardContest key={item._id} id={item._id} />
          ))}
        </div>
      ) : (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-700">
            <span className="text-2xl" aria-hidden="true">+</span>
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No contests yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Create your first contest to start organizing candidate assessments.
          </p>
        </div>
      )}

      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <AddContest
              onClose={() => setIsAddModalOpen(false)}
              onContestCreated={fetchContestData}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Contest;
