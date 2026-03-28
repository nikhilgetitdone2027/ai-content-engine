import { StateGraph, END } from "@langchain/langgraph";

import { drafter } from "../agents/drafter.js";
import { reviewer } from "../agents/reviewer.js";
import { publisher } from "../agents/publisher.js";
import { compliance } from "../agents/compliance.js";

/**
 * Main Workflow Pipeline
 * Uses LangGraph to orchestrate Drafter -> Reviewer (with loops) -> Compliance -> Publisher
 */
export const runPipeline = async (input) => {
  // 1. Define the State Schema
  const graphState = {
    topic: { value: null },
    draft: { value: null },
    reviewed: { value: null },
    compliance: { value: null },
    published: { value: null },
    retryCount: { value: 0, default: () => 0 }
  };

  const graph = new StateGraph({
    channels: graphState
  });

  // 2. Add Nodes (Agents)
  graph.addNode("draftNode", drafter);
  graph.addNode("reviewNode", reviewer);
  graph.addNode("complianceNode", compliance);
  graph.addNode("publishNode", publisher);

  // 3. Define the Flow
  graph.setEntryPoint("draftNode");

  // Direct Edge: Draft -> Review
  graph.addEdge("draftNode", "reviewNode");

  // 4. Conditional Edge: Review -> Draft (Retry) OR Compliance (Success)
  graph.addConditionalEdges("reviewNode", (state) => {
    const score = state.reviewed?.score || 0;
    // Note: We don't update state inside the edge function. 
    // Usually, the reviewer or a dedicated node should increment retryCount.
    const currentRetry = state.retryCount || 0;

    console.log(`📊 Current Score: ${score}`);
    console.log(`🔁 Current Attempt: ${currentRetry + 1}`);

    if (score < 7 && currentRetry < 3) {
      console.log("⚠️ Score too low, looping back to Drafter...");
      return "draftNode";
    }

    console.log("✅ Review passed or max retries reached. Moving to Compliance...");
    return "complianceNode";
  });

  // Direct Edge: Compliance -> Publish
  graph.addEdge("complianceNode", "publishNode");

  // Final Edge: Publish -> End
  graph.addEdge("publishNode", END);

  // 5. Compile and Execute
  const app = graph.compile();

  try {
    const result = await app.invoke({
      topic: input.topic,
      retryCount: 0
    });

    console.log("🏁 FINAL WORKFLOW STATE:", JSON.stringify(result, null, 2));

    // 6. Safety Check for Output
    if (!result?.published) {
      console.error("❌ Workflow completed but 'published' key is missing from result.");
      throw new Error("Publishing failed — No output generated in the final state.");
    }

    return result.published;

  } catch (error) {
    console.error("❌ Pipeline Execution Error:", error);
    throw error;
  }
};
