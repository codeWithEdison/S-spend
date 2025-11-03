import React, { useState, useRef, useCallback } from 'react';
import { Mic, MicOff, Bot, User } from 'lucide-react';
import { connectToLiveApi } from '../services/geminiService';
import { createPcmBlob, formatCurrency } from '../utils/helpers';
import { decode, decodeAudioData } from '../utils/audioUtils';
import { LiveServerMessage, LiveSession, LiveToolCall } from '@google/genai';
import { useFinance } from '../context/FinanceContext';

type ConnectionState = 'idle' | 'connecting' | 'connected' | 'closing' | 'error';

interface Transcription {
    speaker: 'user' | 'model';
    text: string;
}

export const VoiceAssistant: React.FC = () => {
    const [connectionState, setConnectionState] = useState<ConnectionState>('idle');
    const [transcriptions, setTranscriptions] = useState<Transcription[]>([]);
    const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    
    // For audio playback
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const nextStartTimeRef = useRef<number>(0);
    const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

    const currentInputTranscription = useRef('');
    const currentOutputTranscription = useRef('');
    const { addTransaction, addLoan, addGoal } = useFinance();

    const handleToolCall = useCallback(async (toolCall: LiveToolCall) => {
        if (!sessionPromiseRef.current) return;
        const session = await sessionPromiseRef.current;

        for (const fc of toolCall.functionCalls) {
            const { name, args } = fc;
            let result = "An unknown error occurred.";

            try {
                switch (name) {
                    case 'addTransaction':
                        const today = new Date().toISOString().split('T')[0];
                        addTransaction({ ...args, date: args.date || today });
                        result = `OK, I've added the transaction for ${args.description}.`;
                        break;
                    case 'addLoan':
                        const amount = args.totalAmount;
                        addLoan({ ...args, remainingAmount: amount });
                        result = `OK, I've recorded the loan for ${args.name}.`;
                        break;
                    case 'addGoal':
                        addGoal({ ...args, currentAmount: 0 });
                        result = `Got it, I've set the goal for ${args.name}.`;
                        break;
                    default:
                        result = 'Sorry, I am not able to perform that action.';
                }
            } catch (e) {
                result = `There was an error: ${(e as Error).message}`;
            }

            session.sendToolResponse({
                functionResponses: {
                    id: fc.id,
                    name: fc.name,
                    response: { result },
                }
            });
        }
    }, [addTransaction, addLoan, addGoal]);

    const startConversation = async () => {
        setConnectionState('connecting');
        setTranscriptions([{ speaker: 'model', text: 'Connecting...' }]);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;
            
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            
            sessionPromiseRef.current = connectToLiveApi({
                onopen: handleOpen,
                onmessage: handleMessage,
                onerror: handleError,
                onclose: handleClose,
            });

            await sessionPromiseRef.current;
            setConnectionState('connected');
            setTranscriptions([{ speaker: 'model', text: 'Hello! How can I assist you with your finances?' }]);
        } catch (error) {
            console.error('Failed to start conversation:', error);
            setConnectionState('error');
            setTranscriptions([{ speaker: 'model', text: 'Error: Could not access microphone.' }]);
        }
    };
    
    const stopConversation = async () => {
        setConnectionState('closing');
        if (sessionPromiseRef.current) {
            const session = await sessionPromiseRef.current;
            session.close();
            sessionPromiseRef.current = null;
        }
        cleanup();
    };

    const cleanup = () => {
        mediaStreamRef.current?.getTracks().forEach(track => track.stop());
        scriptProcessorRef.current?.disconnect();
        audioContextRef.current?.close();
        outputAudioContextRef.current?.close();
        mediaStreamRef.current = null;
        scriptProcessorRef.current = null;
        audioContextRef.current = null;
        outputAudioContextRef.current = null;
        setConnectionState('idle');
    }

    const handleOpen = useCallback(() => {
        if (!audioContextRef.current || !mediaStreamRef.current) return;

        const source = audioContextRef.current.createMediaStreamSource(mediaStreamRef.current);
        scriptProcessorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);
        
        scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
            const pcmBlob = createPcmBlob(inputData);
            if(sessionPromiseRef.current) {
                sessionPromiseRef.current.then((session) => {
                    session.sendRealtimeInput({ media: pcmBlob });
                });
            }
        };
        
        source.connect(scriptProcessorRef.current);
        scriptProcessorRef.current.connect(audioContextRef.current.destination);
    }, []);

    const handleMessage = useCallback(async (message: LiveServerMessage) => {
        if (message.toolCall) {
            await handleToolCall(message.toolCall);
        }

        // Handle transcription
        if (message.serverContent?.outputTranscription) {
            currentOutputTranscription.current += message.serverContent.outputTranscription.text;
        } else if (message.serverContent?.inputTranscription) {
            currentInputTranscription.current += message.serverContent.inputTranscription.text;
        }

        if (message.serverContent?.turnComplete) {
            const fullInput = currentInputTranscription.current;
            const fullOutput = currentOutputTranscription.current;
            
            setTranscriptions(prev => {
                const newHistory: Transcription[] = [];
                if(fullInput.trim()) newHistory.push({ speaker: 'user', text: fullInput });
                if(fullOutput.trim()) newHistory.push({ speaker: 'model', text: fullOutput });
                // Keep the last "..." message if it exists, otherwise add it.
                const lastMessage = prev[prev.length -1];
                if (lastMessage?.text === '...') {
                    return [...prev.slice(0,-1), ...newHistory, { speaker: 'model', text: '...' }];
                }
                return [...prev, ...newHistory, { speaker: 'model', text: '...' }];
            });

            currentInputTranscription.current = '';
            currentOutputTranscription.current = '';
        } else {
             setTranscriptions(prev => {
                const last = prev[prev.length - 1];
                const rest = prev.slice(0, -1);
                if (last?.speaker === 'model') {
                    const textToShow = [currentInputTranscription.current, currentOutputTranscription.current].filter(Boolean).join(' ... ') || '...';
                    return [...rest, { speaker: 'model', text: textToShow }];
                }
                return prev;
             });
        }
        
        // Handle audio playback
        const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
        if (base64Audio && outputAudioContextRef.current) {
            const ctx = outputAudioContextRef.current;
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
            const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
            
            const source = ctx.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(ctx.destination);
            source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
            });
            
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += audioBuffer.duration;
            sourcesRef.current.add(source);
        }

        if (message.serverContent?.interrupted) {
            for (const source of sourcesRef.current.values()) {
                source.stop();
            }
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
        }

    }, [handleToolCall]);

    const handleError = useCallback((e: ErrorEvent) => {
        console.error("Live API Error:", e);
        setConnectionState('error');
        setTranscriptions([{ speaker: 'model', text: 'An error occurred. Please try again.' }]);
        cleanup();
    }, []);

    const handleClose = useCallback((e: CloseEvent) => {
        console.log("Live API Closed:", e);
        cleanup();
    }, []);

    return (
        <div className="flex flex-col h-full items-center justify-center text-center">
            <h1 className="text-3xl font-bold text-white mb-4">Voice Assistant</h1>
            <p className="text-brand-muted mb-8 max-w-md">
                Tap the microphone to add transactions, goals, or loans using your voice.
            </p>

            <div className="w-full max-w-lg min-h-[200px] bg-brand-surface rounded-xl p-4 mb-8 overflow-y-auto space-y-3">
                {transcriptions.map((t, i) => (
                    <div key={i} className={`flex items-start gap-3 text-left ${t.speaker === 'user' ? 'justify-end' : ''}`}>
                         {t.speaker === 'model' && <div className="flex-shrink-0 p-2 bg-brand-indigo rounded-full"><Bot size={16} /></div>}
                         <p className={`p-2 rounded-lg text-sm ${t.speaker === 'user' ? 'bg-brand-teal' : 'bg-slate-700'}`}>{t.text}</p>
                         {t.speaker === 'user' && <div className="flex-shrink-0 p-2 bg-brand-teal rounded-full"><User size={16} /></div>}
                    </div>
                ))}
            </div>
            
            <button
                onClick={connectionState === 'connected' ? stopConversation : startConversation}
                disabled={connectionState === 'connecting' || connectionState === 'closing'}
                className={`w-24 h-24 rounded-full flex items-center justify-center text-white transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-opacity-50
                ${connectionState === 'connected' ? 'bg-red-500 hover:bg-red-600 focus:ring-red-400 animate-pulse' : ''}
                ${connectionState === 'idle' || connectionState === 'error' ? 'bg-brand-teal hover:bg-teal-500 focus:ring-teal-400' : ''}
                ${connectionState === 'connecting' || connectionState === 'closing' ? 'bg-slate-600 cursor-not-allowed' : ''}
                `}
            >
                {connectionState === 'connected' ? <MicOff size={48} /> : <Mic size={48} />}
            </button>
            <p className="mt-4 text-brand-muted capitalize">{connectionState}</p>
        </div>
    );
};