import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { useNavigate } from "react-router-dom";
import { Mail, GraduationCap } from "lucide-react";
import { Candidate, STAGES, STAGE_LABELS } from "../lib/api";
import { ScoreBadge } from "./Badges";

export default function PipelineBoard({
  candidates,
  onStageChange,
}: {
  candidates: Candidate[];
  onStageChange: (candidateId: string, newStage: string) => void;
}) {
  const navigate = useNavigate();

  const byStage: Record<string, Candidate[]> = {};
  STAGES.forEach((s) => (byStage[s] = []));
  candidates.forEach((c) => byStage[c.stage]?.push(c));

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const { draggableId, destination, source } = result;
    if (destination.droppableId === source.droppableId) return;
    onStageChange(draggableId, destination.droppableId);
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-4 overflow-x-auto px-8 pb-8 scrollbar-thin">
        {STAGES.map((stage) => (
          <Droppable droppableId={stage} key={stage}>
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`flex w-72 shrink-0 flex-col rounded-xl border border-line bg-bg/60 transition-colors ${
                  snapshot.isDraggingOver ? "bg-primary-soft/60" : ""
                }`}
              >
                <div className="flex items-center justify-between px-3 py-3">
                  <span className="text-sm font-semibold text-ink">{STAGE_LABELS[stage]}</span>
                  <span className="font-mono text-xs text-ink-faint">{byStage[stage].length}</span>
                </div>
                <div className="flex min-h-[80px] flex-1 flex-col gap-2 px-2 pb-2">
                  {byStage[stage].map((c, index) => (
                    <Draggable draggableId={c.id} index={index} key={c.id}>
                      {(dragProvided, dragSnapshot) => (
                        <div
                          ref={dragProvided.innerRef}
                          {...dragProvided.draggableProps}
                          {...dragProvided.dragHandleProps}
                          onClick={() => navigate(`/app/candidates/${c.id}`)}
                          className={`card cursor-pointer p-3 transition-shadow hover:shadow-raised ${
                            dragSnapshot.isDragging ? "rotate-1 shadow-popover" : ""
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="truncate text-sm font-medium text-ink">{c.name}</div>
                              {c.email && (
                                <div className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-ink-faint">
                                  <Mail size={10} /> {c.email}
                                </div>
                              )}
                            </div>
                            <ScoreBadge score={c.overall_match_score} />
                          </div>

                          <div className="mt-2 flex flex-wrap gap-1">
                            {c.parsed_skills.slice(0, 3).map((s) => (
                              <span key={s} className="rounded bg-bg px-1.5 py-0.5 text-[10px] text-ink-soft">
                                {s}
                              </span>
                            ))}
                            {c.parsed_skills.length > 3 && (
                              <span className="rounded bg-bg px-1.5 py-0.5 text-[10px] text-ink-faint">
                                +{c.parsed_skills.length - 3}
                              </span>
                            )}
                          </div>

                          {c.parsed_experience_years > 0 && (
                            <div className="mt-2 flex items-center gap-1 text-[11px] text-ink-faint">
                              <GraduationCap size={11} /> {c.parsed_experience_years}y experience
                            </div>
                          )}
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                  {byStage[stage].length === 0 && (
                    <div className="rounded-lg border border-dashed border-line-strong px-3 py-6 text-center text-[11px] text-ink-faint">
                      No candidates
                    </div>
                  )}
                </div>
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
  );
}
