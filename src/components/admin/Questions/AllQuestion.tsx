import { useEffect, useState, type ChangeEvent } from "react";
import { BookOpen, Pencil, Plus, X } from "lucide-react";
import JoditEditor from "jodit-react";
import Service from "../../../config/Service";
import type { QuestionData } from "../../Interfaces/index";
import AddQuestion from "./AddQuestion";

const questionEditorConfig = {
  minHeight: 180,
  placeholder: "Write the question here...",
};

const questionPreviewConfig = {
  readonly: true,
  toolbar: false,
  showCharsCounter: false,
  showWordsCounter: false,
  showXPathInStatusbar: false,
  minHeight: 80,
};

const getExistingAnswer = (question: QuestionData): string => {
  if (question.type === "multiple" && question.multipleAnswer?.length) {
    return question.multipleAnswer.join("\n");
  }

  return question.answer || question.multipleAnswer?.join("\n") || "";
};

const AllQuestion: React.FC = () => {
  const [questions, setQuestions] = useState<QuestionData[]>([]);
  const [popupVisible, setPopupVisible] = useState(false);
  const [popupQuestionId, setPopupQuestionId] = useState<string | null>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showSetA, setShowSetA] = useState(false);
  const [showSetB, setShowSetB] = useState(false);
  const [difficultyFilter, setDifficultyFilter] = useState("");
  const [setFilter, setSetFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [showAddPopup, setShowAddPopup] = useState(false);
  const [isEditingQuestion, setIsEditingQuestion] = useState(false);
  const [isEditingAnswer, setIsEditingAnswer] = useState(false);
  const [editFormState, setEditFormState] = useState({
    question: "",
    set: "",
    difficulty: "",
    answer: "",
    mcqOptions: [] as string[],
  });

  const fetchAllQuestions = async () => {
    try {
      const response = await Service.fetchAllQuestions();
      setQuestions(response);
    } catch (error) {
      console.error("Error fetching all questions:", error);
    }
  };

  useEffect(() => {
    fetchAllQuestions();
  }, []);

  const toggleEditQuestion = (question: QuestionData) => {
    if (popupQuestionId === question._id && popupVisible) {
      setPopupVisible(false);
      setPopupQuestionId(null);
    } else {
      const questionText =
        typeof question === "string" ? question : question?.question || "";
      setEditFormState({
        question: questionText,
        set: question.set,
        difficulty: question.difficult,
        answer: getExistingAnswer(question),
        mcqOptions: [...(question.mcqOptions || [])],
      });
      setIsEditingQuestion(false);
      setIsEditingAnswer(false);
      setIsConfirmingDelete(false);
      setPopupQuestionId(question._id);
      setPopupVisible(true);
    }
  };

  const handleMcqOptionChange = (index: number, value: string) => {
    setEditFormState((prev) => {
      const previousOption = prev.mcqOptions[index];
      const mcqOptions = [...prev.mcqOptions];
      mcqOptions[index] = value;

      return {
        ...prev,
        mcqOptions,
        answer: prev.answer === previousOption ? value : prev.answer,
      };
    });
  };

  const handleAddMcqOption = () => {
    setEditFormState((prev) => ({
      ...prev,
      mcqOptions: [...prev.mcqOptions, ""],
    }));
  };

  const handleRemoveMcqOption = (index: number) => {
    setEditFormState((prev) => {
      const removedOption = prev.mcqOptions[index];
      return {
        ...prev,
        mcqOptions: prev.mcqOptions.filter((_, optionIndex) => optionIndex !== index),
        answer: prev.answer === removedOption ? "" : prev.answer,
      };
    });
  };

  const handleEditFormChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;
    setEditFormState((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditFormSubmit = async () => {
    if (popupQuestionId === null) return;
    const questionToUpdate = questions.find(
      (question) => question._id === popupQuestionId,
    );
    if (!questionToUpdate || !questionToUpdate._id) return;

    try {
      await Service.UpdateQuestionById({
        questionId: questionToUpdate._id,
        updatedData: {
          question: editFormState.question,
          set: editFormState.set,
          difficult: editFormState.difficulty,
          ...(questionToUpdate.type === "multiple"
            ? {
                multipleAnswer: editFormState.answer
                  .split(/\r?\n/)
                  .map((answer) => answer.trim())
                  .filter(Boolean),
              }
            : { answer: editFormState.answer }),
          ...(questionToUpdate.type === "mcq"
            ? { mcqOptions: editFormState.mcqOptions }
            : {}),
        },
      });
      await fetchAllQuestions();
      setPopupVisible(false);
      setPopupQuestionId(null);
      setIsEditingQuestion(false);
      setIsEditingAnswer(false);
    } catch (error) {
      console.error("Error updating question:", error);
    }
  };

  const handleDeleteQuestion = async (questionToDelete: QuestionData) => {
    if (!questionToDelete?._id || isDeleting) return;

    setIsDeleting(true);
    try {
      await Service.deleteQuestionById({ questionId: questionToDelete._id });
      await fetchAllQuestions();
      setPopupVisible(false);
      setPopupQuestionId(null);
      setIsEditingQuestion(false);
      setIsEditingAnswer(false);
      setIsConfirmingDelete(false);
    } catch (error) {
      console.error("Error deleting question:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const getDifficultyBgColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-emerald-50 text-emerald-700 ring-emerald-600/20";
      case "medium":
        return "bg-amber-50 text-amber-700 ring-amber-600/20";
      case "hard":
        return "bg-rose-50 text-rose-700 ring-rose-600/20";
      default:
        return "bg-slate-100 text-slate-600 ring-slate-500/20";
    }
  };

  const filteredData = questions.filter((item) => {
    return (
      (difficultyFilter === "" || item.difficult === difficultyFilter) &&
      (setFilter === "" || item.set === setFilter) &&
      (typeFilter === "" || item.type === typeFilter)
    );
  });
  const editingQuestion = questions.find(
    (question) => question._id === popupQuestionId,
  );
  const editedAnswerLines = editFormState.answer
    .split(/\r?\n/)
    .map((answer) => answer.trim())
    .filter(Boolean);

  return (
    <div className="min-h-full bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <p className="text-sm font-semibold text-teal-700">QUESTION BANK</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Questions
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Organize and maintain questions for your assessments.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div
          className="relative flex min-h-28 items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-200 hover:shadow-md"
          onMouseEnter={() => setShowSetA(true)}
          onMouseLeave={() => setShowSetA(false)}
        >
          <div>
            <p className="text-sm font-semibold text-slate-900">Set A</p>
            <p className="mt-1 text-xs text-slate-500">Technical</p>
          </div>
          <p className="text-3xl font-bold tracking-tight text-slate-900">
            {questions.filter((item) => item.set === "A").length}
          </p>
          {showSetA && (
            <div className="absolute left-2 top-full z-10 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 shadow-xl">
              <p className="font-medium text-emerald-700">
                Easy:{" "}
                {
                  questions.filter(
                    (item) => item.set === "A" && item.difficult === "easy",
                  ).length
                }
              </p>
              <p className="font-medium text-amber-700">
                Medium:{" "}
                {
                  questions.filter(
                    (item) => item.set === "A" && item.difficult === "medium",
                  ).length
                }
              </p>
              <p className="font-medium text-rose-700">
                Hard:{" "}
                {
                  questions.filter(
                    (item) => item.set === "A" && item.difficult === "hard",
                  ).length
                }
              </p>
            </div>
          )}
        </div>

        <div
          className="relative flex min-h-28 items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-200 hover:shadow-md"
          onMouseEnter={() => setShowSetB(true)}
          onMouseLeave={() => setShowSetB(false)}
        >
          <div>
            <p className="text-sm font-semibold text-slate-900">Set B</p>
            <p className="mt-1 text-xs text-slate-500">Non-technical</p>
          </div>
          <p className="text-3xl font-bold tracking-tight text-slate-900">
            {questions.filter((item) => item.set === "B").length}
          </p>
          {showSetB && (
            <div className="absolute left-2 top-full z-10 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 shadow-xl">
              <p className="font-medium text-emerald-700">
                Easy:{" "}
                {
                  questions.filter(
                    (item) => item.set === "B" && item.difficult === "easy",
                  ).length
                }
              </p>
              <p className="font-medium text-amber-700">
                Medium:{" "}
                {
                  questions.filter(
                    (item) => item.set === "B" && item.difficult === "medium",
                  ).length
                }
              </p>
              <p className="font-medium text-rose-700">
                Hard:{" "}
                {
                  questions.filter(
                    (item) => item.set === "B" && item.difficult === "hard",
                  ).length
                }
              </p>
            </div>
          )}
        </div>

        <div className="flex min-h-28 items-center justify-between rounded-2xl bg-teal-700 p-5 text-white shadow-sm transition hover:bg-teal-800 hover:shadow-md">
          <div>
            <p className="text-sm font-semibold">Build your question bank</p>
            <p className="mt-1 text-xs text-teal-100">Add a question</p>
          </div>
          <button
            onClick={() => setShowAddPopup(true)}
            aria-label="Add new question"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-teal-800 transition hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-teal-700"
          >
            <Plus aria-hidden="true" size={22} />
          </button>
          {showAddPopup && (
            <AddQuestion
              toggleQues={() => setShowAddPopup(false)}
              refreshQuestions={fetchAllQuestions}
            />
          )}
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          >
            <option value="">All difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <select
            aria-label="Filter by set"
            value={setFilter}
            onChange={(e) => setSetFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          >
            <option value="">All sets</option>
            <option value="A">Technical</option>
            <option value="B">Non-technical</option>
          </select>

          <select
            aria-label="Filter by question type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          >
            <option value="">All types</option>
            <option value="mcq">Multiple choice</option>
            <option value="short">Short answer</option>
            <option value="long">Long answer</option>
            <option value="numerical">Numerical</option>
            <option value="multiple">Multiple answer</option>
          </select>
        </div>
        <p className="text-sm text-slate-500">
          Showing{" "}
          <span className="font-semibold text-slate-800">
            {filteredData.length}
          </span>{" "}
          of {questions.length} questions
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="max-h-[60vh] overflow-auto">
          <table className="w-full min-w-[850px] border-collapse text-left">
            <thead className="sticky top-0 z-[1] bg-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Question</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Set</th>
                <th className="px-4 py-3">Difficulty</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((item, index) => (
                <tr
                  key={item._id ?? index}
                  className={`border-t border-slate-100 transition-colors hover:bg-teal-50/50 ${
                    index % 2 === 0 ? "bg-white" : "bg-slate-50/60"
                  }`}
                >
                  <td className="px-4 py-3.5 text-sm tabular-nums text-slate-400">
                    {index + 1}
                  </td>
                  <td className="max-w-3xl px-4 py-3.5 text-sm leading-6 text-slate-700">
                    <p className="line-clamp-3">{item?.question}</p>
                  </td>
                  <td className="px-4 py-3.5 text-sm capitalize text-slate-600">
                    {item.type}
                  </td>
                  <td className="px-4 py-3.5 text-sm font-medium text-slate-600">
                    {item.set}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getDifficultyBgColor(
                        item.difficult,
                      )}`}
                    >
                      {item.difficult}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      onClick={() => toggleEditQuestion(item)}
                      aria-label={`Edit question ${index + 1}`}
                      className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2"
                    >
                      <Pencil aria-hidden="true" size={14} />
                      Edit
                    </button>

                    {popupVisible && popupQuestionId === item._id && (
                      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
                        <div
                          role="dialog"
                          aria-modal="true"
                          aria-labelledby="edit-question-title"
                          className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-7"
                        >
                          <div className="mb-6">
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                              <BookOpen aria-hidden="true" size={20} />
                            </div>
                            <h3
                              id="edit-question-title"
                              className="text-xl font-bold text-slate-900"
                            >
                              Edit question
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                              Update the question, set, or difficulty.
                            </p>
                          </div>

                          <section className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <div className="mb-3 flex items-center justify-between gap-3">
                              <h4 className="text-sm font-semibold text-slate-800">
                                Question
                              </h4>
                              <button
                                type="button"
                                onClick={() =>
                                  setIsEditingQuestion((editing) => !editing)
                                }
                                className="text-sm font-semibold text-teal-700 hover:text-teal-800"
                              >
                                {isEditingQuestion ? "Preview" : "Edit question"}
                              </button>
                            </div>
                            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                              {isEditingQuestion ? (
                                <JoditEditor
                                  key="question-editor"
                                  value={editFormState.question}
                                  onChange={(question) =>
                                    setEditFormState((prev) => ({
                                      ...prev,
                                      question,
                                    }))
                                  }
                                  config={questionEditorConfig}
                                />
                              ) : (
                                <JoditEditor
                                  key="question-preview"
                                  value={editFormState.question}
                                  config={questionPreviewConfig}
                                />
                              )}
                            </div>
                          </section>

                          <section className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <div className="mb-3 flex items-center justify-between gap-3">
                              <h4 className="text-sm font-semibold text-slate-800">
                                Correct answer
                              </h4>
                              <button
                                type="button"
                                onClick={() =>
                                  setIsEditingAnswer((editing) => !editing)
                                }
                                className="text-sm font-semibold text-teal-700 hover:text-teal-800"
                              >
                                {isEditingAnswer ? "Preview" : "Edit answer"}
                              </button>
                            </div>

                            {!isEditingAnswer ? (
                              <div className="space-y-3 text-sm text-slate-700">
                                {editingQuestion?.type === "mcq" && (
                                  <div>
                                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                                      Options
                                    </p>
                                    <ul className="space-y-1.5">
                                      {editFormState.mcqOptions.map(
                                        (option, optionIndex) => (
                                          <li
                                            key={`${option}-${optionIndex}`}
                                            className={`rounded-lg px-3 py-2 ${
                                              option === editFormState.answer
                                                ? "bg-emerald-50 font-medium text-emerald-800"
                                                : "bg-white text-slate-700"
                                            }`}
                                          >
                                            {option}
                                            {option === editFormState.answer &&
                                              " · Correct answer"}
                                          </li>
                                        ),
                                      )}
                                    </ul>
                                  </div>
                                )}
                                {editingQuestion?.type === "multiple" ? (
                                  editedAnswerLines.length > 0 ? (
                                    <ol className="list-inside list-decimal space-y-1">
                                      {editedAnswerLines.map((answer, index) => (
                                        <li key={`${answer}-${index}`}>
                                          {answer}
                                        </li>
                                      ))}
                                    </ol>
                                  ) : (
                                    <p className="text-slate-500">
                                      No correct answers saved.
                                    </p>
                                  )
                                ) : (
                                  <p className="whitespace-pre-wrap">
                                    {editFormState.answer || "No answer saved."}
                                  </p>
                                )}
                              </div>
                            ) : editingQuestion?.type === "mcq" ? (
                              <div className="space-y-4">
                                <fieldset>
                                  <legend className="mb-2 text-sm font-medium text-slate-700">
                                    Answer options
                                  </legend>
                                  <div className="space-y-2">
                                    {editFormState.mcqOptions.map(
                                      (option, optionIndex) => (
                                        <div
                                          key={optionIndex}
                                          className="flex items-center gap-2"
                                        >
                                          <input
                                            type="text"
                                            value={option}
                                            onChange={(event) =>
                                              handleMcqOptionChange(
                                                optionIndex,
                                                event.target.value,
                                              )
                                            }
                                            aria-label={`Option ${optionIndex + 1}`}
                                            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                          />
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleRemoveMcqOption(optionIndex)
                                            }
                                            aria-label={`Remove option ${optionIndex + 1}`}
                                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-700"
                                          >
                                            <X aria-hidden="true" size={16} />
                                          </button>
                                        </div>
                                      ),
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={handleAddMcqOption}
                                    className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800"
                                  >
                                    <Plus aria-hidden="true" size={16} />
                                    Add option
                                  </button>
                                </fieldset>

                                <div>
                                  <label
                                    htmlFor="edit-question-answer"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                  >
                                    Correct answer
                                  </label>
                                  <input
                                    id="edit-question-answer"
                                    list="edit-question-answer-options"
                                    type="text"
                                    name="answer"
                                    value={editFormState.answer}
                                    onChange={handleEditFormChange}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                  />
                                  <datalist id="edit-question-answer-options">
                                    {editFormState.mcqOptions.map(
                                      (option, optionIndex) => (
                                        <option
                                          key={`${option}-${optionIndex}`}
                                          value={option}
                                        />
                                      ),
                                    )}
                                  </datalist>
                                </div>
                              </div>
                            ) : (
                              <div>
                                <label
                                  htmlFor="edit-question-answer"
                                  className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                  {editingQuestion?.type === "multiple"
                                    ? "Correct answers (one per line)"
                                    : "Answer"}
                                </label>
                                <textarea
                                  id="edit-question-answer"
                                  name="answer"
                                  value={editFormState.answer}
                                  onChange={handleEditFormChange}
                                  rows={
                                    editingQuestion?.type === "multiple" ? 5 : 3
                                  }
                                  placeholder={
                                    editingQuestion?.type === "multiple"
                                      ? "Enter one correct answer per line"
                                      : "Enter the answer"
                                  }
                                  className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                />
                              </div>
                            )}
                          </section>

                          <label
                            htmlFor="edit-question-set"
                            className="mb-2 block text-sm font-medium text-slate-700"
                          >
                            Set
                          </label>
                          <select
                            id="edit-question-set"
                            name="set"
                            value={editFormState.set}
                            onChange={handleEditFormChange}
                            className="mb-5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                          >
                            <option value="">Select Set</option>
                            <option value="A">Technical</option>
                            <option value="B">Non-Technical</option>
                          </select>

                          <label
                            htmlFor="edit-question-difficulty"
                            className="mb-2 block text-sm font-medium text-slate-700"
                          >
                            Difficulty
                          </label>
                          <select
                            id="edit-question-difficulty"
                            name="difficulty"
                            value={editFormState.difficulty}
                            onChange={handleEditFormChange}
                            className="mb-6 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                          >
                            <option value="">Select Difficulty</option>
                            <option value="easy">Easy</option>
                            <option value="medium">Medium</option>
                            <option value="hard">Hard</option>
                          </select>

                          <div className="flex flex-col-reverse gap-2 sm:flex-row">
                            <button
                              onClick={handleEditFormSubmit}
                              className="flex-1 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2"
                            >
                              Update
                            </button>
                            <button
                              onClick={() => {
                                setPopupVisible(false);
                                setPopupQuestionId(null);
                              }}
                              className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
                            >
                              Cancel
                            </button>
                          </div>

                          <section className="mt-8 border-t border-rose-100 pt-5">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                              <div>
                                <h4 className="text-sm font-semibold text-slate-800">
                                  Danger zone
                                </h4>
                                <p className="mt-1 text-xs text-slate-500">
                                  Deleting a question cannot be undone.
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setIsConfirmingDelete(true)}
                                disabled={isDeleting}
                                className="rounded-lg border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Delete question
                              </button>
                            </div>
                            {isConfirmingDelete && (
                              <div
                                role="alertdialog"
                                aria-label="Confirm question deletion"
                                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4"
                              >
                                <p className="text-sm font-semibold text-rose-900">
                                  Delete this question permanently?
                                </p>
                                <p className="mt-1 text-sm text-rose-800">
                                  This action cannot be undone.
                                </p>
                                <div className="mt-4 flex justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setIsConfirmingDelete(false)}
                                    disabled={isDeleting}
                                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                  >
                                    Keep question
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteQuestion(item)}
                                    disabled={isDeleting}
                                    className="rounded-lg bg-rose-700 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    {isDeleting ? "Deleting…" : "Delete permanently"}
                                  </button>
                                </div>
                              </div>
                            )}
                          </section>
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-14 text-center text-sm text-slate-500"
                  >
                    No questions match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AllQuestion;
