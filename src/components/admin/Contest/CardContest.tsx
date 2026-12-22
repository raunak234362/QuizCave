import { useCallback, useEffect, useState } from "react";
import ContestEditModal from "./ContestEditModal";
import Service from "../../../config/Service";
import ShowContest from "./ShowContest";
import type { ContestData } from "../../Interfaces";

interface CardContestProps {
  id: string;
}

interface EditFormData {
  name: string;
  duration: number;
  set: string;
  rules: string;
  registration: boolean;
  declared: boolean;
  active: boolean;
  startDate: string;
  endDate: string;
}

const formatForDateTimeInput = (isoString: string | undefined): string => {
  if (!isoString) return "";
  const date = new Date(isoString);
  const datePart = date.toISOString().split("T")[0];
  const timePart = date.toLocaleTimeString("en-US", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${datePart}T${timePart}`;
};

const CardContest = ({ id }: CardContestProps) => {
  const [contestDetails, setContestDetails] = useState<ContestData | null>(
    null,
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFetched, setIsFetched] = useState(false); // ✅ prevents refetch flicker

  const [editFormData, setEditFormData] = useState<EditFormData>({
    name: "",
    duration: 0,
    set: "",
    rules: "",
    registration: false,
    declared: false,
    active: false,
    startDate: "",
    endDate: "",
  });

  const initializeEditFormData = useCallback((contest: ContestData) => {
    setEditFormData({
      name: contest.name || "",
      duration: Number(contest.duration) || 0,
      set: contest.set || "",
      rules: contest.rules || "",
      registration: contest.registration || contest.resgistration || false,
      declared: contest.declared || false,
      active: contest.active || false,
      startDate: formatForDateTimeInput(contest.startDate),
      endDate: formatForDateTimeInput(contest.endDate),
    });
  }, []);

  const fetchContestDetails = useCallback(async () => {
    if (isFetched) return; // ✅ already fetched, skip to prevent flicker
    try {
      const response = await Service.fetchContestDetails(id);
      if (response?.contest) {
        setContestDetails(response.contest);
        initializeEditFormData(response.contest);
        setIsFetched(true); // ✅ mark as fetched
      }
    } catch (error) {
      console.error("Error fetching contest details:", error);
      setContestDetails(null);
    }
  }, [id, initializeEditFormData, isFetched]);

  useEffect(() => {
    if (id && typeof id === "string" && id.trim() !== "") {
      void fetchContestDetails();
    } else {
      console.warn("CardContest mounted without valid ID");
    }
  }, [fetchContestDetails, id]);

  const handleOpenEditModal = () => {
    if (contestDetails) initializeEditFormData(contestDetails);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => setIsEditModalOpen(false);

  const handleSaveEdit = async (formData: EditFormData) => {
    if (isSaving) return;
    setIsSaving(true);

    const dataToUpdate = {
      ...formData,
      duration: String(formData.duration),
      startDate: new Date(formData.startDate).toISOString(),
      endDate: new Date(formData.endDate).toISOString(),
    };

    try {
      const updatedContestData: ContestData =
        await Service.updateContestDetails(id, dataToUpdate);

      setContestDetails((prev) => {
        if (!prev) return null;
        const newDetails: ContestData = {
          ...prev,
          ...updatedContestData,
          active: updatedContestData.active ?? prev.active,
        };
        initializeEditFormData(newDetails);
        return newDetails;
      });

      handleCloseEditModal();
      console.log("Contest updated successfully!");
    } catch (error) {
      console.error("Failed to save contest details:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:border-teal-200 hover:shadow-lg hover:shadow-slate-200/70">
      <div className="flex-1">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-semibold leading-snug text-slate-900">
            {contestDetails?.name || "Loading contest…"}
          </h2>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
              contestDetails?.declared
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {contestDetails?.declared ? "Declared" : "Pending"}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 px-3 py-2.5">
            <p className="text-xs font-medium text-slate-500">Question set</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {contestDetails?.set || "—"}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 px-3 py-2.5">
            <p className="text-xs font-medium text-slate-500">Duration</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {contestDetails?.duration
                ? `${contestDetails.duration} minutes`
                : "—"}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
        <button
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={() => setIsModalOpen(true)}
          disabled={!contestDetails}
        >
          Show Details
        </button>
        <button
          className="w-full rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={handleOpenEditModal}
          disabled={!contestDetails}
        >
          Edit contest
        </button>
      </div>

      {/* EDIT MODAL */}
      {isEditModalOpen && (
        <ContestEditModal
          initialFormData={editFormData}
          isSaving={isSaving}
          onSave={handleSaveEdit}
          onClose={handleCloseEditModal}
        />
      )}

      {/* SHOW MODAL */}
      {isModalOpen && contestDetails && (
        <ShowContest
          contestDetails={contestDetails}
          setView={() => setIsModalOpen(false)}
        />
      )}
    </article>
  );
};

export default CardContest;
