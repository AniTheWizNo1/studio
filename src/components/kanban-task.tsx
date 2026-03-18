
"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Trash2, Edit2, GripVertical, Calendar } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: string;
}

interface KanbanTaskProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}

export function KanbanTask({ task, onToggle, onDelete, onEdit }: KanbanTaskProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className={cn(isDragging && "opacity-50")}>
      <Card className={cn(
        "group relative bg-card hover:border-primary/50 transition-colors shadow-sm mb-3",
        task.completed ? "opacity-75" : ""
      )}>
        <CardContent className="p-4 flex gap-3">
          <div {...attributes} {...listeners} className="cursor-grab hover:text-primary transition-colors flex items-center">
            <GripVertical className="h-4 w-4 text-muted-foreground/50" />
          </div>
          
          <div className="pt-0.5">
            <Checkbox 
              checked={task.completed} 
              onCheckedChange={() => onToggle(task.id)}
              className="h-5 w-5 rounded-full"
            />
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <h4 className={cn(
              "font-medium text-sm leading-tight transition-all",
              task.completed && "line-through text-muted-foreground"
            )}>
              {task.title}
            </h4>
            {task.description && (
              <p className={cn(
                "text-xs text-muted-foreground line-clamp-2",
                task.completed && "line-through"
              )}>
                {task.description}
              </p>
            )}
            <div className="flex items-center gap-2 pt-2 text-[10px] text-muted-foreground/60 uppercase font-semibold">
              <Calendar className="h-3 w-3" />
              {format(new Date(task.createdAt), 'MMM d')}
            </div>
          </div>

          <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" onClick={() => onEdit(task)} className="h-7 w-7 text-primary hover:bg-primary/10">
              <Edit2 className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onDelete(task.id)} className="h-7 w-7 text-destructive hover:bg-destructive/10">
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
