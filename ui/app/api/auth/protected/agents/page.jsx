"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  Bot,
  Check,
  Clock3,
  Database,
  Loader2,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Server,
  SlidersHorizontal,
  X,
} from "lucide-react";

import Navbar from "@/components/Navbar";

export default function AgentsPage() {
  const [agents, setAgents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  /*
   * Add Agent
   */
  const [isAddAgentOpen, setIsAddAgentOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const [agentForm, setAgentForm] = useState({
    name: "",
    description: "",
    model: "gpt-4.1-mini",
  });

  const [formErrors, setFormErrors] = useState({});

  /*
   * Fetch agents
   */
  async function fetchAgents(refresh = false) {
    try {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setError("");

      const response = await fetch(
        "/api/protected/agents",
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to load agents."
        );
      }

      setAgents(
        Array.isArray(data.agents)
          ? data.agents
          : []
      );
    } catch (error) {
      console.error(
        "Failed to fetch agents:",
        error
      );

      setError(
        error.message ||
          "Unable to load agents."
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  useEffect(() => {
    fetchAgents();
  }, []);

  /*
   * Search
   */
  const filteredAgents = useMemo(() => {
    const query = search
      .trim()
      .toLowerCase();

    if (!query) {
      return agents;
    }

    return agents.filter((agent) => {
      const name =
        agent.name?.toLowerCase() || "";

      const description =
        agent.description?.toLowerCase() ||
        "";

      const model =
        agent.model?.toLowerCase() || "";

      return (
        name.includes(query) ||
        description.includes(query) ||
        model.includes(query)
      );
    });
  }, [agents, search]);

  /*
   * Statistics
   */
  const activeAgents = agents.filter(
    (agent) =>
      agent.status === "active" ||
      agent.status === "running"
  ).length;

  const inactiveAgents = agents.filter(
    (agent) =>
      agent.status === "inactive" ||
      agent.status === "disabled"
  ).length;

  /*
   * Date
   */
  function formatDate(date) {
    if (!date) {
      return "—";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  }

  /*
   * Status
   */
  function getStatus(agent) {
    const status =
      agent.status?.toLowerCase();

    if (
      status === "active" ||
      status === "running"
    ) {
      return {
        label: "Active",
        color: "#477A5A",
      };
    }

    if (
      status === "inactive" ||
      status === "disabled"
    ) {
      return {
        label: "Inactive",
        color: "#B84A45",
      };
    }

    return {
      label: "Unknown",
      color: "#B8863B",
    };
  }

  /*
   * Form change
   */
  function handleAgentFormChange(e) {
    const { name, value } = e.target;

    setAgentForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (formErrors[name]) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  }

  /*
   * Open drawer
   */
  function openAddAgent() {
    setAgentForm({
      name: "",
      description: "",
      model: "gpt-4.1-mini",
    });

    setFormErrors({});
    setIsAddAgentOpen(true);
  }

  /*
   * Close drawer
   */
  function closeAddAgent() {
    if (isCreating) return;

    setIsAddAgentOpen(false);
    setFormErrors({});
  }

  /*
   * Validate
   */
  function validateAgentForm() {
    const errors = {};

    if (!agentForm.name.trim()) {
      errors.name = "Agent name is required.";
    }

    if (!agentForm.description.trim()) {
      errors.description =
        "Briefly describe what this agent does.";
    }

    if (!agentForm.model) {
      errors.model = "Select a model.";
    }

    return errors;
  }

  /*
   * Create agent
   */
  async function handleCreateAgent(e) {
    e.preventDefault();

    const errors = validateAgentForm();

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsCreating(true);
    setFormErrors({});

    try {
      const response = await fetch(
        "/api/protected/agents",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: agentForm.name.trim(),
            description:
              agentForm.description.trim(),
            model: agentForm.model,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setFormErrors({
          form:
            data.message ||
            "Unable to create agent.",
        });

        return;
      }

      /*
       * Add returned agent immediately.
       * No need for another GET request.
       */
      if (data.agent) {
        setAgents((prev) => [
          data.agent,
          ...prev,
        ]);
      } else {
        await fetchAgents(true);
      }

      setIsAddAgentOpen(false);

      setAgentForm({
        name: "",
        description: "",
        model: "gpt-4.1-mini",
      });
    } catch (error) {
      console.error(
        "Create agent error:",
        error
      );

      setFormErrors({
        form:
          "Network error. Please try again.",
      });
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F3F0E8] text-[#171717]">

      <Navbar />

      {/* =====================================================
          PAGE
      ====================================================== */}

      <div className="mx-auto max-w-[1440px] px-5 py-7 sm:px-7 lg:px-10">

        {/* =================================================
            HEADER
        ================================================== */}

        <section className="border-b border-[#D8D5CC] pb-7">

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">

            <div>

              <div className="mb-4 flex items-center gap-2">

                <span className="h-px w-7 bg-[#E4572E]" />

                <span className="font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-[#6B6A64]">
                  Agent Operations
                </span>

              </div>

              <h1 className="text-[38px] font-bold leading-none tracking-[-0.045em] sm:text-[46px]">
                Agents
              </h1>

              <p className="mt-4 max-w-[600px] text-[14px] leading-6 text-[#6B6A64]">
                Configure and monitor the agents
                responsible for your retrieval
                and operational workflows.
              </p>

            </div>

            {/* =============================================
                ADD AGENT
            ============================================== */}

            <button
              type="button"
              onClick={openAddAgent}
              className="group flex h-10 shrink-0 items-center justify-center gap-2 rounded-[7px] bg-[#171717] px-4 text-[12px] font-semibold text-[#FAF9F5] transition hover:bg-[#E4572E]"
            >

              <Plus
                className="h-4 w-4"
                strokeWidth={2}
              />

              <span>
                Add Agent
              </span>

            </button>

          </div>

        </section>

        {/* =================================================
            METRICS
        ================================================== */}

        <section className="grid border-b border-[#D8D5CC] sm:grid-cols-2 lg:grid-cols-4">

          <div className="border-b border-[#D8D5CC] py-5 sm:border-r lg:border-b-0">

            <div className="flex items-start justify-between pr-5">

              <div>

                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#6B6A64]">
                  Total Agents
                </p>

                <p className="mt-2 text-[30px] font-bold leading-none tracking-[-0.04em]">
                  {isLoading
                    ? "—"
                    : agents.length}
                </p>

              </div>

              <Bot
                className="h-4 w-4 text-[#6B6A64]"
                strokeWidth={1.6}
              />

            </div>

          </div>

          <div className="border-b border-[#D8D5CC] py-5 sm:pl-5 lg:border-b-0 lg:border-r">

            <div className="flex items-start justify-between pr-5">

              <div>

                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#6B6A64]">
                  Active
                </p>

                <p className="mt-2 text-[30px] font-bold leading-none tracking-[-0.04em]">
                  {isLoading
                    ? "—"
                    : activeAgents}
                </p>

              </div>

              <span className="mt-1 h-2 w-2 rounded-full bg-[#477A5A]" />

            </div>

          </div>

          <div className="border-b border-[#D8D5CC] py-5 lg:border-b-0 lg:border-r lg:pl-5">

            <div className="flex items-start justify-between pr-5">

              <div>

                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#6B6A64]">
                  Inactive
                </p>

                <p className="mt-2 text-[30px] font-bold leading-none tracking-[-0.04em]">
                  {isLoading
                    ? "—"
                    : inactiveAgents}
                </p>

              </div>

              <span className="mt-1 h-2 w-2 rounded-full bg-[#B84A45]" />

            </div>

          </div>

          <div className="py-5 lg:pl-5">

            <div className="flex items-start justify-between pr-5">

              <div>

                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#6B6A64]">
                  Collection
                </p>

                <p className="mt-2 font-mono text-[12px] font-medium text-[#171717]">
                  agents
                </p>

              </div>

              <Database
                className="h-4 w-4 text-[#6B6A64]"
                strokeWidth={1.6}
              />

            </div>

          </div>

        </section>

        {/* =================================================
            TOOLBAR
        ================================================== */}

        <section className="flex flex-col gap-3 border-b border-[#D8D5CC] py-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="relative w-full sm:max-w-[340px]">

            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8F8C83]" />

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search agents..."
              className="h-9 w-full rounded-[6px] border border-[#D8D5CC] bg-[#FAF9F5] pl-9 pr-3 text-[12px] text-[#171717] outline-none transition placeholder:text-[#9A9890] hover:border-[#A9A69D] focus:border-[#E4572E] focus:ring-2 focus:ring-[#E4572E]/10"
            />

          </div>

          <div className="flex items-center gap-2">

            <button
              type="button"
              className="flex h-9 items-center gap-2 rounded-[6px] border border-[#D8D5CC] bg-[#FAF9F5] px-3 text-[11px] font-medium text-[#171717] transition hover:border-[#A9A69D]"
            >

              <SlidersHorizontal
                className="h-3.5 w-3.5"
                strokeWidth={1.8}
              />

              Filter

            </button>

            <button
              type="button"
              onClick={() =>
                fetchAgents(true)
              }
              disabled={isRefreshing}
              className="flex h-9 items-center gap-2 rounded-[6px] border border-[#D8D5CC] bg-[#FAF9F5] px-3 text-[11px] font-medium text-[#171717] transition hover:border-[#A9A69D] disabled:cursor-not-allowed disabled:opacity-50"
            >

              {isRefreshing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}

              Refresh

            </button>

          </div>

        </section>

        {/* =================================================
            ERROR
        ================================================== */}

        {error && (
          <div className="mt-5 flex items-start gap-3 border border-[#B84A45]/30 bg-[#B84A45]/5 px-4 py-3">

            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#B84A45]"
              strokeWidth={1.8}
            />

            <div>

              <p className="text-[12px] font-semibold text-[#8F3936]">
                Unable to load agents
              </p>

              <p className="mt-1 text-[11px] text-[#6B6A64]">
                {error}
              </p>

            </div>

          </div>
        )}

        {/* =================================================
            TABLE
        ================================================== */}

        <section className="mt-5 overflow-hidden border border-[#D8D5CC] bg-[#FAF9F5]">

          <div className="hidden grid-cols-[minmax(260px,1.6fr)_1fr_1fr_1fr_44px] border-b border-[#D8D5CC] bg-[#F3F0E8] px-5 py-3 lg:grid">

            <div className="font-mono text-[9px] font-medium uppercase tracking-[0.15em] text-[#6B6A64]">
              Agent
            </div>

            <div className="font-mono text-[9px] font-medium uppercase tracking-[0.15em] text-[#6B6A64]">
              Status
            </div>

            <div className="font-mono text-[9px] font-medium uppercase tracking-[0.15em] text-[#6B6A64]">
              Model
            </div>

            <div className="font-mono text-[9px] font-medium uppercase tracking-[0.15em] text-[#6B6A64]">
              Created
            </div>

            <div />

          </div>

          {/* Loading */}

          {isLoading && (
            <div className="divide-y divide-[#D8D5CC]">

              {[1, 2, 3, 4].map(
                (item) => (
                  <div
                    key={item}
                    className="grid animate-pulse gap-4 px-5 py-5 lg:grid-cols-[minmax(260px,1.6fr)_1fr_1fr_1fr_44px]"
                  >

                    <div className="space-y-2">

                      <div className="h-3 w-40 bg-[#E5E2DA]" />

                      <div className="h-2.5 w-56 bg-[#EDEAE3]" />

                    </div>

                    <div className="h-3 w-16 bg-[#E5E2DA]" />

                    <div className="h-3 w-24 bg-[#E5E2DA]" />

                    <div className="h-3 w-20 bg-[#E5E2DA]" />

                    <div className="h-4 w-4 bg-[#E5E2DA]" />

                  </div>
                )
              )}

            </div>
          )}

          {/* Empty */}

          {!isLoading &&
            !error &&
            filteredAgents.length === 0 && (
              <div className="px-6 py-16 text-center">

                <div className="mx-auto flex h-10 w-10 items-center justify-center border border-[#D8D5CC] bg-[#F3F0E8]">

                  <Bot
                    className="h-4 w-4 text-[#6B6A64]"
                    strokeWidth={1.5}
                  />

                </div>

                <p className="mt-4 text-[13px] font-semibold">

                  {search
                    ? "No matching agents"
                    : "No agents configured"}

                </p>

                <p className="mx-auto mt-2 max-w-[360px] text-[11px] leading-5 text-[#6B6A64]">

                  {search
                    ? "Try a different search term."
                    : "Create your first agent to begin building your retrieval workflow."}

                </p>

                {!search && (
                  <button
                    type="button"
                    onClick={openAddAgent}
                    className="mt-5 inline-flex h-9 items-center gap-2 rounded-[6px] bg-[#171717] px-3.5 text-[11px] font-semibold text-[#FAF9F5] transition hover:bg-[#E4572E]"
                  >

                    <Plus className="h-3.5 w-3.5" />

                    Add Agent

                  </button>
                )}

              </div>
            )}

          {/* Agents */}

          {!isLoading &&
            filteredAgents.length > 0 && (
              <div className="divide-y divide-[#D8D5CC]">

                {filteredAgents.map(
                  (agent, index) => {
                    const status =
                      getStatus(agent);

                    return (
                      <div
                        key={
                          agent._id ||
                          agent.id ||
                          index
                        }
                        className="group relative grid gap-4 px-5 py-5 transition hover:bg-[#F3F0E8] lg:grid-cols-[minmax(260px,1.6fr)_1fr_1fr_1fr_44px] lg:items-center"
                      >

                        <div className="absolute left-0 top-0 h-full w-[2px] origin-top scale-y-0 bg-[#E4572E] transition-transform duration-200 group-hover:scale-y-100" />

                        {/* Agent */}

                        <div className="flex min-w-0 items-center gap-3">

                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-[#D8D5CC] bg-[#F3F0E8]">

                            <Bot
                              className="h-4 w-4 text-[#171717]"
                              strokeWidth={1.6}
                            />

                          </div>

                          <div className="min-w-0">

                            <p className="truncate text-[13px] font-semibold text-[#171717]">
                              {agent.name ||
                                "Unnamed Agent"}
                            </p>

                            <p className="mt-1 truncate text-[11px] text-[#6B6A64]">
                              {agent.description ||
                                "No description provided"}
                            </p>

                          </div>

                        </div>

                        {/* Status */}

                        <div className="flex items-center gap-2">

                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{
                              backgroundColor:
                                status.color,
                            }}
                          />

                          <span
                            className="font-mono text-[9px] uppercase tracking-[0.12em]"
                            style={{
                              color:
                                status.color,
                            }}
                          >
                            {status.label}
                          </span>

                        </div>

                        {/* Model */}

                        <div className="flex items-center gap-2">

                          <Server
                            className="h-3.5 w-3.5 text-[#8F8C83]"
                            strokeWidth={1.5}
                          />

                          <span className="font-mono text-[10px] text-[#6B6A64]">
                            {agent.model ||
                              "Not specified"}
                          </span>

                        </div>

                        {/* Created */}

                        <div className="flex items-center gap-2">

                          <Clock3
                            className="h-3.5 w-3.5 text-[#8F8C83]"
                            strokeWidth={1.5}
                          />

                          <span className="font-mono text-[10px] text-[#6B6A64]">
                            {formatDate(
                              agent.createdAt
                            )}
                          </span>

                        </div>

                        {/* Actions */}

                        <button
                          type="button"
                          className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-transparent text-[#8F8C83] transition hover:border-[#D8D5CC] hover:bg-[#FAF9F5] hover:text-[#171717]"
                        >

                          <MoreHorizontal className="h-4 w-4" />

                        </button>

                      </div>
                    );
                  }
                )}

              </div>
            )}

        </section>

        {/* =================================================
            FOOTER
        ================================================== */}

        <div className="flex items-center justify-between border-b border-[#D8D5CC] py-3">

          <div className="flex items-center gap-2">

            <Activity
              className="h-3 w-3 text-[#477A5A]"
              strokeWidth={1.8}
            />

            <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#6B6A64]">
              Agent registry operational
            </span>

          </div>

          <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#96938A]">
            {filteredAgents.length} /{" "}
            {agents.length} records
          </span>

        </div>

      </div>

      {/* =====================================================
          ADD AGENT DRAWER
      ====================================================== */}

      {isAddAgentOpen && (
        <>

          {/* Backdrop */}

          <div
            className="fixed inset-0 z-50 bg-[#171717]/20"
            onClick={closeAddAgent}
          />

          {/* Drawer */}

          <aside className="fixed right-0 top-0 z-[60] flex h-full w-full max-w-[480px] flex-col border-l border-[#D8D5CC] bg-[#FAF9F5] shadow-[-12px_0_40px_rgba(23,23,23,0.10)]">

            {/* Drawer header */}

            <div className="flex items-start justify-between border-b border-[#D8D5CC] px-6 py-5">

              <div>

                <div className="mb-3 flex items-center gap-2">

                  <span className="h-px w-6 bg-[#E4572E]" />

                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#6B6A64]">
                    Agent Registry / New
                  </span>

                </div>

                <h2 className="text-[25px] font-bold tracking-[-0.035em]">
                  Add Agent
                </h2>

                <p className="mt-2 max-w-[350px] text-[12px] leading-5 text-[#6B6A64]">
                  Start with the essentials. You can
                  configure retrieval, tools, prompts
                  and advanced behavior after creation.
                </p>

              </div>

              <button
                type="button"
                onClick={closeAddAgent}
                disabled={isCreating}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-transparent text-[#6B6A64] transition hover:border-[#D8D5CC] hover:bg-[#F3F0E8] hover:text-[#171717]"
              >

                <X className="h-4 w-4" />

              </button>

            </div>

            {/* Progress indicator */}

            <div className="border-b border-[#D8D5CC] px-6 py-4">

              <div className="flex items-center justify-between">

                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#6B6A64]">
                  Initial configuration
                </span>

                <span className="font-mono text-[9px] text-[#96938A]">
                  01 / 01
                </span>

              </div>

              <div className="mt-3 h-[2px] w-full bg-[#D8D5CC]">

                <div className="h-full w-1/3 bg-[#E4572E]" />

              </div>

            </div>

            {/* Form */}

            <form
              onSubmit={handleCreateAgent}
              className="flex flex-1 flex-col"
            >

              <div className="flex-1 overflow-y-auto px-6 py-6">

                {/* Form error */}

                {formErrors.form && (
                  <div className="mb-5 flex items-start gap-2 border border-[#B84A45]/30 bg-[#B84A45]/5 px-3.5 py-3">

                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B84A45]" />

                    <p className="text-[11px] leading-5 text-[#8F3936]">
                      {formErrors.form}
                    </p>

                  </div>
                )}

                {/* Agent name */}

                <div>

                  <label
                    htmlFor="agent-name"
                    className="mb-2 flex items-center justify-between font-mono text-[9px] font-medium uppercase tracking-[0.15em] text-[#6B6A64]"
                  >

                    <span>
                      Agent Name
                    </span>

                    <span className="text-[#E4572E]">
                      Required
                    </span>

                  </label>

                  <input
                    id="agent-name"
                    name="name"
                    type="text"
                    value={agentForm.name}
                    onChange={handleAgentFormChange}
                    disabled={isCreating}
                    placeholder="e.g. Research Assistant"
                    className={`h-11 w-full rounded-[7px] border bg-[#FAF9F5] px-3.5 text-[13px] text-[#171717] outline-none transition placeholder:text-[#9A9890] ${
                      formErrors.name
                        ? "border-[#B84A45]"
                        : "border-[#D8D5CC] hover:border-[#A9A69D] focus:border-[#E4572E] focus:ring-2 focus:ring-[#E4572E]/10"
                    }`}
                  />

                  {formErrors.name && (
                    <p className="mt-1.5 text-[10px] text-[#B84A45]">
                      {formErrors.name}
                    </p>
                  )}

                </div>

                {/* Description */}

                <div className="mt-6">

                  <label
                    htmlFor="agent-description"
                    className="mb-2 flex items-center justify-between font-mono text-[9px] font-medium uppercase tracking-[0.15em] text-[#6B6A64]"
                  >

                    <span>
                      Purpose
                    </span>

                    <span className="text-[#E4572E]">
                      Required
                    </span>

                  </label>

                  <textarea
                    id="agent-description"
                    name="description"
                    rows={5}
                    value={agentForm.description}
                    onChange={handleAgentFormChange}
                    disabled={isCreating}
                    placeholder="What should this agent help the user accomplish?"
                    className={`w-full resize-none rounded-[7px] border bg-[#FAF9F5] px-3.5 py-3 text-[13px] leading-5 text-[#171717] outline-none transition placeholder:text-[#9A9890] ${
                      formErrors.description
                        ? "border-[#B84A45]"
                        : "border-[#D8D5CC] hover:border-[#A9A69D] focus:border-[#E4572E] focus:ring-2 focus:ring-[#E4572E]/10"
                    }`}
                  />

                  <div className="mt-2 flex justify-between">

                    {formErrors.description ? (
                      <p className="text-[10px] text-[#B84A45]">
                        {formErrors.description}
                      </p>
                    ) : (
                      <p className="text-[10px] text-[#8F8C83]">
                        Keep this focused. You can refine
                        behavior later.
                      </p>
                    )}

                    <span className="font-mono text-[9px] text-[#96938A]">
                      {agentForm.description.length}
                    </span>

                  </div>

                </div>

                {/* Model */}

                <div className="mt-6">

                  <label
                    htmlFor="agent-model"
                    className="mb-2 flex items-center justify-between font-mono text-[9px] font-medium uppercase tracking-[0.15em] text-[#6B6A64]"
                  >

                    <span>
                      Base Model
                    </span>

                    <span className="text-[#E4572E]">
                      Required
                    </span>

                  </label>

                  <div className="relative">

                    <Server className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F8C83]" />

                    <select
                      id="agent-model"
                      name="model"
                      value={agentForm.model}
                      onChange={handleAgentFormChange}
                      disabled={isCreating}
                      className="h-11 w-full appearance-none rounded-[7px] border border-[#D8D5CC] bg-[#FAF9F5] pl-10 pr-10 text-[12px] text-[#171717] outline-none transition hover:border-[#A9A69D] focus:border-[#E4572E] focus:ring-2 focus:ring-[#E4572E]/10"
                    >

                      <option value="gpt-4.1-mini">
                        GPT-4.1 Mini
                      </option>

                      <option value="gpt-4.1">
                        GPT-4.1
                      </option>

                    </select>

                  </div>

                  {formErrors.model && (
                    <p className="mt-1.5 text-[10px] text-[#B84A45]">
                      {formErrors.model}
                    </p>
                  )}

                </div>

                {/* What's next */}

                <div className="mt-8 border-l-2 border-[#E4572E] bg-[#F3F0E8] px-4 py-3.5">

                  <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#171717]">
                    After creation
                  </p>

                  <p className="mt-2 text-[11px] leading-5 text-[#6B6A64]">
                    Configure knowledge sources, retrieval
                    behavior, system instructions, tools,
                    permissions and other advanced settings
                    from the agent workspace.
                  </p>

                </div>

              </div>

              {/* Footer */}

              <div className="border-t border-[#D8D5CC] bg-[#F3F0E8] px-6 py-4">

                <div className="flex items-center justify-between gap-3">

                  <button
                    type="button"
                    onClick={closeAddAgent}
                    disabled={isCreating}
                    className="h-10 rounded-[7px] border border-[#D8D5CC] bg-[#FAF9F5] px-4 text-[11px] font-semibold text-[#171717] transition hover:border-[#A9A69D] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isCreating}
                    className="flex h-10 items-center gap-2 rounded-[7px] bg-[#171717] px-5 text-[11px] font-semibold text-[#FAF9F5] transition hover:bg-[#E4572E] disabled:cursor-not-allowed disabled:opacity-60"
                  >

                    {isCreating ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />

                        Creating...
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5" />

                        Create Agent
                      </>
                    )}

                  </button>

                </div>

              </div>

            </form>

          </aside>

        </>
      )}

    </main>
  );
}