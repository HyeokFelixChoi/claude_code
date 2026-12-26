"use client";
import type { ReactNode } from "react";
import { AgentSteps, type AgentStep } from "../agent-steps/agent-steps";
import { ChatPanel, type ChatPanelProps } from "../chat-panel/chat-panel";
import { ContextMeter, type ContextPart } from "../context-meter/context-meter";
import { DecisionQueue, type Decision } from "../decision-queue/decision-queue";
import s from "./agent-workspace.module.css";

export interface AgentWorkspaceProps { chat: ChatPanelProps; steps: AgentStep[]; decisions: Decision[]; onDecide: (id: string, ok: boolean) => void; context: { parts: ContextPart[]; limit: number }; extra?: ReactNode }

/** Screen: talk to an agent on the left; follow and control its work on the right. */
export function AgentWorkspace({ chat, steps, decisions, onDecide, context, extra }: AgentWorkspaceProps) {
  return <div className={s.root}><div className={s.chat}><ChatPanel {...chat} /></div><div className={s.side}><DecisionQueue items={decisions} onDecide={onDecide} /><AgentSteps steps={steps} /><ContextMeter {...context} />{extra}</div></div>;
}
