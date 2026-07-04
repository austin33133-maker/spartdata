"use client";



import { Suspense, useEffect, useRef, useState } from "react";

import { BookOpen, Loader2, X } from "lucide-react";

import { ConsumptionRecordsModal } from "@/components/billing/ConsumptionRecordsModal";
import { StudioShell } from "@/components/studio/StudioShell";

import { AgentCanvasHeader } from "./AgentCanvasHeader";

import { AgentCanvasCompose } from "./AgentCanvasCompose";

import { AgentCanvasToast } from "./AgentCanvasToast";

import { AgentSkillSidebar } from "./AgentSkillSidebar";

import { AgentInfiniteCanvas } from "./AgentInfiniteCanvas";

import { AgentCanvasToolbar } from "./AgentCanvasToolbar";

import { AgentChatHistoryRail } from "./AgentChatHistoryRail";
import { AgentChatPanel } from "./AgentChatPanel";

import { useAgentCanvasSession } from "@/lib/use-agent-canvas";

import { useAgentCanvasViewport } from "@/lib/use-agent-canvas-viewport";

import { DEFAULT_CANVAS_VIEWPORT } from "@/lib/agent-canvas-nodes";

import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";



function AgentCanvasInner() {

  const { user } = useAuth();

  const workspaceRef = useRef<HTMLDivElement>(null);

  const fileRef = useRef<HTMLInputElement>(null);

  const [skillDrawerOpen, setSkillDrawerOpen] = useState(false);
  const [billingOpen, setBillingOpen] = useState(false);

  const {

    ready,

    session,

    flow,

    activeSkill,

    entryToastPhase,

    entrySource,

    acceptAgent,

    setAnswer,

    nextStep,

    prevStep,

    autoDecideAll,

    confirmAndGenerate,

    setPrompt,

    setMode,

    applySkill,

    moveNode,

    setViewportState,

    toggleChatOpen,

    addTextNode,

    addImageFromFile,

    fitCanvasToView,

    restartAgentFlow,

  } = useAgentCanvasSession();



  const vp = useAgentCanvasViewport(session?.viewport ?? DEFAULT_CANVAS_VIEWPORT, setViewportState);



  useEffect(() => {

    const el = workspaceRef.current;

    if (!el || !session?.nodes.length) return;

    const fit = () => fitCanvasToView(el.clientWidth, el.clientHeight);

    fit();

    const ro = new ResizeObserver(fit);

    ro.observe(el);

    return () => ro.disconnect();

  }, [session?.id, session?.nodes.length, fitCanvasToView]);



  if (!ready || !session) {

    return (

      <div className="flex flex-1 items-center justify-center">

        <Loader2 className="h-6 w-6 animate-spin text-slate-300" />

      </div>

    );

  }



  const userName = user?.username || "你";
  const skillsCompact = Boolean(session.prompt.trim());



  const startFlow = () => {

    if (!session.prompt.trim()) return;

    acceptAgent();

  };



  const handleComposeSubmit = () => {

    if (!session.prompt.trim()) return;

    if (session.agentAccepted) restartAgentFlow();

    else startFlow();

  };



  const handleTool = (tool: typeof vp.tool) => {

    vp.setTool(tool);

    if (tool === "text") addTextNode();

  };



  const chatPanelProps = {

    open: session.chatOpen,

    session,

    flow,

    userName,

    activeSkill,

    onAccept: !session.agentAccepted ? startFlow : undefined,

    onSelectAnswer: (stepId: string, optionId: string) => setAnswer(stepId, { optionId }),

    onCustomAnswer: (stepId: string, text: string) =>

      setAnswer(stepId, { optionId: "custom", custom: text }),

    onPrev: prevStep,

    onNext: nextStep,

    onAutoDecide: autoDecideAll,

    onConfirm: confirmAndGenerate,

  };



  const composeProps = {

    prompt: session.prompt,

    mode: session.mode,

    onPromptChange: setPrompt,

    onSubmit: handleComposeSubmit,

    onModeChange: setMode,

    onSkillApplied: applySkill,

    busy: session.confirmed,

    onOpenBilling: () => setBillingOpen(true),

  };



  return (

    <div className="agent-canvas">

      <input

        ref={fileRef}

        type="file"

        accept="image/*"

        className="hidden"

        onChange={(e) => {

          const file = e.target.files?.[0];

          if (file) addImageFromFile(file);

          e.target.value = "";

        }}

      />



      <AgentCanvasToast

        visible={entryToastPhase !== "hidden"}

        phase={entryToastPhase}

        source={entrySource ?? "feed"}

        skillTitle={activeSkill?.title}

      />



      <div className="agent-canvas-body">

        <AgentChatHistoryRail activeSessionId={session.id} className="hidden xl:flex" />

        <aside className="agent-agent-column" aria-label="Agent 侧栏">

          <div className="agent-agent-column-scroll">

            <AgentSkillSidebar
              activeSkillId={session.skillId}
              onSelectSkill={applySkill}
              embedded
              compact={skillsCompact}
            />

            <AgentChatPanel {...chatPanelProps} embedded />

          </div>

          <div className="agent-agent-column-compose">

            <AgentCanvasCompose {...composeProps} docked />

          </div>

        </aside>



        <div ref={workspaceRef} className="agent-canvas-workspace">

          <AgentCanvasHeader

            flow={flow}

            prompt={session.prompt}

            skillTitle={activeSkill?.title}

            floating

          />



          <AgentInfiniteCanvas

            nodes={session.nodes}

            viewport={vp.viewport}

            tool={vp.tool}

            selectedNodeId={vp.selectedNodeId}

            onNodeMove={moveNode}

            onSelectNode={vp.setSelectedNodeId}

            onPointerDownBackground={vp.onPointerDownBackground}

            onPointerMoveBackground={vp.onPointerMoveBackground}

            onPointerUpBackground={vp.onPointerUpBackground}

            onWheelZoom={vp.onWheelZoom}

            startNodeDrag={vp.startNodeDrag}

            moveNodeDrag={vp.moveNodeDrag}

          />



          <AgentCanvasToolbar

            tool={vp.tool}

            zoom={vp.viewport.zoom}

            chatOpen={session.chatOpen}

            onToolChange={handleTool}

            onZoomIn={() => vp.zoomBy(0.08)}

            onZoomOut={() => vp.zoomBy(-0.08)}

            onResetZoom={() => {

              const el = workspaceRef.current;

              if (el && session.nodes[0]) {

                fitCanvasToView(el.clientWidth, el.clientHeight, true);

              } else {

                vp.resetView();

              }

            }}

            onToggleChat={toggleChatOpen}

            onUpload={() => fileRef.current?.click()}

          />



          <button

            type="button"

            className="agent-skill-mobile-fab xl:hidden"

            onClick={() => setSkillDrawerOpen(true)}

            aria-label="打开 Skills"

          >

            <BookOpen className="h-4 w-4" />

            Skills

          </button>



          {skillDrawerOpen && (

            <>

              <button

                type="button"

                className="agent-skill-drawer-backdrop xl:hidden"

                aria-label="关闭 Skills"

                onClick={() => setSkillDrawerOpen(false)}

              />

              <div className="agent-skill-drawer xl:hidden">

                <div className="agent-skill-drawer-head">

                  <span className="text-[14px] font-semibold text-ink">Agent Skills</span>

                  <button type="button" onClick={() => setSkillDrawerOpen(false)} aria-label="关闭">

                    <X className="h-4 w-4" />

                  </button>

                </div>

                <AgentSkillSidebar

                  activeSkillId={session.skillId}

                  onSelectSkill={(skill) => {

                    applySkill(skill);

                    setSkillDrawerOpen(false);

                  }}

                  className="agent-skill-drawer-panel"

                  embedded

                />

              </div>

            </>

          )}



          <div

            className={cn(

              "agent-chat-panel-mobile xl:hidden",

              session.chatOpen && "agent-chat-panel-mobile-open"

            )}

          >

            <AgentChatPanel {...chatPanelProps} mobile />

          </div>

        </div>

      </div>



      <div className="agent-compose-mobile xl:hidden">

        <AgentCanvasCompose {...composeProps} docked />

      </div>



      <ConsumptionRecordsModal open={billingOpen} onClose={() => setBillingOpen(false)} />

    </div>

  );

}



export function AgentCanvasPage() {

  return (

    <StudioShell showCreationDock={false} showHeader={false} immersive>

      <Suspense

        fallback={

          <div className="flex min-h-screen items-center justify-center">

            <Loader2 className="h-6 w-6 animate-spin text-slate-300" />

          </div>

        }

      >

        <AgentCanvasInner />

      </Suspense>

    </StudioShell>

  );

}


