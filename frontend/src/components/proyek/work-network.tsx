"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, Minus, Pause, Play, Plus } from "lucide-react";
import type { Network } from "vis-network";
import type { Graph } from "@/lib/engine/graph";
import { networkData } from "./work-network-data";
import styles from "./work-network.module.css";

export function WorkNetwork({ graph, picked, onPick }: { graph: Graph; picked: string; onPick: (id: string) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const network = useRef<Network | null>(null);
  const selection = useRef({ picked, onPick });
  const motionEnabled = useRef(true);
  const [motion, setMotion] = useState(true);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => { selection.current = { picked, onPick }; }, [picked, onPick]);

  useEffect(() => {
    let disposed = false;
    let instance: Network | undefined;
    let settleTimer: ReturnType<typeof setTimeout> | undefined;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const settle = () => {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => instance?.stopSimulation(), 3000);
    };
    const stopForReducedMotion = () => {
      if (!preference.matches) return;
      motionEnabled.current = false;
      setMotion(false);
      instance?.setOptions({ physics: { enabled: false } });
    };
    preference.addEventListener("change", stopForReducedMotion);
    import("vis-network/standalone").then(({ Network }) => {
      if (disposed || !container.current) return;
      const reduced = preference.matches;
      const animate = motionEnabled.current && !reduced;
      motionEnabled.current = animate;
      setMotion(animate);
      instance = new Network(container.current, networkData(graph), {
        layout: { randomSeed: 17, improvedLayout: true },
        nodes: { chosen: true },
        edges: { smooth: { enabled: true, type: "continuous", roundness: 0.18 } },
        interaction: { hover: true, dragNodes: true, dragView: true, zoomView: true, zoomSpeed: 0.5, hideEdgesOnDrag: false, multiselect: false },
        physics: { solver: "barnesHut", barnesHut: { gravitationalConstant: -2200, springLength: 130, springConstant: 0.035, damping: 0.35, avoidOverlap: 1 }, stabilization: { enabled: true, iterations: 250, fit: true } },
      });
      network.current = instance;
      instance.on("click", ({ nodes }: { nodes: string[] }) => {
        if (nodes.length) selection.current.onPick(nodes[0]);
        else instance?.selectNodes([selection.current.picked], false);
      });
      instance.once("stabilizationIterationsDone", () => {
        instance?.fit({ animation: false });
        if (motionEnabled.current) settle();
      });
      instance.on("dragStart", ({ nodes }: { nodes: string[] }) => {
        if (!nodes.length || !motionEnabled.current) return;
        clearTimeout(settleTimer);
        instance?.setOptions({ physics: { enabled: true } });
        instance?.startSimulation();
      });
      instance.on("dragEnd", ({ nodes }: { nodes: string[] }) => {
        if (nodes.length && motionEnabled.current) settle();
      });
      instance.selectNodes([selection.current.picked], false);
      if (!animate) { instance.stabilize(250); instance.setOptions({ physics: false }); instance.fit({ animation: false }); }
      setStatus("ready");
    }).catch(() => { if (!disposed) setStatus("error"); });
    return () => { disposed = true; clearTimeout(settleTimer); preference.removeEventListener("change", stopForReducedMotion); instance?.destroy(); network.current = null; };
  }, [graph]);

  useEffect(() => {
    const instance = network.current;
    if (!instance) return;
    instance.selectNodes([picked], false);
    // Choosing from the accessible list also brings that node into view.
    instance.focus(picked, { scale: Math.max(0.6, instance.getScale()), animation: false });
  }, [picked]);

  const zoom = (factor: number) => {
    const instance = network.current;
    if (instance) instance.moveTo({ scale: Math.min(2.5, Math.max(0.15, instance.getScale() * factor)), animation: false });
  };
  const toggleMotion = () => {
    const enabled = !motionEnabled.current;
    motionEnabled.current = enabled;
    setMotion(enabled);
    network.current?.setOptions({ physics: { enabled } });
    if (!enabled) network.current?.stopSimulation();
  };
  return <div className={styles.root}>
    <div className={styles.toolbar}>
      <span>{graph.nodes.length} simpul · {graph.edges.length} hubungan</span>
      <div role="group" aria-label="Atur tampilan peta">
        <button type="button" aria-label={motion ? "Jeda efek fisika" : "Aktifkan efek fisika"} title={motion ? "Jeda efek fisika" : "Aktifkan efek fisika"} disabled={status !== "ready"} onClick={toggleMotion}>{motion ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
        <button type="button" aria-label="Perkecil peta" title="Perkecil" disabled={status !== "ready"} onClick={() => zoom(1 / 1.25)}><Minus size={18} aria-hidden="true" /></button>
        <button type="button" aria-label="Perbesar peta" title="Perbesar" disabled={status !== "ready"} onClick={() => zoom(1.25)}><Plus size={18} aria-hidden="true" /></button>
        <button type="button" aria-label="Tampilkan seluruh peta" title="Tampilkan seluruh peta" disabled={status !== "ready"} onClick={() => network.current?.fit({ animation: false })}><Maximize2 size={18} aria-hidden="true" /></button>
      </div>
    </div>
    <div ref={container} className={styles.canvas} role="img" aria-label="Peta hubungan interaktif pekerjaan, tugas dan anggota. Rincian yang sama tersedia melalui Pilih dari daftar." />
    {status !== "ready" && <p className={styles.message} role="status">{status === "error" ? "Peta belum dapat dimuat. Gunakan Pilih dari daftar untuk menelusuri hubungan." : "Menyiapkan peta hubungan…"}</p>}
  </div>;
}
