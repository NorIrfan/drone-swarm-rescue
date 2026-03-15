import React, { useState, useEffect } from 'react';
import {
    Wifi, Battery, Map, Users, AlertTriangle, CheckCircle,
    Play, ChevronRight, ArrowLeft, Activity, Shield,
    Crosshair, Radio, Plane, Zap, Terminal, Cpu, RefreshCw,
    Droplets, Mountain, TrendingUp
} from 'lucide-react';

// ==========================================
// MOCK MCP SERVER & AUTONOMOUS AGENT
// ==========================================

const INITIAL_DRONES = [
    { id: "D01", name: "Eagle-1", model: "DJI Mavic 3", battery: 98, status: "IDLE", location: "BASE", camera: "Thermal", flightTime: 45 },
    { id: "D02", name: "Hawk-2", model: "Autel EVO II", battery: 85, status: "IDLE", location: "BASE", camera: "Standard", flightTime: 40 },
    { id: "D03", name: "Falcon-3", model: "DJI Mini 3", battery: 92, status: "IDLE", location: "BASE", camera: "Standard", flightTime: 35 },
    { id: "D04", name: "SkyEye-7", model: "Parrot Anafi", battery: 45, status: "IDLE", location: "BASE", camera: "Thermal", flightTime: 30 },
    { id: "D05", name: "Raven-5", model: "DJI Air 2S", battery: 88, status: "IDLE", location: "BASE", camera: "Standard", flightTime: 38 },
    { id: "D06", name: "Phoenix-1", model: "Autel Lite", battery: 76, status: "IDLE", location: "BASE", camera: "Standard", flightTime: 32 },
];

class MockMCPServer {
    constructor() {
        this.drones = JSON.parse(JSON.stringify(INITIAL_DRONES));
        this.logs = [];
        this.missionActive = false;
    }

    listTools() {
        return [
            { name: "move_to", description: "Move drone to sector coordinates" },
            { name: "scan_thermal", description: "Activate thermal camera scan" },
            { name: "scan_visual", description: "Activate visual camera scan" },
            { name: "get_battery_status", description: "Return battery percentage" },
            { name: "return_to_base", description: "Recall drone for charging" },
            { name: "hover", description: "Hold position at current location" }
        ];
    }

    listResources() {
        return this.drones.map(d => ({
            uri: `drone://${d.id}`,
            name: d.name,
            description: `${d.model} - Battery: ${d.battery}% - Status: ${d.status}`
        }));
    }

    async callTool(name, args) {
        const timestamp = new Date().toLocaleTimeString();
        this.logs.unshift(`[${timestamp}] MCP: ${name}(${JSON.stringify(args)})`);
        if (this.logs.length > 100) this.logs.pop();

        await new Promise(r => setTimeout(r, 800));

        const drone = this.drones.find(d => d.id === args.drone_id);
        if (!drone) return { success: false, message: "Drone not found" };

        switch(name) {
            case 'move_to':
                drone.location = args.sector;
                drone.status = "MOVING";
                drone.battery = Math.max(0, drone.battery - 2);
                setTimeout(() => { drone.status = "ARRIVED"; }, 1000);
                return { success: true, message: `Moved to ${args.sector}` };

            case 'scan_thermal':
            case 'scan_visual':
                drone.status = "SCANNING";
                drone.battery = Math.max(0, drone.battery - 5);
                return { success: true, message: `Scan complete`, data: { confidence: Math.floor(Math.random() * 30) + 70 } };

            case 'return_to_base':
                drone.status = "RETURNING";
                drone.location = "TRANSIT";
                setTimeout(() => {
                    drone.status = "CHARGING";
                    drone.location = "BASE";
                    drone.battery = 100;
                    setTimeout(() => { drone.status = "IDLE"; }, 2000);
                }, 1500);
                return { success: true, message: "Returning to base" };

            case 'hover':
                drone.status = "HOVERING";
                return { success: true, message: "Hovering in position" };

            default:
                return { success: false, message: "Unknown tool" };
        }
    }

    getLogs() { return [...this.logs]; }
    getDrones() { return [...this.drones]; }
    getActiveDrones() { return this.drones.filter(d => d.status !== 'IDLE' && d.status !== 'CHARGING'); }
}

class CommandAgent {
    constructor(mcpServer) {
        this.mcp = mcpServer;
        this.isRunning = false;
    }

    async executeMission(goal) {
        this.isRunning = true;
        const sectors = ["A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2", "C3"];
        let sectorIndex = 0;

        while (this.isRunning && sectorIndex < sectors.length) {
            const sector = sectors[sectorIndex];

            // Discovery: Find available drone
            const availableDrones = this.mcp.getDrones().filter(d =>
                d.status === 'IDLE' && d.battery > 30
            );

            if (availableDrones.length === 0) {
                this.mcp.logs.unshift(`[${new Date().toLocaleTimeString()}] AGENT: No available drones. Waiting...`);
                await new Promise(r => setTimeout(r, 3000));
                continue;
            }

            const drone = availableDrones[0];

            // Strategic reasoning: Check battery before mission
            if (drone.battery < 40) {
                await this.mcp.callTool('return_to_base', { drone_id: drone.id });
                continue;
            }

            // Execute tool sequence
            await this.mcp.callTool('move_to', { drone_id: drone.id, sector: sector });
            await new Promise(r => setTimeout(r, 500));
            await this.mcp.callTool('scan_thermal', { drone_id: drone.id, sector: sector });

            sectorIndex++;

            // Simulate battery management
            if (drone.battery < 25) {
                await this.mcp.callTool('return_to_base', { drone_id: drone.id });
            }
        }

        this.isRunning = false;
        this.mcp.missionActive = false;
    }

    stop() {
        this.isRunning = false;
    }
}

const mcpServer = new MockMCPServer();
const commandAgent = new CommandAgent(mcpServer);

// ==========================================
// SHARED COMPONENTS
// ==========================================

const RoleSelection = ({ onSelectRole }) => (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-10 left-10 w-32 h-32 bg-rose-500 rounded-full blur-3xl"></div>
            <div className="absolute bottom-10 right-10 w-40 h-40 bg-teal-500 rounded-full blur-3xl"></div>
        </div>

        <div className="z-10 text-center mb-12">
            <div className="w-20 h-20 bg-rose-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-rose-500/50">
                <Radio className="w-10 h-10 text-rose-500" />
            </div>
            <h1 className="text-4xl font-bold mb-2 tracking-tight">Drone Swarm<br/>Rescue System</h1>
            <p className="text-slate-400 text-lg">Coordinated Disaster Response</p>
        </div>

        <div className="w-full max-w-sm space-y-4 z-10">
            <button
                onClick={() => onSelectRole('admin')}
                className="w-full bg-slate-900 hover:bg-slate-800 border border-slate-700 p-5 rounded-2xl flex items-center justify-between group transition-all"
            >
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center group-hover:bg-rose-500/20 transition-colors">
                        <Shield className="w-6 h-6 text-slate-300 group-hover:text-rose-500" />
                    </div>
                    <div className="text-left">
                        <h3 className="font-bold text-lg">Admin</h3>
                        <p className="text-sm text-slate-400">Rescue Command Center</p>
                    </div>
                </div>
                <ChevronRight className="text-slate-500 group-hover:text-rose-500" />
            </button>

            <button
                onClick={() => onSelectRole('user')}
                className="w-full bg-slate-900 hover:bg-slate-800 border border-slate-700 p-5 rounded-2xl flex items-center justify-between group transition-all"
            >
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center group-hover:bg-teal-500/20 transition-colors">
                        <Plane className="w-6 h-6 text-slate-300 group-hover:text-teal-500" />
                    </div>
                    <div className="text-left">
                        <h3 className="font-bold text-lg">Drone Contributor</h3>
                        <p className="text-sm text-slate-400">Volunteer Your Drone</p>
                    </div>
                </div>
                <ChevronRight className="text-slate-500 group-hover:text-teal-500" />
            </button>
        </div>

        <div className="absolute bottom-8 text-slate-600 text-xs flex items-center gap-2">
            <Shield className="w-3 h-3" />
            <span>Powered by AI Swarm Technology</span>
        </div>
    </div>
);

// ==========================================
// USER FLOW COMPONENTS (LIGHT THEME)
// ==========================================

const RegisterDrone = ({ onComplete }) => {
    const [formData, setFormData] = useState({
        name: '',
        model: '',
        battery: '',
        camera: 'Standard',
        flightTime: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        setTimeout(() => {
            onComplete({
                id: `D-${Math.floor(Math.random() * 900) + 100}`,
                ...formData,
                status: 'Ready for Mission'
            });
        }, 800);
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6 flex flex-col">
            <div className="text-center mb-8 mt-4">
                <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Plane className="w-8 h-8 text-teal-500" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Register Your Drone</h2>
                <p className="text-gray-500 text-sm mt-1">Help save lives by contributing your drone to rescue missions</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 flex-1">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Drone Name</label>
                    <input
                        required
                        type="text"
                        placeholder="e.g., Sky Guardian"
                        className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                        onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Drone Model</label>
                    <input
                        required
                        type="text"
                        placeholder="e.g., DJI Mavic 3"
                        className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                        onChange={e => setFormData({...formData, model: e.target.value})}
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Battery Capacity (%)</label>
                        <input
                            required
                            type="number"
                            placeholder="100"
                            className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                            onChange={e => setFormData({...formData, battery: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Max Flight Time (min)</label>
                        <input
                            required
                            type="number"
                            placeholder="45"
                            className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                            onChange={e => setFormData({...formData, flightTime: e.target.value})}
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Camera Type</label>
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={() => setFormData({...formData, camera: 'Standard'})}
                            className={`flex-1 py-3 rounded-xl border font-medium transition-colors ${
                                formData.camera === 'Standard'
                                    ? 'bg-teal-50 border-teal-500 text-teal-700'
                                    : 'bg-white border-gray-200 text-gray-600'
                            }`}
                        >
                            Standard
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormData({...formData, camera: 'Thermal'})}
                            className={`flex-1 py-3 rounded-xl border font-medium transition-colors ${
                                formData.camera === 'Thermal'
                                    ? 'bg-teal-50 border-teal-500 text-teal-700'
                                    : 'bg-white border-gray-200 text-gray-600'
                            }`}
                        >
                            Thermal
                        </button>
                    </div>
                </div>

                <button
                    type="submit"
                    className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-teal-500/30 mt-8 flex items-center justify-center gap-2"
                >
                    Register Drone <CheckCircle className="w-5 h-5" />
                </button>
            </form>
        </div>
    );
};

const ActiveMissions = ({ onSelectMission }) => {
    const missions = [
        {
            id: 1,
            title: "Flood Rescue",
            location: "Johor",
            drones: 18,
            coverage: 42,
            detected: 3,
            color: "bg-blue-500",
            icon: <Droplets className="w-5 h-5 text-white" />
        },
        {
            id: 2,
            title: "Earthquake Response",
            location: "Sabah",
            drones: 12,
            coverage: 28,
            detected: 1,
            color: "bg-red-500",
            icon: <Activity className="w-5 h-5 text-white" />
        },
        {
            id: 3,
            title: "Landslide Search",
            location: "Cameron Highlands",
            drones: 8,
            coverage: 65,
            detected: 2,
            color: "bg-gray-500",
            icon: <Mountain className="w-5 h-5 text-white" />
        }
    ];

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Active Disaster Missions</h2>
                <div className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-xs font-bold">3 Active</div>
            </div>

            <div className="space-y-4">
                {missions.map(mission => (
                    <div key={mission.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
                        <div className={`${mission.color} p-4 flex items-center gap-3`}>
                            {mission.icon}
                            <div>
                                <h3 className="font-bold text-white text-lg">{mission.title}</h3>
                                <p className="text-white/80 text-sm">{mission.location}</p>
                            </div>
                        </div>
                        <div className="p-4">
                            <div className="flex justify-between text-sm text-gray-500 mb-4">
                                <span className="flex items-center gap-1"><Plane className="w-4 h-4" /> {mission.drones} Drones</span>
                                <span className="flex items-center gap-1"><Activity className="w-4 h-4" /> {mission.coverage}% Coverage</span>
                                <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {mission.detected} Detected</span>
                            </div>
                            <button
                                onClick={() => onSelectMission(mission)}
                                className="w-full bg-teal-50 text-teal-700 font-bold py-3 rounded-xl hover:bg-teal-100 transition-colors flex items-center justify-center gap-2"
                            >
                                Join Mission <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const MissionAssignment = ({ mission, onBack }) => {
    const [status, setStatus] = useState('Ready for Mission');
    const [coverage, setCoverage] = useState(0);
    const [battery, setBattery] = useState(80);

    const startScanning = () => {
        setStatus('Scanning');
        const interval = setInterval(() => {
            setCoverage(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setStatus('Complete');
                    return 100;
                }
                return prev + 5;
            });
            setBattery(prev => Math.max(0, prev - 0.5));
        }, 200);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <div className="bg-white p-4 shadow-sm sticky top-0 z-10">
                <div className="flex items-center gap-2 mb-2">
                    <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <span className="font-semibold text-gray-600">Active Missions</span>
                </div>
                <div className="text-center mt-2">
                    <h2 className="text-xl font-bold text-gray-900">{mission.title}</h2>
                    <p className="text-gray-500 text-sm">{mission.location}</p>
                </div>
            </div>

            <div className="p-6 space-y-6 flex-1">
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-900 mb-4">Mission Assignment</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-50 pb-2">
              <span className="text-gray-500 flex items-center gap-2">
                <div className="w-4 h-4 bg-teal-100 rounded text-[10px] flex items-center justify-center text-teal-600 font-bold">C1</div>
                Assigned Sector
              </span>
                            <span className="font-semibold">C1</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-gray-50 pb-2">
              <span className="text-gray-500 flex items-center gap-2">
                <ArrowLeft className="w-4 h-4 rotate-90 text-teal-500" /> Altitude
              </span>
                            <span className="font-semibold">40m</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-gray-50 pb-2">
              <span className="text-gray-500 flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-teal-500" /> Search Pattern
              </span>
                            <span className="font-semibold">Grid Scan</span>
                        </div>
                        <div className="flex justify-between items-center">
              <span className="text-gray-500 flex items-center gap-2">
                <Activity className="w-4 h-4 text-teal-500" /> Est. Scan Time
              </span>
                            <span className="font-semibold">12 minutes</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-900 mb-4">Drone Status</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-500">Status:</span>
                            <span className={`font-bold ${status === 'Scanning' ? 'text-rose-500 animate-pulse' : 'text-teal-500'}`}>
                {status}
              </span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-gray-500">Battery:</span>
                            <span className="font-semibold">{Math.round(battery)}%</span>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-gray-500">Sector Coverage</span>
                                <span className="font-semibold">{coverage}%</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2.5">
                                <div className="bg-teal-500 h-2.5 rounded-full transition-all duration-300" style={{ width: `${coverage}%` }}></div>
                            </div>
                            <p className="text-center text-xs text-gray-400 mt-2">{coverage}% Complete</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="p-6 bg-white border-t border-gray-100">
                {status === 'Ready for Mission' ? (
                    <button
                        onClick={startScanning}
                        className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-teal-500/30 flex items-center justify-center gap-2"
                    >
                        <Play className="w-5 h-5 fill-current" /> Start Scanning
                    </button>
                ) : status === 'Complete' ? (
                    <button className="w-full bg-gray-800 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2">
                        Return to Base
                    </button>
                ) : (
                    <div className="w-full bg-gray-100 text-gray-500 font-bold py-4 rounded-xl text-center cursor-not-allowed">
                        Scanning in progress...
                    </div>
                )}
            </div>
        </div>
    );
};

const ScanResult = ({ onReset }) => (
    <div className="min-h-screen bg-gray-50 p-6 flex flex-col items-center justify-center text-center">
        <div className="w-24 h-24 bg-rose-100 rounded-full flex items-center justify-center mb-6 animate-bounce">
            <AlertTriangle className="w-12 h-12 text-rose-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Possible Survivor Detected</h2>
        <p className="text-gray-500 mb-8 max-w-xs">
            Heat signature detected in Sector C1. Rescue team has been notified automatically.
        </p>

        <div className="bg-white p-4 rounded-xl w-full max-w-xs shadow-sm border border-rose-100 mb-8 text-left">
            <div className="flex justify-between mb-2">
                <span className="text-xs text-gray-400">Confidence</span>
                <span className="text-xs font-bold text-rose-600">87%</span>
            </div>
            <div className="flex justify-between mb-2">
                <span className="text-xs text-gray-400">Sector</span>
                <span className="text-xs font-bold">C1</span>
            </div>
            <div className="flex justify-between">
                <span className="text-xs text-gray-400">Timestamp</span>
                <span className="text-xs font-bold">18:14:22</span>
            </div>
        </div>

        <button onClick={onReset} className="text-teal-600 font-semibold hover:underline">
            Return to Mission List
        </button>
    </div>
);

// ==========================================
// ADMIN FLOW COMPONENTS (DARK THEME)
// ==========================================

const AdminDashboard = () => {
    const [drones, setDrones] = useState(mcpServer.getDrones());
    const [isAgentRunning, setIsAgentRunning] = useState(false);
    const [logs, setLogs] = useState([]);

    useEffect(() => {
        const interval = setInterval(() => {
            setDrones(mcpServer.getDrones());
            setLogs(mcpServer.getLogs());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const startAutonomousMission = async () => {
        setIsAgentRunning(true);
        await commandAgent.executeMission("Scan South-East Quadrant");
        setIsAgentRunning(false);
    };

    const activeDrones = drones.filter(d => d.status !== 'IDLE' && d.status !== 'CHARGING');
    const avgBattery = Math.round(drones.reduce((acc, d) => acc + d.battery, 0) / drones.length);

    return (
        <div className="p-6 space-y-6 pb-24">
            {/* Autonomous Agent Control */}
            <div className="bg-gradient-to-r from-indigo-900 to-slate-900 p-5 rounded-2xl border border-indigo-500/30">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            <Cpu className="w-5 h-5 text-indigo-400" />
                            Autonomous Command Agent
                        </h2>
                        <p className="text-indigo-200 text-xs mt-1">
                            Status: {isAgentRunning ? (
                            <span className="text-green-400 animate-pulse">EXECUTING MISSION</span>
                        ) : (
                            <span className="text-slate-400">STANDBY</span>
                        )}
                        </p>
                    </div>
                    <button
                        onClick={startAutonomousMission}
                        disabled={isAgentRunning}
                        className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 ${
                            isAgentRunning
                                ? 'bg-slate-700 text-slate-400'
                                : 'bg-indigo-500 hover:bg-indigo-400 text-white'
                        }`}
                    >
                        {isAgentRunning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
                        {isAgentRunning ? 'Running...' : 'Start Auto-Mission'}
                    </button>
                </div>

                {isAgentRunning && (
                    <div className="bg-black/50 rounded-lg p-3 font-mono text-xs text-green-400 h-24 overflow-y-auto border border-green-900/50">
                        {logs.slice(0, 5).map((log, i) => (
                            <div key={i} className="mb-1 border-b border-green-900/30 pb-1 last:border-0 truncate">{log}</div>
                        ))}
                    </div>
                )}
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <p className="text-slate-400 text-xs mb-1">Active Drones</p>
                    <p className="text-2xl font-bold text-white">{activeDrones.length}</p>
                </div>
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <p className="text-slate-400 text-xs mb-1">Search Coverage</p>
                    <p className="text-2xl font-bold text-teal-400">42%</p>
                </div>
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <p className="text-slate-400 text-xs mb-1">Survivors Detected</p>
                    <p className="text-2xl font-bold text-rose-400">3</p>
                </div>
                <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <p className="text-slate-400 text-xs mb-1">Avg Battery</p>
                    <p className="text-2xl font-bold text-white">{avgBattery}%</p>
                </div>
            </div>

            {/* System Status */}
            <div>
                <h3 className="text-slate-400 text-sm font-semibold mb-3 uppercase tracking-wider">System Status</h3>
                <div className="space-y-3">
                    <div className="flex justify-between items-center bg-slate-800 p-4 rounded-xl border border-slate-700">
            <span className="text-slate-300 flex items-center gap-2">
              <Activity className="w-4 h-4 text-teal-500" /> AI Coordination
            </span>
                        <span className="text-teal-400 text-sm font-bold bg-teal-500/10 px-2 py-1 rounded">Active</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-800 p-4 rounded-xl border border-slate-700">
            <span className="text-slate-300 flex items-center gap-2">
              <Wifi className="w-4 h-4 text-teal-500" /> Swarm Network
            </span>
                        <span className="text-teal-400 text-sm font-bold bg-teal-500/10 px-2 py-1 rounded">Stable</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-800 p-4 rounded-xl border border-rose-900/30">
            <span className="text-slate-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500" /> Rescue Alerts
            </span>
                        <span className="text-rose-400 text-sm font-bold bg-rose-500/10 px-2 py-1 rounded">1 High Priority</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AdminSwarmMap = () => {
    const [drones, setDrones] = useState(mcpServer.getDrones());

    useEffect(() => {
        const interval = setInterval(() => setDrones(mcpServer.getDrones()), 1000);
        return () => clearInterval(interval);
    }, []);

    const sectors = ["A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2", "C3"];

    return (
        <div className="p-6 pb-24">
            <h2 className="text-xl font-bold text-white mb-6">Swarm Sector Map</h2>
            <div className="grid grid-cols-3 gap-3 aspect-square">
                {sectors.map((sector) => {
                    const droneInSector = drones.find(d => d.location === sector);
                    const isAlert = sector === "C1";

                    return (
                        <div
                            key={sector}
                            className={`rounded-xl border flex flex-col items-center justify-center relative ${
                                droneInSector
                                    ? 'bg-teal-900/20 border-teal-500/50'
                                    : isAlert
                                        ? 'bg-rose-900/20 border-rose-500/50 animate-pulse'
                                        : 'bg-slate-800 border-slate-700'
                            }`}
                        >
              <span className={`text-xs font-bold mb-1 ${isAlert ? 'text-rose-400' : 'text-slate-500'}`}>
                {sector}
              </span>
                            {droneInSector && (
                                <div className="flex flex-col items-center">
                                    <Plane className={`w-5 h-5 ${droneInSector.status === 'SCANNING' ? 'text-rose-500 animate-pulse' : 'text-teal-400'}`} />
                                    <span className="text-[10px] text-slate-400 mt-1">{droneInSector.id}</span>
                                </div>
                            )}
                            {isAlert && !droneInSector && (
                                <div className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full"></div>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-teal-500"></div>
                    <span className="text-xs text-slate-400">Active Scan</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                    <span className="text-xs text-slate-400">Survivor Detected</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-slate-600"></div>
                    <span className="text-xs text-slate-400">Unscanned</span>
                </div>
            </div>
        </div>
    );
};

const AdminDrones = () => {
    const [drones, setDrones] = useState(mcpServer.getDrones());

    useEffect(() => {
        const interval = setInterval(() => setDrones(mcpServer.getDrones()), 1000);
        return () => clearInterval(interval);
    }, []);

    const activeCount = drones.filter(d => d.status !== 'IDLE').length;
    const thermalCount = drones.filter(d => d.camera === 'Thermal').length;
    const avgBattery = Math.round(drones.reduce((acc, d) => acc + d.battery, 0) / drones.length);

    return (
        <div className="p-6 pb-24 space-y-4">
            <div className="flex justify-between items-end mb-4">
                <h2 className="text-xl font-bold text-white">Drone Fleet Management</h2>
                <span className="text-xs text-teal-400 bg-teal-900/30 px-2 py-1 rounded">{activeCount} Active</span>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-slate-800 p-3 rounded-xl text-center">
                    <p className="text-2xl font-bold text-white">{activeCount}</p>
                    <p className="text-xs text-slate-400">Active</p>
                </div>
                <div className="bg-slate-800 p-3 rounded-xl text-center">
                    <p className="text-2xl font-bold text-teal-400">{thermalCount}</p>
                    <p className="text-xs text-slate-400">Thermal</p>
                </div>
                <div className="bg-slate-800 p-3 rounded-xl text-center">
                    <p className="text-2xl font-bold text-white">{avgBattery}%</p>
                    <p className="text-xs text-slate-400">Avg Battery</p>
                </div>
            </div>

            <div className="space-y-3">
                {drones.map(drone => (
                    <div key={drone.id} className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-bold text-white">{drone.id}</h3>
                                    <span className="text-xs text-slate-400 bg-slate-900 px-2 py-0.5 rounded">{drone.name}</span>
                                </div>
                                <p className="text-xs text-slate-500 mb-2">{drone.model}</p>
                                <div className="flex gap-3 text-xs">
                                    <span className="text-slate-400">Sector: <span className="text-white">{drone.location}</span></span>
                                    <span className="text-slate-400">Cam: <span className="text-white">{drone.camera}</span></span>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className={`text-sm font-bold mb-1 ${drone.battery < 30 ? 'text-rose-400' : 'text-teal-400'}`}>
                                    {drone.battery}%
                                </div>
                                <div className="w-16 h-1 bg-slate-700 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full ${drone.battery < 30 ? 'bg-rose-500' : 'bg-teal-500'}`}
                                        style={{ width: `${drone.battery}%` }}
                                    ></div>
                                </div>
                                <p className="text-[10px] text-slate-500 mt-1">{drone.status}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const AdminControl = () => {
    const [drones, setDrones] = useState(mcpServer.getDrones());

    useEffect(() => {
        const interval = setInterval(() => setDrones(mcpServer.getDrones()), 1000);
        return () => clearInterval(interval);
    }, []);

    const activeDrones = drones.filter(d => d.status !== 'IDLE' && d.status !== 'CHARGING');

    return (
        <div className="p-6 pb-24 space-y-6">
            <h2 className="text-xl font-bold text-white">Mission Control</h2>

            <div className="grid grid-cols-2 gap-4">
                <button className="bg-teal-600 hover:bg-teal-700 text-white p-4 rounded-xl font-bold text-sm flex flex-col items-center gap-2">
                    <Play className="w-6 h-6" /> Start Swarm Mission
                </button>
                <button className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-xl font-bold text-sm flex flex-col items-center gap-2">
                    <Map className="w-6 h-6" /> Divide Search Sectors
                </button>
                <button className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-xl font-bold text-sm flex flex-col items-center gap-2">
                    <TrendingUp className="w-6 h-6" /> Prioritize Zone
                </button>
                <button className="bg-rose-900/50 hover:bg-rose-900 text-rose-400 border border-rose-900 p-4 rounded-xl font-bold text-sm flex flex-col items-center gap-2">
                    <ArrowLeft className="w-6 h-6 rotate-180" /> Recall All Drones
                </button>
            </div>

            <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                <h3 className="text-sm font-bold text-slate-400 mb-4 uppercase">Current Sector Allocation</h3>
                <div className="space-y-3">
                    {activeDrones.map(drone => (
                        <div key={drone.id} className="flex justify-between text-sm border-b border-slate-700 pb-2 last:border-0">
                            <span className="text-white font-mono">{drone.id} ({drone.name})</span>
                            <span className="text-teal-400">→ Sector {drone.location}</span>
                        </div>
                    ))}
                    {activeDrones.length === 0 && (
                        <p className="text-slate-500 text-sm text-center py-4">No active drones</p>
                    )}
                </div>
            </div>
        </div>
    );
};

const AdminTerminal = () => {
    const [logs, setLogs] = useState([]);

    useEffect(() => {
        const interval = setInterval(() => setLogs(mcpServer.getLogs()), 500);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="p-6 pb-24 h-full flex flex-col">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Terminal className="w-5 h-5" /> MCP Server Logs
            </h2>
            <div className="flex-1 bg-black rounded-xl border border-slate-800 p-4 font-mono text-xs overflow-y-auto">
                {logs.length === 0 ? (
                    <span className="text-slate-600">Waiting for tool calls...</span>
                ) : (
                    logs.map((log, i) => (
                        <div key={i} className="mb-2 border-b border-slate-900 pb-1">
                            <span className="text-slate-500">{log.split(']')[0]}]</span>
                            <span className="text-green-400 ml-2">{log.split(']')[1]}</span>
                        </div>
                    ))
                )}
            </div>
            <div className="mt-4 p-3 bg-slate-800 rounded-lg border border-slate-700">
                <h4 className="text-xs font-bold text-slate-400 mb-2">AVAILABLE MCP TOOLS</h4>
                <div className="flex flex-wrap gap-2">
                    {mcpServer.listTools().map(tool => (
                        <span key={tool.name} className="text-[10px] bg-slate-900 text-slate-300 px-2 py-1 rounded border border-slate-700">
              {tool.name}()
            </span>
                    ))}
                </div>
            </div>
        </div>
    );
};

const AdminLayout = ({ children, activeTab, setActiveTab }) => {
    const tabs = [
        { id: 'dashboard', icon: Activity, label: 'Dash' },
        { id: 'map', icon: Map, label: 'Map' },
        { id: 'drones', icon: Plane, label: 'Fleet' },
        { id: 'control', icon: Radio, label: 'Ctrl' },
        { id: 'terminal', icon: Terminal, label: 'MCP' },
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col">
            <div className="flex-1 overflow-y-auto">
                {children}
            </div>

            <div className="bg-slate-900 border-t border-slate-800 px-4 py-3 pb-6">
                <div className="flex justify-between items-center">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex flex-col items-center gap-1 transition-colors ${
                                activeTab === tab.id ? 'text-rose-400' : 'text-slate-500 hover:text-slate-300'
                            }`}
                        >
                            <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'fill-current opacity-20' : ''}`} />
                            <span className="text-[9px] font-medium">{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

// ==========================================
// MAIN APP
// ==========================================

export default function App() {
    const [role, setRole] = useState(null);
    const [userScreen, setUserScreen] = useState('register');
    const [adminTab, setAdminTab] = useState('dashboard');
    const [selectedMission, setSelectedMission] = useState(null);
    const [registeredDrone, setRegisteredDrone] = useState(null);

    if (!role) {
        return <RoleSelection onSelectRole={setRole} />;
    }

    if (role === 'user') {
        if (userScreen === 'register') {
            return <RegisterDrone onComplete={(data) => {
                setRegisteredDrone(data);
                setUserScreen('missions');
            }} />;
        }
        if (userScreen === 'missions') {
            return <ActiveMissions onSelectMission={(m) => {
                setSelectedMission(m);
                setUserScreen('assignment');
            }} />;
        }
        if (userScreen === 'assignment') {
            return <MissionAssignment
                mission={selectedMission}
                onBack={() => setUserScreen('missions')}
            />;
        }
    }

    if (role === 'admin') {
        return (
            <AdminLayout activeTab={adminTab} setActiveTab={setAdminTab}>
                {adminTab === 'dashboard' && <AdminDashboard />}
                {adminTab === 'map' && <AdminSwarmMap />}
                {adminTab === 'drones' && <AdminDrones />}
                {adminTab === 'control' && <AdminControl />}
                {adminTab === 'terminal' && <AdminTerminal />}
            </AdminLayout>
        );
    }

    return null;
}