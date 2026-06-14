"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Plus, Trash2, Cpu, CheckCircle2, ChevronRight, RefreshCw, XCircle } from "lucide-react";

export default function Dashboard() {
  const [task, setTask] = useState("Extract the user's full name from the given text and return it as a JSON object with a 'name' key.");
  const [testCases, setTestCases] = useState([
    { input: "My name is John Doe and I am a software engineer.", expected: '{"name": "John Doe"}' },
    { input: "Jane Smith here, checking in for the appointment.", expected: '{"name": "Jane Smith"}' }
  ]);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [generations, setGenerations] = useState([]);
  const [finalResult, setFinalResult] = useState(null);

  const addTestCase = () => {
    setTestCases([...testCases, { input: "", expected: "" }]);
  };

  const removeTestCase = (index) => {
    setTestCases(testCases.filter((_, i) => i !== index));
  };

  const updateTestCase = (index, field, value) => {
    const newTestCases = [...testCases];
    newTestCases[index][field] = value;
    setTestCases(newTestCases);
  };

  const startOptimization = async () => {
    setIsOptimizing(true);
    setGenerations([]);
    setFinalResult(null);

    try {
      const response = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task, testCases, maxGenerations: 5 }),
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");

      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop(); // keep the incomplete line in the buffer

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.replace("data: ", "");
            try {
              const data = JSON.parse(dataStr);
              handleStreamData(data);
            } catch (e) {
              console.error("Failed to parse stream data:", e);
            }
          }
        }
      }
    } catch (error) {
      console.error("Optimization failed:", error);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleStreamData = (data) => {
    if (data.type === "info") {
      setGenerations((prev) => [...prev, { id: Date.now(), ...data }]);
    } else if (data.type === "generation_result") {
      setGenerations((prev) => [...prev, { id: Date.now(), ...data }]);
    } else if (data.type === "complete") {
      setFinalResult(data);
      setIsOptimizing(false);
    } else if (data.type === "error") {
      setGenerations((prev) => [...prev, { id: Date.now(), type: "error", message: data.message }]);
      setIsOptimizing(false);
    }
  };

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
      {/* Header spanning both columns */}
      <div style={{ gridColumn: "1 / -1", textAlign: "center", marginBottom: "1rem" }}>
        <h1 style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>
          Evolve<span className="text-gradient">AI</span>
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "1.1rem" }}>
          Self-Improving Prompt & Agent Optimizer
        </p>
      </div>

      {/* Left Column: Configuration */}
      <motion.div 
        className="glass-panel"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
          <Cpu size={20} className="text-gradient" /> Task Configuration
        </h2>

        <div style={{ marginBottom: "1.5rem" }}>
          <label style={{ display: "block", marginBottom: "0.5rem", color: "var(--text-muted)", fontSize: "0.9rem" }}>
            Target Task Description
          </label>
          <textarea 
            className="glass-input" 
            style={{ minHeight: "100px", resize: "vertical" }}
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="Describe the task you want the AI to perform perfectly..."
          />
        </div>

        <div style={{ marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
            <label style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Test Cases</label>
            <button className="glass-button secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }} onClick={addTestCase}>
              <Plus size={14} /> Add Case
            </button>
          </div>

          <AnimatePresence>
            {testCases.map((tc, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                style={{ background: "rgba(0,0,0,0.1)", border: "1px solid var(--card-border)", borderRadius: "8px", padding: "1rem", marginBottom: "1rem", position: "relative" }}
              >
                <button 
                  style={{ position: "absolute", top: "0.5rem", right: "0.5rem", color: "var(--text-muted)" }}
                  onClick={() => removeTestCase(index)}
                  title="Remove"
                >
                  <Trash2 size={16} />
                </button>
                <div style={{ marginBottom: "0.5rem" }}>
                  <input 
                    className="glass-input" 
                    value={tc.input} 
                    onChange={(e) => updateTestCase(index, "input", e.target.value)} 
                    placeholder="Input data..."
                    style={{ marginBottom: "0.5rem" }}
                  />
                  <input 
                    className="glass-input" 
                    value={tc.expected} 
                    onChange={(e) => updateTestCase(index, "expected", e.target.value)} 
                    placeholder="Expected Output..."
                  />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <button 
          className="glass-button" 
          style={{ width: "100%", padding: "1rem" }}
          onClick={startOptimization}
          disabled={isOptimizing || testCases.length === 0 || !task}
        >
          {isOptimizing ? (
            <><RefreshCw size={18} className="spin" style={{ animation: "spin 2s linear infinite" }} /> Optimizing...</>
          ) : (
            <><Play size={18} /> Start Evolutionary Optimization</>
          )}
        </button>
      </motion.div>

      {/* Right Column: Visualization & Results */}
      <motion.div 
        className="glass-panel"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        style={{ display: "flex", flexDirection: "column", height: "100%" }}
      >
        <h2 style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
          <ChevronRight size={20} className="text-gradient" /> Optimization Progress
        </h2>

        <div style={{ flex: 1, overflowY: "auto", paddingRight: "0.5rem", marginBottom: "1rem" }}>
          {generations.length === 0 && !isOptimizing && !finalResult && (
            <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontStyle: "italic" }}>
              Waiting to start optimization...
            </div>
          )}

          <AnimatePresence>
            {generations.map((gen, i) => (
              <motion.div 
                key={gen.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ 
                  padding: "0.75rem", 
                  borderLeft: "2px solid " + (gen.type === 'generation_result' ? 'var(--primary)' : 'var(--card-border)'),
                  marginBottom: "0.5rem",
                  background: gen.type === 'generation_result' ? 'rgba(99, 102, 241, 0.05)' : 'transparent'
                }}
              >
                {gen.type === 'info' && (
                  <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>{gen.message}</span>
                )}
                {gen.type === 'error' && (
                  <span style={{ color: "var(--danger)", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <XCircle size={14} /> {gen.message}
                  </span>
                )}
                {gen.type === 'generation_result' && (
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                      <strong>Generation {gen.generation}</strong>
                      <span className="badge badge-primary">Score: {gen.score.toFixed(1)}%</span>
                    </div>
                    <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                      Prompt: "{gen.prompt.substring(0, 50)}..."
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={(el) => el && el.scrollIntoView({ behavior: 'smooth' })} />
        </div>

        {finalResult && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ 
              background: "rgba(16, 185, 129, 0.1)", 
              border: "1px solid rgba(16, 185, 129, 0.3)", 
              borderRadius: "8px", 
              padding: "1.5rem" 
            }}
          >
            <h3 style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#34d399", marginBottom: "1rem" }}>
              <CheckCircle2 size={20} /> Best Configuration Found!
            </h3>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
              <span style={{ color: "var(--text-muted)" }}>Final Fitness Score:</span>
              <strong>{finalResult.bestScore.toFixed(1)}%</strong>
            </div>
            <div>
              <span style={{ display: "block", color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "0.5rem" }}>Optimized Prompt:</span>
              <div style={{ 
                background: "rgba(0,0,0,0.3)", 
                padding: "1rem", 
                borderRadius: "8px", 
                fontFamily: "monospace", 
                fontSize: "0.9rem",
                wordBreak: "break-word"
              }}>
                {finalResult.bestPrompt}
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>

      <style jsx global>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
