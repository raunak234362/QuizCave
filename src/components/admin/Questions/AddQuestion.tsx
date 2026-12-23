import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import type { ContestData, Question } from "../../Interfaces/index";
import Service from "../../../config/Service";

interface AddQuestionProps {
  toggleQues: (open: boolean) => void;
  refreshQuestions?: () => void;
}

const createEmptyQuestion = (): Question =>
  ({
    type: "",
    set: "",
    difficult: "",
    name: "",
    questionId: {
      question: "",
      mcqOptions: [],
      multipleQuestion: [],
      multipleAnswer: [],
      questionImage: "",
      answer: "",
    },
  }) as unknown as Question;

const AddQuestion: React.FC<AddQuestionProps> = ({
  toggleQues,
  refreshQuestions,
}) => {
  const [questions, setQuestions] = useState<Question[]>([
    createEmptyQuestion(),
  ]);
  const [contest, setContest] = useState<ContestData[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);
  const [isLoadingContests, setIsLoadingContests] = useState(true);
  const [contestLoadError, setContestLoadError] = useState(false);

  const handleAddQuestion = () => {
    setQuestions((prev) => [...prev, createEmptyQuestion()]);
  };

  const fetchContestData = async () => {
    setIsLoadingContests(true);
    setContestLoadError(false);
    try {
      const response = await Service.fetchContestData();
      const normalized = response?.map((item: ContestData) => ({
        ...item,
        id: item._id,
      }));
      setContest(normalized ?? []);
    } catch (error) {
      console.error("Error fetching contests for question form:", error);
      setContest([]);
      setContestLoadError(true);
    } finally {
      setIsLoadingContests(false);
    }
  };

  useEffect(() => {
    void fetchContestData();
  }, []);

  useEffect(
    () => () => imagePreviewUrls.forEach((url) => URL.revokeObjectURL(url)),
    [imagePreviewUrls],
  );

  const handleQuestionChange = (
    index: number,
    field: keyof Question["questionId"] | "set" | "difficult" | "type" | "name",
    value: string | string[] | File,
  ) => {
    setQuestions((prev) => {
      const updated = [...prev];
      if (
        field === "set" ||
        field === "difficult" ||
        field === "type" ||
        field === "name"
      ) {
        updated[index] = {
          ...updated[index],
          [field]: value as string,
        };
      } else {
        updated[index] = {
          ...updated[index],
          questionId: {
            ...updated[index].questionId,
            [field]: value,
          },
        };
      }
      return updated;
    });
  };

  const handleAddOption = (questionIndex: number) => {
    setQuestions((prev) => {
      const updated = [...prev];
      const mcqOptions = updated[questionIndex].questionId.mcqOptions || [];
      updated[questionIndex] = {
        ...updated[questionIndex],
        questionId: {
          ...updated[questionIndex].questionId,
          mcqOptions: [...mcqOptions, ""],
        },
      };
      return updated;
    });
  };

  const handleOptionChange = (
    questionIndex: number,
    optionIndex: number,
    value: string,
  ) => {
    setQuestions((prev) => {
      const updated = [...prev];
      const question = updated[questionIndex];
      const mcqOptions = [...(question.questionId.mcqOptions || [])];
      const previousOption = mcqOptions[optionIndex];
      mcqOptions[optionIndex] = value;
      updated[questionIndex] = {
        ...question,
        questionId: {
          ...question.questionId,
          mcqOptions,
          answer:
            question.questionId.answer === previousOption
              ? value
              : question.questionId.answer,
        },
      };
      return updated;
    });
  };

  const handleAddSubQuestion = (questionIndex: number) => {
    setQuestions((prev) => {
      const updated = [...prev];
      const multipleQuestion =
        updated[questionIndex].questionId?.multipleQuestion || [];
      const multipleAnswer =
        updated[questionIndex].questionId?.multipleAnswer || [];
      updated[questionIndex] = {
        ...updated[questionIndex],
        questionId: {
          ...updated[questionIndex].questionId,
          multipleQuestion: [...multipleQuestion, ""],
          multipleAnswer: [...multipleAnswer, ""],
        },
      };
      return updated;
    });
  };

  const handleSubQuestionChange = (
    questionIndex: number,
    subIndex: number,
    field: "question" | "answer",
    value: string,
  ) => {
    setQuestions((prev) => {
      const updated = [...prev];
      if (field === "question") {
        const multipleQuestion =
          updated[questionIndex].questionId.multipleQuestion || [];
        multipleQuestion[subIndex] = value;
        updated[questionIndex] = {
          ...updated[questionIndex],
          questionId: {
            ...updated[questionIndex].questionId,
            multipleQuestion: multipleQuestion,
          },
        };
      } else if (field === "answer") {
        const multipleAnswer =
          updated[questionIndex].questionId?.multipleAnswer || [];
        multipleAnswer[subIndex] = value;
        updated[questionIndex] = {
          ...updated[questionIndex],
          questionId: {
            ...updated[questionIndex].questionId,
            multipleAnswer: multipleAnswer,
          },
        };
      }
      return updated;
    });
  };

  const handleImageUpload = (
    e: ChangeEvent<HTMLInputElement>,
    index: number,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImagePreviewUrls((prev) => {
      if (prev[index]) URL.revokeObjectURL(prev[index]);
      const updated = [...prev];
      updated[index] = URL.createObjectURL(file);
      return updated;
    });
    handleQuestionChange(index, "questionImage", file);
  };

  const handleSubmitForm = async (e: FormEvent) => {
    e.preventDefault();
    try {
      for (const question of questions) {
        await Service.createQuestions({
          contestId: question.name,
          set: question.set,
          difficult: question.difficult,
          question: question.questionId.question,
          mcqOptions: question.questionId.mcqOptions,
          type: question.type,
          multipleQuestion: question.questionId.multipleQuestion,
          multipleAnswer: question.questionId.multipleAnswer,
          answer: question.questionId.answer,
          questionImage:
            question.questionId.questionImage instanceof File
              ? ""
              : question.questionId.questionImage,
        });
      }
      alert(`Successfully added ${questions.length} questions`);
      toggleQues(false);
      refreshQuestions?.();
    } catch (error) {
      console.error("Error submitting questions:", error);
      alert("Failed to add questions. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-questions-title"
        className="my-auto max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-4 text-slate-900 shadow-2xl sm:p-6"
      >
        <div className="mb-6">
          <h1
            id="add-questions-title"
            className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
          >
            Add Questions
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Add one or more questions to a contest.
          </p>
        </div>
        <form onSubmit={handleSubmitForm} className="space-y-5">
          {questions.map((q, index) => (
            <div
              key={index}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
            >
              <h2 className="mb-4 text-base font-semibold text-slate-900">
                Question {index + 1}
              </h2>

              {/* Type */}
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Type
              </label>
              <select
                value={q.type}
                onChange={(e) =>
                  handleQuestionChange(index, "type", e.target.value)
                }
                className="mb-4 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                required
              >
                <option value="">Select Type</option>
                <option value="mcq">MCQ</option>
                <option value="short">Short Answer</option>
                <option value="long">Long Answer</option>
                <option value="numerical">Numerical</option>
                <option value="multiple">Multiple Answers</option>
              </select>

              {/* Contest Title */}
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Contest
              </label>
              <select
                value={q.name}
                onChange={(e) =>
                  handleQuestionChange(index, "name", e.target.value)
                }
                className="mb-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 disabled:cursor-not-allowed disabled:bg-slate-100"
                required
                disabled={isLoadingContests || contest.length === 0}
              >
                <option value="">Select Contest</option>
                {contest.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
              </select>
              {isLoadingContests && (
                <p className="mb-4 text-xs text-slate-500">
                  Loading contests…
                </p>
              )}
              {!isLoadingContests && contestLoadError && (
                <div
                  role="alert"
                  className="mb-4 flex flex-wrap items-center gap-2 text-sm text-rose-700"
                >
                  <span>Could not load contests.</span>
                  <button
                    type="button"
                    onClick={() => void fetchContestData()}
                    className="font-semibold underline underline-offset-2"
                  >
                    Try again
                  </button>
                </div>
              )}
              {!isLoadingContests &&
                !contestLoadError &&
                contest.length === 0 && (
                  <p className="mb-4 text-xs text-slate-500">
                    No contests are available. Create a contest before adding
                    questions.
                  </p>
                )}

              {/* Set */}
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Set
              </label>
              <select
                value={q.set}
                onChange={(e) =>
                  handleQuestionChange(index, "set", e.target.value)
                }
                className="mb-4 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                required
              >
                <option value="">Select Set</option>
                <option value="A">Technical</option>
                <option value="B">Non-Technical</option>
              </select>

              {/* Difficulty */}
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Difficulty
              </label>
              <select
                value={q.difficult}
                onChange={(e) =>
                  handleQuestionChange(index, "difficult", e.target.value)
                }
                className="mb-4 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                required
              >
                <option value="">Select Difficulty</option>
                <option value="easy">Easy</option>
                <option value="medium">Moderate</option>
                <option value="hard">Hard</option>
              </select>

              {/* Question Text */}
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Question
              </label>
              <input
                type="text"
                value={q.questionId.question || ""}
                onChange={(e) =>
                  handleQuestionChange(index, "question", e.target.value)
                }
                placeholder="Enter the question"
                className="mb-4 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                required
              />

              {/* Image Upload */}
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Upload image{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, index)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-teal-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-teal-800 hover:file:bg-teal-100"
              />
              {q.questionId.questionImage instanceof File &&
                imagePreviewUrls[index] && (
                  <img
                    src={imagePreviewUrls[index]}
                    alt={`Preview for question ${index + 1}`}
                    className="mt-3 max-h-48 rounded-lg border border-slate-200 object-contain"
                  />
                )}

              {/* Conditional Fields based on Type */}
              {(q.type === "short" ||
                q.type === "long" ||
                q.type === "numerical") && (
                <div className="mb-4">
                  <label className="block mb-2 font-semibold">Answer:</label>
                  <input
                    type="text"
                    value={q.questionId?.answer || ""}
                    onChange={(e) =>
                      handleQuestionChange(index, "answer", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
              )}

              {q.type === "mcq" && (
                <>
                  <div className="mb-4">
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Answer options
                    </label>
                    {q.questionId.mcqOptions?.map((option, optionIndex) => (
                      <div key={optionIndex} className="mb-2 flex">
                        <input
                          type="text"
                          value={option}
                          onChange={(e) =>
                            handleOptionChange(
                              index,
                              optionIndex,
                              e.target.value,
                            )
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                          placeholder={`Option ${optionIndex + 1}`}
                          required
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => handleAddOption(index)}
                      className="rounded-lg border border-teal-700 px-3 py-2 text-sm font-medium text-teal-800 transition hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
                    >
                      Add Option
                    </button>
                  </div>
                  <div className="mb-4">
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Correct answer
                    </label>
                    <select
                      value={q.questionId.answer || ""}
                      onChange={(e) =>
                        handleQuestionChange(index, "answer", e.target.value)
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                      required
                    >
                      <option value="">Select the correct answer</option>
                      {q.questionId.mcqOptions
                        ?.filter((option) => option.trim())
                        .map((option, optionIndex) => (
                          <option
                            key={`${index}-${optionIndex}`}
                            value={option}
                          >
                            {option}
                          </option>
                        ))}
                    </select>
                    <p className="mt-1.5 text-xs text-slate-500">
                      Add the answer options above, then choose the correct
                      one here.
                    </p>
                  </div>
                </>
              )}

              {q.type === "multiple" && (
                <div className="mb-4">
                  <label className="block mb-2 font-semibold">
                    Sub-Questions:
                  </label>
                  {q.questionId.multipleQuestion?.map((subQ, subIndex) => (
                    <div
                      key={subIndex}
                      className="flex flex-col mb-4 p-2 border border-gray-400 rounded-md"
                    >
                      <input
                        type="text"
                        value={subQ || ""}
                        onChange={(e) =>
                          handleSubQuestionChange(
                            index,
                            subIndex,
                            "question",
                            e.target.value,
                          )
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        placeholder={`Sub-Question ${subIndex + 1}`}
                        required
                      />
                      <input
                        type="text"
                        value={q.questionId?.multipleAnswer?.[subIndex] || ""}
                        onChange={(e) =>
                          handleSubQuestionChange(
                            index,
                            subIndex,
                            "answer",
                            e.target.value,
                          )
                        }
                        className="w-full px-3 mt-4 py-2 border border-gray-300 rounded-md"
                        placeholder={`Answer for Sub-Question ${subIndex + 1}`}
                        required
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleAddSubQuestion(index)}
                    className="bg-green-500 text-black px-4 py-2 rounded-md hover:bg-green-700 transition"
                  >
                    Add Sub-Question
                  </button>
                </div>
              )}
            </div>
          ))}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => toggleQues(false)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            >
              Cancel
            </button>
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleAddQuestion}
                className="rounded-lg border border-teal-700 px-4 py-2.5 text-sm font-semibold text-teal-800 transition hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
              >
                Add another question
              </button>
              <button
                type="submit"
                disabled={isLoadingContests || contest.length === 0}
                className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Submit questions
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddQuestion;
