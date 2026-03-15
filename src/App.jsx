import React, { useState, useEffect } from 'react';
import {
    Wifi, Battery, Map, Users, AlertTriangle, CheckCircle,
    Play, ChevronRight, ArrowLeft, Activity, Shield,
    Crosshair, Radio, Plane, Zap, Menu, X
} from 'lucide-react';

// --- MOCK DATA ---

const MISSIONS = [
    {
        id: 1,
        title: "Flood Rescue",
        location: "Johor",
        drones: 18,
        coverage: 42,
        detected: 3,
        color: "bg-blue-500",
        icon: <Zap className="w-5 h-5 text-white" />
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
        icon: <AlertTriangle className="w-5 h-5 text-white" />
    }
];

const DRONES = [
    { id: "D01", name: "Eagle-1", model: "DJI Mavic 3", sector: "A1", battery: 82, status: "Scanning", camera: "Thermal" },
    { id: "D02", name: "Hawk-2", model: "Autel EVO II", sector: "B2", battery: 65, status: "Ready", camera: "Standard" },
    { id: "D04", name: "Falcon-4", model: "DJI Mini 3", sector: "A2", battery: 90, status: "Scanning", camera: "Standard" },
    { id: "D07", name: "SkyEye-7", model: "Parrot Anafi", sector: "A3", battery: 45, status: "Return", camera: "Thermal" },
];

const SECTORS = [
    { id: "A1", drone: "D01", status: "scanning" },
    { id: "A2", drone: "D04", status: "scanning" },
    { id: "A3", drone: "D07", status: "clear" },
    { id: "B1", drone: null, status: "unscanned" },
    { id: "B2", drone: "D02", status: "ready" },
    { id: "B3", drone: null, status: "unscanned" },
    { id: "C1", drone: null, status: "survivor" }, // Simulated Alert
    { id: "C2", drone: null, status: "unscanned" },
    { id: "C3", drone: null, status: "unscanned" },
];

// --- COMPONENTS ---

// 1. ROLE SELECTION SCREEN
const RoleSelection = ({ onSelectRole }) => (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Background decorative elements */}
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

// 2. USER FLOW COMPONENTS

const RegisterDrone = ({ onComplete }) => {
    const [formData, setFormData] = useState({ name: '', model: '', battery: '', camera: 'Standard', flightTime: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        // Simulate processing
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
                <p className="text-gray-500 text-sm mt-1">Help save lives by contributing your drone</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 flex-1">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Drone Name</label>
                    <input required type="text" placeholder="e.g., Sky Guardian" className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                           onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Drone Model</label>
                    <input required type="text" placeholder="e.g., DJI Mavic 3" className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                           onChange={e => setFormData({...formData, model: e.target.value})}
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Battery (%)</label>
                        <input required type="number" placeholder="100" className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                               onChange={e => setFormData({...formData, battery: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Flight Time (min)</label>
                        <input required type="number" placeholder="45" className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                               onChange={e => setFormData({...formData, flightTime: e.target.value})}
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Camera Type</label>
                    <div className="flex gap-3">
                        <button type="button" onClick={() => setFormData({...formData, camera: 'Standard'})} className={`flex-1 py-3 rounded-xl border font-medium transition-colors ${formData.camera === 'Standard' ? 'bg-teal-50 border-teal-500 text-teal-700' : 'bg-white border-gray-200 text-gray-600'}`}>Standard</button>
                        <button type="button" onClick={() => setFormData({...formData, camera: 'Thermal'})} className={`flex-1 py-3 rounded-xl border font-medium transition-colors ${formData.camera === 'Thermal' ? 'bg-teal-50 border-teal-500 text-teal-700' : 'bg-white border-gray-200 text-gray-600'}`}>Thermal</button>
                    </div>
                </div>

                <button type="submit" className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-teal-500/30 mt-8 flex items-center justify-center gap-2">
                    Register Drone <CheckCircle className="w-5 h-5" />
                </button>
            </form>
        </div>
    );
};

const ActiveMissions = ({ onSelectMission }) => (
    <div className="min-h-screen bg-gray-50 p-6">
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Active Missions</h2>
            <div className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-xs font-bold">3 Active</div>
        </div>

        <div className="space-y-4">
            {MISSIONS.map(mission => (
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

const MissionAssignment = ({ mission, onBack }) => {
    const [status, setStatus] = useState('Ready for Mission');
    const [coverage, setCoverage] = useState(0);
    const [battery, setBattery] = useState(80);

    const startScanning = () => {
        setStatus('Scanning');
        // Simulate scanning progress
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
            {/* Header */}
            <div className="bg-white p-4 shadow-sm sticky top-0 z-10">
                <div className="flex items-center gap-2 mb-2">
                    <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full"><ArrowLeft className="w-5 h-5 text-gray-600" /></button>
                    <span className="font-semibold text-gray-600">Active Missions</span>
                </div>
                <div className="text-center mt-2">
                    <h2 className="text-xl font-bold text-gray-900">{mission.title}</h2>
                    <p className="text-gray-500 text-sm">{mission.location}</p>
                </div>
            </div>

            <div className="p-6 space-y-6 flex-1">
                {/* Assignment Card */}
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-900 mb-4">Mission Assignment</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-50 pb-2">
                            <span className="text-gray-500 flex items-center gap-2"><div className="w-4 h-4 bg-teal-100 rounded text-[10px] flex items-center justify-center text-teal-600 font-bold">C1</div> Assigned Sector</span>
                            <span className="font-semibold">C1</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-gray-50 pb-2">
                            <span className="text-gray-500 flex items-center gap-2"><ArrowLeft className="w-4 h-4 rotate-90 text-teal-500" /> Altitude</span>
                            <span className="font-semibold">40m</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-gray-50 pb-2">
                            <span className="text-gray-500 flex items-center gap-2"><Crosshair className="w-4 h-4 text-teal-500" /> Search Pattern</span>
                            <span className="font-semibold">Grid Scan</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-gray-500 flex items-center gap-2"><Activity className="w-4 h-4 text-teal-500" /> Est. Time</span>
                            <span className="font-semibold">12 minutes</span>
                        </div>
                    </div>
                </div>

                {/* Status Card */}
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-900 mb-4">Drone Status</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-500">Status:</span>
                            <span className={`font-bold ${status === 'Scanning' ? 'text-rose-500 animate-pulse' : 'text-teal-500'}`}>{status}</span>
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

            {/* Action Area */}
            <div className="p-6 bg-white border-t border-gray-100">
                {status === 'Ready for Mission' ? (
                    <button
                        onClick={startScanning}
                        className="w-full bg-teal-500 hover:bg-teal-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-teal-500/30 flex items-center justify-center gap-2"
                    >
                        <Play className="w-5 h-5 fill-current" /> Start Scanning
                    </button>
                ) : status === 'Complete' ? (
                    <button
                        onClick={() => alert("Mission Complete! Returning to base.")}
                        className="w-full bg-gray-800 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2"
                    >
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
        <p className="text-gray-500 mb-8 max-w-xs">Heat signature detected in Sector C1. Rescue team has been notified automatically.</p>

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

        <button onClick={onReset} className="text-teal-600 font-semibold hover:underline">Return to Mission List</button>
    </div>
);

// 3. ADMIN FLOW COMPONENTS

const AdminDashboard = () => (
    <div className="p-6 space-y-6 pb-24">
        <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-rose-500/20 rounded-lg flex items-center justify-center">
                    <Zap className="w-5 h-5 text-rose-500" />
                </div>
                <div>
                    <h2 className="text-lg font-bold text-white">Flood Rescue</h2>
                    <p className="text-slate-400 text-sm">Johor • Active Now</p>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900/50 p-3 rounded-xl">
                    <p className="text-slate-400 text-xs mb-1">Active Drones</p>
                    <p className="text-2xl font-bold text-white">18</p>
                </div>
                <div className="bg-slate-900/50 p-3 rounded-xl">
                    <p className="text-slate-400 text-xs mb-1">Coverage</p>
                    <p className="text-2xl font-bold text-teal-400">42%</p>
                </div>
                <div className="bg-slate-900/50 p-3 rounded-xl">
                    <p className="text-slate-400 text-xs mb-1">Detected</p>
                    <p className="text-2xl font-bold text-rose-400">3</p>
                </div>
                <div className="bg-slate-900/50 p-3 rounded-xl">
                    <p className="text-slate-400 text-xs mb-1">Avg Battery</p>
                    <p className="text-2xl font-bold text-white">72%</p>
                </div>
            </div>
        </div>

        <div>
            <h3 className="text-slate-400 text-sm font-semibold mb-3 uppercase tracking-wider">System Status</h3>
            <div className="space-y-3">
                <div className="flex justify-between items-center bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <span className="text-slate-300 flex items-center gap-2"><Activity className="w-4 h-4 text-teal-500" /> AI Coordination</span>
                    <span className="text-teal-400 text-sm font-bold bg-teal-500/10 px-2 py-1 rounded">Active</span>
                </div>
                <div className="flex justify-between items-center bg-slate-800 p-4 rounded-xl border border-slate-700">
                    <span className="text-slate-300 flex items-center gap-2"><Wifi className="w-4 h-4 text-teal-500" /> Swarm Network</span>
                    <span className="text-teal-400 text-sm font-bold bg-teal-500/10 px-2 py-1 rounded">Stable</span>
                </div>
                <div className="flex justify-between items-center bg-slate-800 p-4 rounded-xl border border-rose-900/30">
                    <span className="text-slate-300 flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-rose-500" /> Rescue Alerts</span>
                    <span className="text-rose-400 text-sm font-bold bg-rose-500/10 px-2 py-1 rounded">1 High Priority</span>
                </div>
            </div>
        </div>
    </div>
);

const AdminSwarmMap = () => (
    <div className="p-6 pb-24">
        <h2 className="text-xl font-bold text-white mb-6">Swarm Sector Map</h2>
        <div className="grid grid-cols-3 gap-3 aspect-square">
            {SECTORS.map((sector) => {
                let bgClass = "bg-slate-800 border-slate-700";
                let textClass = "text-slate-500";

                if (sector.status === 'scanning') {
                    bgClass = "bg-teal-900/30 border-teal-500/50";
                    textClass = "text-teal-400";
                } else if (sector.status === 'survivor') {
                    bgClass = "bg-rose-900/30 border-rose-500 animate-pulse";
                    textClass = "text-rose-400";
                } else if (sector.status === 'ready') {
                    bgClass = "bg-slate-700 border-slate-600";
                    textClass = "text-slate-300";
                }

                return (
                    <div key={sector.id} className={`rounded-xl border flex flex-col items-center justify-center relative ${bgClass}`}>
                        <span className={`text-xs font-bold mb-1 ${textClass}`}>{sector.id}</span>
                        {sector.drone && (
                            <div className="flex flex-col items-center">
                                <Plane className={`w-5 h-5 ${sector.status === 'survivor' ? 'text-rose-500' : 'text-teal-400'}`} />
                                <span className="text-[10px] text-slate-400 mt-1">{sector.drone}</span>
                            </div>
                        )}
                        {sector.status === 'survivor' && (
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

const AdminDrones = () => (
    <div className="p-6 pb-24 space-y-4">
        <div className="flex justify-between items-end mb-4">
            <h2 className="text-xl font-bold text-white">Fleet Management</h2>
            <span className="text-xs text-teal-400 bg-teal-900/30 px-2 py-1 rounded">6 Active</span>
        </div>

        {DRONES.map(drone => (
            <div key={drone.id} className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex justify-between items-center">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-white">{drone.id}</h3>
                        <span className="text-xs text-slate-400 bg-slate-900 px-2 py-0.5 rounded">{drone.name}</span>
                    </div>
                    <p className="text-xs text-slate-500 mb-2">{drone.model}</p>
                    <div className="flex gap-3 text-xs">
                        <span className="text-slate-400">Sector: <span className="text-white">{drone.sector}</span></span>
                        <span className="text-slate-400">Cam: <span className="text-white">{drone.camera}</span></span>
                    </div>
                </div>
                <div className="text-right">
                    <div className={`text-sm font-bold mb-1 ${drone.battery < 50 ? 'text-rose-400' : 'text-teal-400'}`}>
                        {drone.battery}%
                    </div>
                    <div className="w-16 h-1 bg-slate-700 rounded-full overflow-hidden">
                        <div className={`h-full ${drone.battery < 50 ? 'bg-rose-500' : 'bg-teal-500'}`} style={{ width: `${drone.battery}%` }}></div>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">{drone.status}</p>
                </div>
            </div>
        ))}
    </div>
);

const AdminControl = () => (
    <div className="p-6 pb-24 space-y-6">
        <h2 className="text-xl font-bold text-white">Mission Control</h2>

        <div className="grid grid-cols-2 gap-4">
            <button className="bg-teal-600 hover:bg-teal-700 text-white p-4 rounded-xl font-bold text-sm flex flex-col items-center gap-2">
                <Play className="w-6 h-6" /> Start Swarm
            </button>
            <button className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-xl font-bold text-sm flex flex-col items-center gap-2">
                <Map className="w-6 h-6" /> Divide Sectors
            </button>
            <button className="bg-slate-700 hover:bg-slate-600 text-white p-4 rounded-xl font-bold text-sm flex flex-col items-center gap-2">
                <AlertTriangle className="w-6 h-6" /> Prioritize Zone
            </button>
            <button className="bg-rose-900/50 hover:bg-rose-900 text-rose-400 border border-rose-900 p-4 rounded-xl font-bold text-sm flex flex-col items-center gap-2">
                <ArrowLeft className="w-6 h-6 rotate-180" /> Recall All
            </button>
        </div>

        <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
            <h3 className="text-sm font-bold text-slate-400 mb-4 uppercase">Current Allocation</h3>
            <div className="space-y-3">
                {DRONES.slice(0, 3).map(d => (
                    <div key={d.id} className="flex justify-between text-sm border-b border-slate-700 pb-2 last:border-0">
                        <span className="text-white font-mono">{d.id} ({d.name})</span>
                        <span className="text-teal-400">→ Sector {d.sector}</span>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const AdminLayout = ({ children, activeTab, setActiveTab }) => {
    const tabs = [
        { id: 'dashboard', icon: Activity, label: 'Dash' },
        { id: 'map', icon: Map, label: 'Map' },
        { id: 'drones', icon: Plane, label: 'Fleet' },
        { id: 'control', icon: Radio, label: 'Ctrl' },
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col">
            <div className="flex-1 overflow-y-auto">
                {children}
            </div>

            {/* Bottom Nav */}
            <div className="bg-slate-900 border-t border-slate-800 px-6 py-4 pb-8">
                <div className="flex justify-between items-center">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex flex-col items-center gap-1 transition-colors ${activeTab === tab.id ? 'text-teal-400' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                            <tab.icon className={`w-6 h-6 ${activeTab === tab.id ? 'fill-current opacity-20' : ''}`} />
                            <span className="text-[10px] font-medium">{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

// --- MAIN APP CONTAINER ---

export default function App() {
    const [role, setRole] = useState(null); // 'admin' | 'user' | null
    const [userScreen, setUserScreen] = useState('register'); // 'register' | 'missions' | 'assignment' | 'result'
    const [adminTab, setAdminTab] = useState('dashboard');
    const [selectedMission, setSelectedMission] = useState(null);
    const [registeredDrone, setRegisteredDrone] = useState(null);

    // Render logic
    if (!role) {
        return <RoleSelection onSelectRole={setRole} />;
    }

    if (role === 'user') {
        if (userScreen === 'register') {
            return <RegisterDrone onComplete={(data) => { setRegisteredDrone(data); setUserScreen('missions'); }} />;
        }
        if (userScreen === 'missions') {
            return <ActiveMissions onSelectMission={(m) => { setSelectedMission(m); setUserScreen('assignment'); }} />;
        }
        if (userScreen === 'assignment') {
            return <MissionAssignment mission={selectedMission} onBack={() => setUserScreen('missions')} />;
        }
        if (userScreen === 'result') {
            return <ScanResult onReset={() => setUserScreen('missions')} />;
        }
    }

    if (role === 'admin') {
        return (
            <AdminLayout activeTab={adminTab} setActiveTab={setAdminTab}>
                {adminTab === 'dashboard' && <AdminDashboard />}
                {adminTab === 'map' && <AdminSwarmMap />}
                {adminTab === 'drones' && <AdminDrones />}
                {adminTab === 'control' && <AdminControl />}
            </AdminLayout>
        );
    }

    return null;
}