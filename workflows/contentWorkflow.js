import { StateGraph, END } from "@langchain/langgraph";

import { drafter } from "../agents/drafter.js";
import { reviewer } from "../agents/reviewer.js";
import { compliance } from "../agents/compliance.js";
import { publisher } from "../agents/publisher.js";

export const runPipeline = async (input) => {
  const graphState = {
    topic: { value: null },
    userId: { value: null },
    draft: { value: null },
    reviewed: { value: null },
    compliance: { value: null },
    published: { value: null },
    retryCount: { value: 0, default: () => 0 },
    status: { value: null }
  };

  const graph = new StateGraph({
    channels: graphState
  });

  // Nodes
  graph.addNode("draftNode", async (state) => {
    return await drafter(state);
  });

  graph.addNode("reviewNode", async (state) => {
    const updated = await reviewer(state);

    return {
      ...updated,
      retryCount: (state.retryCount || 0) + 1
    };
  });

  graph.addNode("complianceNode", compliance);

  // 🔥 STOP NODE (human approval gate)
  graph.addNode("approvalNode", async (state) => {
    return {
      ...state,
      status: "WAITING_FOR_APPROVAL"
    };
  });

  graph.addNode("publishNode", publisher);

  // Entry
  graph.setEntryPoint("draftNode");

  graph.addEdge("draftNode", "reviewNode");

  // 🔁 Review Loop
  graph.addConditionalEdges("reviewNode", (state) => {
    const score = state.reviewed?.score || 0;
    const retry = state.retryCount || 0;

    if (score < 7 && retry < 3) {
      return "draftNode";
    }

    return "complianceNode";
  });

  // After compliance → STOP
  graph.addEdge("complianceNode", "approvalNode");

  // ⚠️ No direct publish here

  // End at approval
  graph.addEdge("approvalNode", END);

  const app = graph.compile();

  const result = await app.invoke({
    topic: input.topic,
    userId: input.userId,
    retryCount: 0
  });

  return result;
};