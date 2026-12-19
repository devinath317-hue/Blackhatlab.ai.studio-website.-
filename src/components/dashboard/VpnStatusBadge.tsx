import React, { useState } from 'react';
import { ShieldCheck, Wifi, Globe, RefreshCw, Lock, Check } from 'lucide-react';

interface VpnNode {
  id: string;
  city: string;
  country: string;
  flag: string;
  ip: string;
  latency: number;
  cipher: string;
}

const VPN_NODES: VpnNode[] = [
  { id: 'ch', city: 'Zurich', country: 'Switzerland', flag: '🇨🇭', ip: '185.220.101.5', latency: 24, cipher: 'ChaCha20-Poly1305' },
  { id: 'is', city: 'Reykjavik', country: 'Iceland', flag: '🇮🇸', ip: '194.126.177.10', latency: 42, cipher: 'ChaCha20-Poly1305' },
  { id: 'nl', city: 'Amsterdam', country: 'Netherlands', flag: '🇳🇱', ip: '45.154.255.8', latency: 31, cipher: 'AES-256-GCM' },
  { id: 'jp', city: 'Tokyo', country: 'Japan', flag: '🇯🇵', ip: '103.102.253.12', latency: 88, cipher: 'ChaCha20-Poly1305' },
];

export function VpnStatusBadge() {
  const [selectedNode, setSelectedNode] = useState<VpnNode>(VPN_NODES[0]);
  const [isRotating, setIsRotating] = useState(false);
  const [showNodeSelector, setShowNodeSelector] = useState(false);

  const rotateNode = () => {
    setIsRotating(true);
    setTimeout(() => {
      const nextIndex = (VPN_NODES.findIndex(n => n.id === selectedNode.id) + 1) % VPN_NODES.length;
      setSelectedNode(VPN_NODES[nextIndex]);
      setIsRotating(false);
    }, 500);
  };

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-2 p-2 px-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-xs font-mono backdrop-blur-md shadow-sm">
        <div className="flex items-center gap-1.5 text-emerald-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="font-bold tracking-wider text-[11px]">TUNNEL:</span>
          <span className="text-white font-bold">{selectedNode.flag} {selectedNode.city}</span>
        </div>

        <span className="hidden sm:inline text-slate-600">|</span>

        <div className="flex items-center gap-1 text-slate-400 text-[11px]">
          <span className="text-[10px] text-slate-500">GATEWAY:</span>
          <span className="text-cyan-300 font-semibold">{selectedNode.ip}</span>
        </div>

        <span className="hidden md:inline text-slate-600">|</span>

        <div className="hidden md:flex items-center gap-1 text-slate-400 text-[11px]">
          <Wifi className="w-3 h-3 text-emerald-400" />
          <span className="text-[10px] text-emerald-300 font-semibold">{selectedNode.latency}ms</span>
        </div>

        <span className="hidden lg:inline text-slate-600">|</span>

        <div className="hidden lg:flex items-center gap-1 text-[10px] text-slate-400">
          <Lock className="w-2.5 h-2.5 text-cyan-400" />
          <span className="text-slate-400">{selectedNode.cipher}</span>
        </div>

        <div className="ml-auto flex items-center gap-1.5 pl-1">
          <button
            onClick={rotateNode}
            disabled={isRotating}
            title="Rotate to Next Relay Node"
            className="p-1 rounded hover:bg-white/10 text-slate-300 hover:text-white transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRotating ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
          <button
            onClick={() => setShowNodeSelector(!showNodeSelector)}
            className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-bold uppercase tracking-wider transition-colors"
          >
            RELAYS
          </button>
        </div>
      </div>

      {showNodeSelector && (
        <div className="absolute right-0 top-full mt-2 w-72 panel p-3 z-50 shadow-2xl border border-white/15 space-y-2 animate-in fade-in zoom-in-95 duration-150">
          <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider flex justify-between items-center pb-2 border-b border-white/10">
            <span className="font-bold text-white">Relay Nodes (WireGuard)</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              0-LEAK ENFORCED
            </span>
          </div>

          <div className="space-y-1.5">
            {VPN_NODES.map((node) => {
              const isActive = node.id === selectedNode.id;
              return (
                <button
                  key={node.id}
                  onClick={() => {
                    setSelectedNode(node);
                    setShowNodeSelector(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-lg flex items-center justify-between font-mono text-xs transition-all ${
                    isActive
                      ? 'bg-cyan-500/20 border border-cyan-500/40 text-white'
                      : 'hover:bg-white/5 border border-transparent text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">{node.flag}</span>
                    <div>
                      <div className="font-semibold text-xs flex items-center gap-1.5">
                        {node.city}, {node.country}
                        {isActive && <Check className="w-3 h-3 text-cyan-400" />}
                      </div>
                      <div className="text-[10px] text-slate-500 flex items-center gap-2">
                        <span>{node.ip}</span>
                        <span>•</span>
                        <span>{node.cipher}</span>
                      </div>
                    </div>
                  </div>
                  <span className={`text-[11px] font-bold ${node.latency < 40 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {node.latency}ms
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
